// Tipos derivados diretamente das entidades e do contrato_ia_trajetoria
// em jogo-metas-patrimonio-schema.json.

export type ModoJogo = "solo" | "casal" | "socios";
export type Papel = "comercial" | "conteudo" | "operacao" | "misto";
export type CanalAquisicao =
  | "instagram"
  | "indicacao"
  | "prospeccao_ativa"
  | "trafego_pago"
  | "outro";
export type TarefaTipo = "lead" | "conteudo" | "post" | "follow_up" | "venda";
export type TarefaStatus = "pendente" | "parcial" | "concluida";
export type RecompensaTipo = "jogo" | "real";
export type RecompensaStatus = "bloqueada" | "disponivel" | "resgatada";

export interface TrajetoriaSemanaIA {
  numero_semana: number;
  data_inicio: string;
  data_fim: string;
  leads_previstos: number;
  conteudos_previstos: number;
  posts_previstos: number;
  follow_ups_previstos: number;
  vendas_previstas: number;
  responsavel_usuario_id: string;
  justificativa_ia: string;
}

// input_schema de contrato_ia_trajetoria
export interface TrajetoriaInputIA {
  meta_valor: number;
  mes_referencia: string;
  data_atual: string;
  dados_negocio: {
    ticket_medio: number;
    taxa_conversao: number;
    ciclo_medio_venda_dias: number;
    canal_principal: string;
  };
  usuarios: Array<{
    id: string;
    papel: string;
    tempo_disponivel_semana_horas: number;
    leads_abordaveis_por_dia: number;
  }>;
  historico_meses_anteriores?: Array<{
    mes: string;
    meta_valor: number;
    valor_atingido: number;
  }>;
  progresso_semana_atual?: Array<{
    tarefa_tipo: TarefaTipo;
    valor_realizado: number;
  }>;
}

// output_schema de contrato_ia_trajetoria
export interface TrajetoriaOutputIA {
  trajetoria: TrajetoriaSemanaIA[];
  resumo: string;
  alertas?: string[];
}

export interface CalculoProbabilidadeResultado {
  ritmo_esperado: number;
  progresso_real: number;
  percentual_chance: number;
  interpretacao: "acima_100" | "entre_70_100" | "abaixo_70";
}
