import Anthropic from "@anthropic-ai/sdk";

let cliente: Anthropic | null = null;

export function obterClienteAnthropic(): Anthropic {
  if (!cliente) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error("ANTHROPIC_API_KEY nao configurada (veja .env.example)");
    }
    cliente = new Anthropic({ apiKey });
  }
  return cliente;
}

export const MODELO_TRAJETORIA_IA = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-5";
