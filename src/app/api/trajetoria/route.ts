import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { erroNaoAutenticado, erroNaoEncontrado, exigirContaAutenticada } from "@/lib/api-helpers";

export async function GET(request: NextRequest) {
  const conta = await exigirContaAutenticada();
  if (!conta) return erroNaoAutenticado();

  const mesReferencia = request.nextUrl.searchParams.get("mesReferencia");

  const meta = mesReferencia
    ? await db.meta.findUnique({ where: { contaId_mesReferencia: { contaId: conta.id, mesReferencia } } })
    : await db.meta.findFirst({ where: { contaId: conta.id, status: "em_andamento" }, orderBy: { criadoEm: "desc" } });

  if (!meta) return erroNaoEncontrado("meta nao encontrada");

  const trajetoria = await db.trajetoria.findUnique({
    where: { metaId: meta.id },
    include: { semanas: { include: { tarefas: true }, orderBy: { numeroSemana: "asc" } } },
  });

  return NextResponse.json({ meta, trajetoria });
}
