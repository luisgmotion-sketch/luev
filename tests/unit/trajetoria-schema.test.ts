import { describe, expect, it } from "vitest";
import { trajetoriaOutputIASchema } from "@/lib/validation/schemas";
import schema from "../../jogo-metas-patrimonio-schema.json";

describe("trajetoriaOutputIASchema", () => {
  it("aceita o exemplo_output literal do jogo-metas-patrimonio-schema.json", () => {
    const exemplo = schema.contrato_ia_trajetoria.exemplo_output;
    const resultado = trajetoriaOutputIASchema.safeParse(exemplo);
    expect(resultado.success).toBe(true);
  });

  it("rejeita quando falta um campo obrigatorio (justificativa_ia)", () => {
    const exemplo = structuredClone(schema.contrato_ia_trajetoria.exemplo_output);
    // @ts-expect-error remocao proposital para o teste
    delete exemplo.trajetoria[0].justificativa_ia;

    const resultado = trajetoriaOutputIASchema.safeParse(exemplo);
    expect(resultado.success).toBe(false);
  });

  it("rejeita numero_semana fora do intervalo 1-5", () => {
    const exemplo = structuredClone(schema.contrato_ia_trajetoria.exemplo_output);
    exemplo.trajetoria[0].numero_semana = 9;

    const resultado = trajetoriaOutputIASchema.safeParse(exemplo);
    expect(resultado.success).toBe(false);
  });

  it("aceita alertas ausente (campo opcional)", () => {
    const exemplo = structuredClone(schema.contrato_ia_trajetoria.exemplo_output);
    // @ts-expect-error remocao proposital para o teste
    delete exemplo.alertas;

    const resultado = trajetoriaOutputIASchema.safeParse(exemplo);
    expect(resultado.success).toBe(true);
  });
});
