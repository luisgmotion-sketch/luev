import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashSenha, criarSessao } from "@/lib/auth";
import { registrarContaSchema } from "@/lib/validation/schemas";
import { erroValidacao } from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const dados = registrarContaSchema.safeParse(body);
  if (!dados.success) return erroValidacao(dados.error);

  const jaExiste = await db.conta.findUnique({ where: { email: dados.data.email } });
  if (jaExiste) {
    return NextResponse.json({ erro: "ja existe uma conta com este email" }, { status: 409 });
  }

  const senhaHash = await hashSenha(dados.data.senha);
  const conta = await db.conta.create({
    data: {
      email: dados.data.email,
      senhaHash,
      modoJogo: dados.data.modoJogo,
    },
  });

  await criarSessao(conta.id);

  return NextResponse.json(
    { id: conta.id, email: conta.email, modoJogo: conta.modoJogo },
    { status: 201 }
  );
}
