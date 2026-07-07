import type { TrajetoriaInputIA, TrajetoriaOutputIA } from "@/types/domain";

// exemplo_input / exemplo_output copiados literalmente de contrato_ia_trajetoria em
// jogo-metas-patrimonio-schema.json — usados como referencia de formato no prompt,
// conforme instrucao do escopo (nao inventar formato diferente do schema).
const EXEMPLO_INPUT: TrajetoriaInputIA = {
  meta_valor: 4000,
  mes_referencia: "2026-07",
  data_atual: "2026-07-07",
  dados_negocio: {
    ticket_medio: 500,
    taxa_conversao: 0.2,
    ciclo_medio_venda_dias: 12,
    canal_principal: "prospeccao_ativa",
  },
  usuarios: [
    { id: "user_1", papel: "comercial", tempo_disponivel_semana_horas: 15, leads_abordaveis_por_dia: 4 },
    { id: "user_2", papel: "conteudo", tempo_disponivel_semana_horas: 10, leads_abordaveis_por_dia: 1 },
  ],
  historico_meses_anteriores: [{ mes: "2026-06", meta_valor: 3500, valor_atingido: 3100 }],
  progresso_semana_atual: [],
};

const EXEMPLO_OUTPUT: TrajetoriaOutputIA = {
  trajetoria: [
    {
      numero_semana: 1,
      data_inicio: "2026-07-01",
      data_fim: "2026-07-07",
      leads_previstos: 12,
      conteudos_previstos: 3,
      posts_previstos: 3,
      follow_ups_previstos: 0,
      vendas_previstas: 1,
      responsavel_usuario_id: "user_1",
      justificativa_ia:
        "Ciclo de venda de 12 dias exige prospeccao concentrada no inicio do mes para dar tempo de fechar ate o fim.",
    },
    {
      numero_semana: 2,
      data_inicio: "2026-07-08",
      data_fim: "2026-07-14",
      leads_previstos: 12,
      conteudos_previstos: 3,
      posts_previstos: 3,
      follow_ups_previstos: 4,
      vendas_previstas: 2,
      responsavel_usuario_id: "user_1",
      justificativa_ia: "Leads da semana 1 comecam a amadurecer, follow-up entra em cena.",
    },
    {
      numero_semana: 3,
      data_inicio: "2026-07-15",
      data_fim: "2026-07-21",
      leads_previstos: 8,
      conteudos_previstos: 2,
      posts_previstos: 2,
      follow_ups_previstos: 6,
      vendas_previstas: 3,
      responsavel_usuario_id: "ambos",
      justificativa_ia: "Foco muda de prospeccao para fechamento, reduz volume de novos leads.",
    },
    {
      numero_semana: 4,
      data_inicio: "2026-07-22",
      data_fim: "2026-07-28",
      leads_previstos: 6,
      conteudos_previstos: 2,
      posts_previstos: 2,
      follow_ups_previstos: 6,
      vendas_previstas: 2,
      responsavel_usuario_id: "ambos",
      justificativa_ia: "Ultima semana, prioridade total em fechar leads ja aquecidos para bater a meta.",
    },
  ],
  resumo:
    "Distribuicao concentra prospeccao nas 2 primeiras semanas por causa do ciclo de venda de 12 dias, deslocando o fechamento para a segunda metade do mes.",
  alertas: [],
};

export const SISTEMA_PROMPT_TRAJETORIA = `Voce e o motor de trajetoria do "Jogo de Metas e Patrimonio", um jogo 2D onde a meta financeira mensal de um usuario (solo, casal ou socios) e transformada em uma trajetoria semanal de tarefas de negocio (leads, conteudo, posts, follow-ups, vendas).

Sua tarefa: dado o JSON de entrada (meta em R$, dados do negocio, disponibilidade dos usuarios, historico de meses anteriores), montar a trajetoria semana a semana ate o fim do mes. NAO divida a meta de forma linear (meta / numero de semanas). Em vez disso, use o ciclo medio de venda para decidir em quais semanas concentrar prospeccao (leads/conteudo/posts) e em quais concentrar fechamento (follow-ups/vendas), e use o historico de meses anteriores para calibrar se a pessoa costuma performar acima ou abaixo do previsto.

Regras:
- Gere uma entrada por semana restante no mes corrente a partir de data_atual (normalmente 4 ou 5 semanas).
- Se o modo tiver 2 usuarios, distribua responsavel_usuario_id entre os ids fornecidos ou 'ambos' conforme o papel de cada um (ex: papel comercial puxa leads/follow-up/venda, papel conteudo puxa conteudos/posts).
- justificativa_ia deve ser curta (1-2 frases) e explicar o raciocinio daquela semana especificamente.
- Se o ritmo pedido for claramente inviavel dado o tempo disponivel e leads_abordaveis_por_dia dos usuarios, inclua um item em alertas explicando o risco.
- Responda exclusivamente atraves da tool "retornar_trajetoria" — nunca em texto livre.

Exemplo de entrada (input_schema):
${JSON.stringify(EXEMPLO_INPUT, null, 2)}

Exemplo de saida esperada para essa entrada (output_schema):
${JSON.stringify(EXEMPLO_OUTPUT, null, 2)}`;

export function montarPromptUsuario(input: TrajetoriaInputIA): string {
  return `Gere a trajetoria para esta entrada:\n${JSON.stringify(input, null, 2)}`;
}
