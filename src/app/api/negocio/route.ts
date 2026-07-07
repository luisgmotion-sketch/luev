import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { dadosNegocioSchema } from "@/lib/validation/schemas";
import { erroValidacao, erroNaoAutenticado, exigirContaAutenticada } from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  const conta = await exigirContaAutenticada();
  if (!conta) return erroNaoAutenticado();

  const body = await request.json();
  const dados = dadosNegocioSchema.safeParse(body);
  if (!dados.success) return erroValidacao(dados.error);

  const dadosNegocio = await db.dadosNegocio.upsert({
    where: { contaId: conta.id },
    create: { contaId: conta.id, ...dados.data },
    update: dados.data,
  });

  return NextResponse.json({ dadosNegocio }, { status: 201 });
}

export async function GET() {
  const conta = await exigirContaAutenticada();
  if (!conta) return erroNaoAutenticado();

  const dadosNegocio = await db.dadosNegocio.findUnique({ where: { contaId: conta.id } });
  return NextResponse.json({ dadosNegocio });
}
