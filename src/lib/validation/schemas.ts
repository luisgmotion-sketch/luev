import { z } from "zod";

export const modoJogoSchema = z.enum(["solo", "casal", "socios"]);
export const papelSchema = z.enum(["comercial", "conteudo", "operacao", "misto"]);
export const canalAquisicaoSchema = z.enum([
  "instagram",
  "indicacao",
  "prospeccao_ativa",
  "trafego_pago",
  "outro",
]);
export const tarefaTipoSchema = z.enum(["lead", "conteudo", "post", "follow_up", "venda"]);

export const registrarContaSchema = z.object({
  email: z.string().email(),
  senha: z.string().min(6, "senha deve ter ao menos 6 caracteres"),
  modoJogo: modoJogoSchema,
});

export const loginSchema = z.object({
  email: z.string().email(),
  senha: z.string().min(1),
});

export const usuarioOnboardingSchema = z.object({
  nome: z.string().min(1),
  idade: z.number().int().positive().optional(),
  papel: papelSchema,
  tempoDisponivelSemanaHoras: z.number().nonnegative(),
  leadsAbordaveisPorDia: z.number().int().nonnegative(),
  tiposConteudoPossiveis: z.array(z.string()),
  rendaMensalMedia: z.number().nonnegative().optional(),
});

export const onboardingSchema = z.object({
  usuarios: z.array(usuarioOnboardingSchema).min(1).max(2),
});

export const dadosNegocioSchema = z.object({
  nicho: z.string().optional(),
  ticketMedio: z.number().positive(),
  taxaConversaoLeadVenda: z.number().min(0).max(1),
  canalPrincipalAquisicao: canalAquisicaoSchema,
  cicloMedioVendaDias: z.number().int().positive(),
});

export const metaSchema = z.object({
  valorAlvo: z.number().positive(),
  mesReferencia: z.string().regex(/^\d{4}-\d{2}$/, "formato esperado YYYY-MM"),
});

export const checkinSchema = z.object({
  tarefaId: z.string().uuid(),
  usuarioId: z.string().uuid(),
  data: z.string(),
  valorRealizado: z.number().nonnegative(),
  observacao: z.string().optional(),
});

export const patrimonioSchema = z.object({
  dataRegistro: z.string(),
  ativos: z.number().nonnegative(),
  dividas: z.number().nonnegative(),
});

export const recompensaSchema = z.object({
  tipo: z.enum(["jogo", "real"]),
  condicao: z.string().min(1),
  descricao: z.string().min(1),
});

// output_schema do contrato_ia_trajetoria — usado para validar a resposta do Claude
// antes de persistir. Espelha TrajetoriaSemana em jogo-metas-patrimonio-schema.json.
export const trajetoriaSemanaIASchema = z.object({
  numero_semana: z.number().int().min(1).max(5),
  data_inicio: z.string(),
  data_fim: z.string(),
  leads_previstos: z.number().int().nonnegative(),
  conteudos_previstos: z.number().int().nonnegative(),
  posts_previstos: z.number().int().nonnegative(),
  follow_ups_previstos: z.number().int().nonnegative(),
  vendas_previstas: z.number().int().nonnegative(),
  responsavel_usuario_id: z.string().min(1),
  justificativa_ia: z.string().min(1),
});

export const trajetoriaOutputIASchema = z.object({
  trajetoria: z.array(trajetoriaSemanaIASchema).min(1),
  resumo: z.string().min(1),
  alertas: z.array(z.string()).optional(),
});
