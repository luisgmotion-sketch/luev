import { describe, expect, it } from "vitest";
import { diasNoMes, diasPassadosNoMes, semanasDoMes, primeiroDiaMes, ultimoDiaMes } from "@/lib/calculos/data-utils";

describe("data-utils", () => {
  it("calcula o primeiro e ultimo dia do mes de referencia", () => {
    expect(primeiroDiaMes("2026-07").toISOString().slice(0, 10)).toBe("2026-07-01");
    expect(ultimoDiaMes("2026-07").toISOString().slice(0, 10)).toBe("2026-07-31");
  });

  it("calcula dias no mes corretamente (mes de 31 e mes de 30 dias)", () => {
    expect(diasNoMes("2026-07")).toBe(31);
    expect(diasNoMes("2026-04")).toBe(30);
  });

  it("calcula dias passados no mes batendo com o exemplo do schema (dia 7 de 31)", () => {
    expect(diasPassadosNoMes("2026-07", new Date("2026-07-07T12:00:00Z"))).toBe(7);
  });

  it("divide o mes em semanas de 7 dias, ultima semana mais curta", () => {
    const semanas = semanasDoMes("2026-07");
    expect(semanas).toHaveLength(5);
    expect(semanas[0].numero).toBe(1);
    expect(semanas[0].inicio.toISOString().slice(0, 10)).toBe("2026-07-01");
    expect(semanas[0].fim.toISOString().slice(0, 10)).toBe("2026-07-07");
    expect(semanas.at(-1)!.fim.toISOString().slice(0, 10)).toBe("2026-07-31");
    expect(semanas.at(-1)!.inicio.toISOString().slice(0, 10)).toBe("2026-07-29");
  });
});
