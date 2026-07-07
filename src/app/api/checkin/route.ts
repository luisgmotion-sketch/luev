import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checkinSchema } from "@/lib/validation/schemas";
import { erroValidacao, erroNaoAutenticado, erroNaoEncontrado, exigirContaAutenticada } from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  const conta = await exigirContaAutenticada();
  if (!conta) return erroNaoAutenticado();

  const body = await request.json();
  const dados = checkinSchema.safeParse(body);
  if (!dados.success) return erroValidacao(dados.error);

  const tarefa = await db.tarefa.findFirst({
    where: {
      id: dados.data.tarefaId,
      trajetoriaSemana: { trajetoria: { meta: { contaId: conta.id } } },
    },
    include: { checkIns: true },
  });
  if (!tarefa) return erroNaoEncontrado("tarefa nao encontrada para esta conta");

  const usuario = await db.usuario.findFirst({
    where: { id: dados.data.usuarioId, contaId: conta.id },
  });
  if (!usuario) return erroNaoEncontrado("usuario nao encontrado para esta conta");

  const checkIn = await db.$transaction(async (tx) => {
    const novoCheckIn = await tx.checkIn.create({
      data: {
        tarefaId: dados.data.tarefaId,
        usuarioId: dados.data.usuarioId,
        data: new Date(dados.data.data),
        valorRealizado: dados.data.valorRealizado,
        observacao: dados.data.observacao,
      },
    });

    const totalRealizado =
      tarefa.checkIns.reduce((soma, c) => soma + c.valorRealizado, 0) + dados.data.valorRealizado;

    const status =
      totalRealizado >= tarefa.valorMinimo ? "concluida" : totalRealizado > 0 ? "parcial" : "pendente";

    await tx.tarefa.update({ where: { id: tarefa.id }, data: { status } });

    return novoCheckIn;
  });

  return NextResponse.json({ checkIn }, { status: 201 });
}

export async function GET(request: NextRequest) {
  const conta = await exigirContaAutenticada();
  if (!conta) return erroNaoAutenticado();

  const tarefaId = request.nextUrl.searchParams.get("tarefaId");

  const checkIns = await db.checkIn.findMany({
    where: {
      ...(tarefaId ? { tarefaId } : {}),
      tarefa: { trajetoriaSemana: { trajetoria: { meta: { contaId: conta.id } } } },
    },
    orderBy: { data: "desc" },
  });

  return NextResponse.json({ checkIns });
}
