import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { patrimonioSchema } from "@/lib/validation/schemas";
import { erroValidacao, erroNaoAutenticado, exigirContaAutenticada } from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  const conta = await exigirContaAutenticada();
  if (!conta) return erroNaoAutenticado();

  const body = await request.json();
  const dados = patrimonioSchema.safeParse(body);
  if (!dados.success) return erroValidacao(dados.error);

  const registro = await db.patrimonio.create({
    data: {
      contaId: conta.id,
      dataRegistro: new Date(dados.data.dataRegistro),
      ativos: dados.data.ativos,
      dividas: dados.data.dividas,
    },
  });

  return NextResponse.json(
    { patrimonio: { ...registro, liquido: registro.ativos - registro.dividas } },
    { status: 201 }
  );
}

export async function GET() {
  const conta = await exigirContaAutenticada();
  if (!conta) return erroNaoAutenticado();

  const registros = await db.patrimonio.findMany({
    where: { contaId: conta.id },
    orderBy: { dataRegistro: "asc" },
  });

  const historico = registros.map((r) => ({ ...r, liquido: r.ativos - r.dividas }));
  const atual = historico.at(-1) ?? null;

  return NextResponse.json({ historico, atual });
}
