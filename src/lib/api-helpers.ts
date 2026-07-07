import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { obterContaAtual } from "@/lib/auth";

export function erroValidacao(erro: ZodError) {
  return NextResponse.json(
    { erro: "dados invalidos", detalhes: erro.flatten() },
    { status: 400 }
  );
}

export function erroNaoAutenticado() {
  return NextResponse.json({ erro: "nao autenticado" }, { status: 401 });
}

export function erroNaoEncontrado(mensagem = "recurso nao encontrado") {
  return NextResponse.json({ erro: mensagem }, { status: 404 });
}

export async function exigirContaAutenticada() {
  const conta = await obterContaAtual();
  if (!conta) return null;
  return conta;
}
