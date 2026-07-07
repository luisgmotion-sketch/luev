import { describe, expect, it } from "vitest";
import { calcularProbabilidade, gerarRecomendacaoTexto } from "@/lib/calculos/probabilidade";

describe("calcularProbabilidade", () => {
  it("reproduz o exemplo de calculo_probabilidade do schema (abaixo_70)", () => {
    // exemplo do jogo-metas-patrimonio-schema.json > calculo_probabilidade.exemplo
    const resultado = calcularProbabilidade({
      metaValor: 4000,
      mesReferencia: "2026-07",
      vendasRealizadas: 1,
      ticketMedio: 500,
      dataAtual: new Date("2026-07-07T12:00:00Z"),
    });

    expect(resultado.ritmo_esperado).toBeCloseTo(903.2, 1);
    expect(resultado.progresso_real).toBe(500);
    expect(resultado.percentual_chance).toBeCloseTo(55.4, 1);
    expect(resultado.interpretacao).toBe("abaixo_70");
  });

  it("classifica acima_100 quando o progresso supera o ritmo esperado", () => {
    const resultado = calcularProbabilidade({
      metaValor: 4000,
      mesReferencia: "2026-07",
      vendasRealizadas: 5,
      ticketMedio: 500,
      dataAtual: new Date("2026-07-07T12:00:00Z"),
    });

    expect(resultado.percentual_chance).toBeGreaterThan(100);
    expect(resultado.interpretacao).toBe("acima_100");
  });

  it("classifica entre_70_100 dentro da faixa intermediaria", () => {
    const resultado = calcularProbabilidade({
      metaValor: 4000,
      mesReferencia: "2026-07",
      vendasRealizadas: 1.7,
      ticketMedio: 500,
      dataAtual: new Date("2026-07-07T12:00:00Z"),
    });

    expect(resultado.percentual_chance).toBeGreaterThanOrEqual(70);
    expect(resultado.percentual_chance).toBeLessThanOrEqual(100);
    expect(resultado.interpretacao).toBe("entre_70_100");
  });

  it("nunca ultrapassa 150 mesmo com progresso muito acima do ritmo", () => {
    const resultado = calcularProbabilidade({
      metaValor: 4000,
      mesReferencia: "2026-07",
      vendasRealizadas: 100,
      ticketMedio: 500,
      dataAtual: new Date("2026-07-07T12:00:00Z"),
    });

    expect(resultado.percentual_chance).toBe(150);
  });

  it("nunca fica negativo quando nao ha progresso", () => {
    const resultado = calcularProbabilidade({
      metaValor: 4000,
      mesReferencia: "2026-07",
      vendasRealizadas: 0,
      ticketMedio: 500,
      dataAtual: new Date("2026-07-07T12:00:00Z"),
    });

    expect(resultado.percentual_chance).toBe(0);
    expect(resultado.interpretacao).toBe("abaixo_70");
  });
});

describe("gerarRecomendacaoTexto", () => {
  it("inclui a quantidade de leads faltantes quando abaixo do ritmo", () => {
    const resultado = calcularProbabilidade({
      metaValor: 4000,
      mesReferencia: "2026-07",
      vendasRealizadas: 0,
      ticketMedio: 500,
      dataAtual: new Date("2026-07-07T12:00:00Z"),
    });

    const texto = gerarRecomendacaoTexto(resultado, 12);
    expect(texto).toContain("12 leads");
  });

  it("nao menciona leads faltantes quando ja esta acima_100", () => {
    const resultado = calcularProbabilidade({
      metaValor: 4000,
      mesReferencia: "2026-07",
      vendasRealizadas: 5,
      ticketMedio: 500,
      dataAtual: new Date("2026-07-07T12:00:00Z"),
    });

    const texto = gerarRecomendacaoTexto(resultado, 12);
    expect(texto).not.toContain("leads");
  });
});
