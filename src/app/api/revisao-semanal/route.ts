import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { erroValidacao, erroNaoAutenticado, erroNaoEncontrado, exigirContaAutenticada } from "@/lib/api-helpers";
import { calcularProbabilidade, gerarRecomendacaoTexto } from "@/lib/calculos/probabilidade";

const fecharSemanaSchema = z.object({ numeroSemana: z.number().int().min(1).max(5) });

// Fechamento de domingo (escopo secao 9): calcula checklist, patrimonio atual e
// % de chance de bater a meta do mes, e desbloqueia recompensas cuja condicao foi cumprida.
export async function POST(request: NextRequest) {
  const conta = await exigirContaAutenticada();
  if (!conta) return erroNaoAutenticado();

  const body = await request.json();
  const dados = fecharSemanaSchema.safeParse(body);
  if (!dados.success) return erroValidacao(dados.error);

  const meta = await db.meta.findFirst({
    where: { contaId: conta.id, status: "em_andamento" },
    orderBy: { criadoEm: "desc" },
  });
  if (!meta) return erroNaoEncontrado("nenhuma meta em andamento");

  const dadosNegocio = await db.dadosNegocio.findUnique({ where: { contaId: conta.id } });
  if (!dadosNegocio) return erroNaoEncontrado("dados do negocio nao cadastrados");

  const trajetoria = await db.trajetoria.findUnique({
    where: { metaId: meta.id },
    include: { semanas: { include: { tarefas: { include: { checkIns: true } } }, orderBy: { numeroSemana: "asc" } } },
  });
  if (!trajetoria) return erroNaoEncontrado("trajetoria ainda nao gerada para esta meta");

  const semanaAtual = trajetoria.semanas.find((s) => s.numeroSemana === dados.data.numeroSemana);
  if (!semanaAtual) return erroNaoEncontrado("semana nao encontrada na trajetoria");

  const tarefasConcluidas = semanaAtual.tarefas.filter((t) => t.status === "concluida").map((t) => t.id);
  const tarefasNaoConcluidas = semanaAtual.tarefas.filter((t) => t.status !== "concluida").map((t) => t.id);

  const ultimoPatrimonio = await db.patrimonio.findFirst({
    where: { contaId: conta.id },
    orderBy: { dataRegistro: "desc" },
  });
  const patrimonioAtual = ultimoPatrimonio ? ultimoPatrimonio.ativos - ultimoPatrimonio.dividas : 0;

  // progresso do mes inteiro ate agora (todas as semanas geradas), nao so a semana fechada
  const todasTarefas = trajetoria.semanas.flatMap((s) => s.tarefas);
  const vendasRealizadas = todasTarefas
    .filter((t) => t.tipo === "venda")
    .flatMap((t) => t.checkIns)
    .reduce((soma, c) => soma + c.valorRealizado, 0);

  const resultado = calcularProbabilidade({
    metaValor: meta.valorAlvo,
    mesReferencia: meta.mesReferencia,
    vendasRealizadas,
    ticketMedio: dadosNegocio.ticketMedio,
  });

  const semanasAteAgora = trajetoria.semanas.filter((s) => s.numeroSemana <= dados.data.numeroSemana);
  const leadsPrevistosAteAgora = semanasAteAgora.reduce((soma, s) => soma + s.leadsPrevistos, 0);
  const leadsRealizados = semanasAteAgora
    .flatMap((s) => s.tarefas)
    .filter((t) => t.tipo === "lead")
    .flatMap((t) => t.checkIns)
    .reduce((soma, c) => soma + c.valorRealizado, 0);
  const leadsFaltantes = Math.max(0, leadsPrevistosAteAgora - leadsRealizados);

  const recomendacaoTexto = gerarRecomendacaoTexto(resultado, leadsFaltantes);

  const revisao = await db.revisaoSemanal.upsert({
    where: { metaId_numeroSemana: { metaId: meta.id, numeroSemana: dados.data.numeroSemana } },
    create: {
      metaId: meta.id,
      numeroSemana: dados.data.numeroSemana,
      tarefasConcluidas: JSON.stringify(tarefasConcluidas),
      tarefasNaoConcluidas: JSON.stringify(tarefasNaoConcluidas),
      patrimonioAtual,
      percentualChanceMeta: resultado.percentual_chance,
      recomendacaoTexto,
    },
    update: {
      tarefasConcluidas: JSON.stringify(tarefasConcluidas),
      tarefasNaoConcluidas: JSON.stringify(tarefasNaoConcluidas),
      patrimonioAtual,
      percentualChanceMeta: resultado.percentual_chance,
      recomendacaoTexto,
    },
  });

  // Recompensas de jogo/reais vinculadas a "meta semanal": desbloqueia quando a semana
  // fechou com 100% das tarefas concluidas (escopo secao 7).
  if (tarefasNaoConcluidas.length === 0 && tarefasConcluidas.length > 0) {
    await db.recompensa.updateMany({
      where: { contaId: conta.id, status: "bloqueada", condicao: { contains: "semanal" } },
      data: { status: "disponivel" },
    });
  }

  // Recompensas vinculadas a "meta mensal": desbloqueia quando a ultima semana da
  // trajetoria fechou com o ritmo acima de 100%.
  const ehUltimaSemana = semanaAtual.numeroSemana === trajetoria.semanas.at(-1)?.numeroSemana;
  if (ehUltimaSemana && resultado.interpretacao === "acima_100") {
    await Promise.all([
      db.recompensa.updateMany({
        where: { contaId: conta.id, status: "bloqueada", condicao: { contains: "mensal" } },
        data: { status: "disponivel" },
      }),
      db.meta.update({ where: { id: meta.id }, data: { status: "concluida" } }),
    ]);
  }

  return NextResponse.json({ revisao, calculo: resultado });
}

export async function GET() {
  const conta = await exigirContaAutenticada();
  if (!conta) return erroNaoAutenticado();

  const meta = await db.meta.findFirst({
    where: { contaId: conta.id, status: "em_andamento" },
    orderBy: { criadoEm: "desc" },
  });
  if (!meta) return NextResponse.json({ revisoes: [] });

  const revisoes = await db.revisaoSemanal.findMany({
    where: { metaId: meta.id },
    orderBy: { numeroSemana: "asc" },
  });

  return NextResponse.json({ revisoes });
}
