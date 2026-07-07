import { NextResponse } from "next/server";
import { erroNaoAutenticado, exigirContaAutenticada } from "@/lib/api-helpers";
import { gerarTrajetoriaParaConta } from "@/lib/ai/trajetoria-engine";

// Chamada unica no inicio do mes (sem replanejamento automatico no MVP, conforme escopo).
export async function POST() {
  const conta = await exigirContaAutenticada();
  if (!conta) return erroNaoAutenticado();

  try {
    const trajetoria = await gerarTrajetoriaParaConta(conta);
    return NextResponse.json({ trajetoria }, { status: 201 });
  } catch (erro) {
    const mensagem = erro instanceof Error ? erro.message : "erro desconhecido";
    return NextResponse.json({ erro: mensagem }, { status: 422 });
  }
}
