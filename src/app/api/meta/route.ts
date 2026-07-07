import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { metaSchema } from "@/lib/validation/schemas";
import { erroValidacao, erroNaoAutenticado, exigirContaAutenticada } from "@/lib/api-helpers";
import { primeiroDiaMes, ultimoDiaMes } from "@/lib/calculos/data-utils";

const VALOR_PADRAO_TESTE = 4000;

function mesReferenciaAtual(): string {
  const agora = new Date();
  return `${agora.getUTCFullYear()}-${String(agora.getUTCMonth() + 1).padStart(2, "0")}`;
}

// Cria ou atualiza a meta do mes de referencia (padrao: mes vigente, valor padrao de
// teste = 4000, sempre editavel pelo usuario, conforme escopo secao 4).
export async function POST(request: NextRequest) {
  const conta = await exigirContaAutenticada();
  if (!conta) return erroNaoAutenticado();

  const body = await request.json();
  const dadosParciais = {
    valorAlvo: body.valorAlvo ?? VALOR_PADRAO_TESTE,
    mesReferencia: body.mesReferencia ?? mesReferenciaAtual(),
  };
  const dados = metaSchema.safeParse(dadosParciais);
  if (!dados.success) return erroValidacao(dados.error);

  const meta = await db.meta.upsert({
    where: {
      contaId_mesReferencia: {
        contaId: conta.id,
        mesReferencia: dados.data.mesReferencia,
      },
    },
    create: {
      contaId: conta.id,
      valorAlvo: dados.data.valorAlvo,
      mesReferencia: dados.data.mesReferencia,
      dataInicio: primeiroDiaMes(dados.data.mesReferencia),
      dataFim: ultimoDiaMes(dados.data.mesReferencia),
      status: "em_andamento",
    },
    update: {
      valorAlvo: dados.data.valorAlvo,
    },
  });

  return NextResponse.json({ meta }, { status: 201 });
}

export async function GET(request: NextRequest) {
  const conta = await exigirContaAutenticada();
  if (!conta) return erroNaoAutenticado();

  const mesReferencia =
    request.nextUrl.searchParams.get("mesReferencia") ?? mesReferenciaAtual();

  const meta = await db.meta.findUnique({
    where: { contaId_mesReferencia: { contaId: conta.id, mesReferencia } },
    include: { trajetoria: { include: { semanas: { include: { tarefas: true } } } } },
  });

  return NextResponse.json({ meta });
}
