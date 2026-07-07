import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { erroNaoAutenticado, exigirContaAutenticada } from "@/lib/api-helpers";

export async function GET(request: NextRequest) {
  const conta = await exigirContaAutenticada();
  if (!conta) return erroNaoAutenticado();

  const numeroSemanaParam = request.nextUrl.searchParams.get("numeroSemana");

  const meta = await db.meta.findFirst({
    where: { contaId: conta.id, status: "em_andamento" },
    orderBy: { criadoEm: "desc" },
  });
  if (!meta) return NextResponse.json({ tarefas: [] });

  const tarefas = await db.tarefa.findMany({
    where: {
      trajetoriaSemana: {
        trajetoria: { metaId: meta.id },
        ...(numeroSemanaParam ? { numeroSemana: Number(numeroSemanaParam) } : {}),
      },
    },
    include: { checkIns: true, trajetoriaSemana: true },
    orderBy: [{ trajetoriaSemana: { numeroSemana: "asc" } }, { tipo: "asc" }],
  });

  return NextResponse.json({ tarefas });
}
