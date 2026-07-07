import { NextResponse } from "next/server";
import { obterContaAtual } from "@/lib/auth";

export async function GET() {
  const conta = await obterContaAtual();
  if (!conta) return NextResponse.json({ conta: null });

  return NextResponse.json({
    conta: {
      id: conta.id,
      email: conta.email,
      modoJogo: conta.modoJogo,
      usuarios: conta.usuarios,
      dadosNegocio: conta.dadosNegocio,
    },
  });
}
