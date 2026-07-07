import { describe, expect, it } from "vitest";
import { montarInputIA } from "@/lib/ai/trajetoria-engine";
import type { DadosNegocio, Meta, Usuario } from "@prisma/client";

describe("montarInputIA", () => {
  it("mapeia entidades do banco para o input_schema do contrato_ia_trajetoria", () => {
    const meta = {
      id: "meta_1",
      contaId: "conta_1",
      valorAlvo: 4000,
      mesReferencia: "2026-07",
      dataInicio: new Date("2026-07-01"),
      dataFim: new Date("2026-07-31"),
      status: "em_andamento",
      criadoEm: new Date(),
    } as Meta;

    const dadosNegocio = {
      id: "negocio_1",
      contaId: "conta_1",
      nicho: null,
      ticketMedio: 500,
      taxaConversaoLeadVenda: 0.2,
      canalPrincipalAquisicao: "prospeccao_ativa",
      cicloMedioVendaDias: 12,
      atualizadoEm: new Date(),
    } as DadosNegocio;

    const usuarios = [
      {
        id: "user_1",
        contaId: "conta_1",
        nome: "Usuario 1",
        idade: 30,
        papel: "comercial",
        tempoDisponivelSemanaHoras: 15,
        leadsAbordaveisPorDia: 4,
        tiposConteudoPossiveis: "[]",
        rendaMensalMedia: null,
        criadoEm: new Date(),
      },
    ] as Usuario[];

    const input = montarInputIA({
      meta,
      dadosNegocio,
      usuarios,
      historicoMesesAnteriores: [{ mes: "2026-06", meta_valor: 3500, valor_atingido: 3100 }],
      dataAtual: new Date("2026-07-07T12:00:00Z"),
    });

    expect(input.meta_valor).toBe(4000);
    expect(input.mes_referencia).toBe("2026-07");
    expect(input.data_atual).toBe("2026-07-07");
    expect(input.dados_negocio).toEqual({
      ticket_medio: 500,
      taxa_conversao: 0.2,
      ciclo_medio_venda_dias: 12,
      canal_principal: "prospeccao_ativa",
    });
    expect(input.usuarios).toEqual([
      { id: "user_1", papel: "comercial", tempo_disponivel_semana_horas: 15, leads_abordaveis_por_dia: 4 },
    ]);
    expect(input.historico_meses_anteriores).toEqual([
      { mes: "2026-06", meta_valor: 3500, valor_atingido: 3100 },
    ]);
    expect(input.progresso_semana_atual).toEqual([]);
  });
});
