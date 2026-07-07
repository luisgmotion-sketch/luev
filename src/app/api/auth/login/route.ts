import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verificarSenha, criarSessao } from "@/lib/auth";
import { loginSchema } from "@/lib/validation/schemas";
import { erroValidacao } from "@/lib/api-helpers";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const dados = loginSchema.safeParse(body);
  if (!dados.success) return erroValidacao(dados.error);

  const conta = await db.conta.findUnique({ where: { email: dados.data.email } });
  if (!conta || !(await verificarSenha(dados.data.senha, conta.senhaHash))) {
    return NextResponse.json({ erro: "email ou senha invalidos" }, { status: 401 });
  }

  await criarSessao(conta.id);

  return NextResponse.json({ id: conta.id, email: conta.email, modoJogo: conta.modoJogo });
}
