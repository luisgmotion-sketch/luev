import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { recompensaSchema } from "@/lib/validation/schemas";
import { erroValidacao, erroNaoAutenticado, exigirContaAutenticada } from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  const conta = await exigirContaAutenticada();
  if (!conta) return erroNaoAutenticado();

  const body = await request.json();
  const dados = recompensaSchema.safeParse(body);
  if (!dados.success) return erroValidacao(dados.error);

  const recompensa = await db.recompensa.create({
    data: {
      contaId: conta.id,
      tipo: dados.data.tipo,
      condicao: dados.data.condicao,
      descricao: dados.data.descricao,
      status: "bloqueada",
    },
  });

  return NextResponse.json({ recompensa }, { status: 201 });
}

export async function GET() {
  const conta = await exigirContaAutenticada();
  if (!conta) return erroNaoAutenticado();

  const recompensas = await db.recompensa.findMany({
    where: { contaId: conta.id },
    orderBy: { criadoEm: "desc" },
  });

  return NextResponse.json({ recompensas });
}
