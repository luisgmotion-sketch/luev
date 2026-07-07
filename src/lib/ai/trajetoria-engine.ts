import { obterClienteAnthropic, MODELO_TRAJETORIA_IA } from "@/lib/ai/anthropic-client";
import { SISTEMA_PROMPT_TRAJETORIA, montarPromptUsuario } from "@/lib/ai/trajetoria-prompt";
import { trajetoriaOutputIASchema } from "@/lib/validation/schemas";
import { db } from "@/lib/db";
import type { Conta, DadosNegocio, Meta, Usuario } from "@prisma/client";
import type { TrajetoriaInputIA, TrajetoriaOutputIA, TarefaTipo } from "@/types/domain";

// Tool JSON schema que espelha output_schema de contrato_ia_trajetoria no
// jogo-metas-patrimonio-schema.json. Usar tool_choice forcado garante resposta em
// JSON estruturado em vez de texto livre.
const TOOL_RETORNAR_TRAJETORIA = {
  name: "retornar_trajetoria",
  description: "Retorna a trajetoria semanal calculada ate a meta do mes.",
  input_schema: {
    type: "object" as const,
    properties: {
      trajetoria: {
        type: "array",
        items: {
          type: "object",
          properties: {
            numero_semana: { type: "integer", minimum: 1, maximum: 5 },
            data_inicio: { type: "string" },
            data_fim: { type: "string" },
            leads_previstos: { type: "integer", minimum: 0 },
            conteudos_previstos: { type: "integer", minimum: 0 },
            posts_previstos: { type: "integer", minimum: 0 },
            follow_ups_previstos: { type: "integer", minimum: 0 },
            vendas_previstas: { type: "integer", minimum: 0 },
            responsavel_usuario_id: { type: "string" },
            justificativa_ia: { type: "string" },
          },
          required: [
            "numero_semana",
            "data_inicio",
            "data_fim",
            "leads_previstos",
            "conteudos_previstos",
            "posts_previstos",
            "follow_ups_previstos",
            "vendas_previstas",
            "responsavel_usuario_id",
            "justificativa_ia",
          ],
        },
      },
      resumo: { type: "string" },
      alertas: { type: "array", items: { type: "string" } },
    },
    required: ["trajetoria", "resumo"],
  },
};

export function montarInputIA(params: {
  meta: Meta;
  dadosNegocio: DadosNegocio;
  usuarios: Usuario[];
  historicoMesesAnteriores: Array<{ mes: string; meta_valor: number; valor_atingido: number }>;
  dataAtual?: Date;
}): TrajetoriaInputIA {
  const { meta, dadosNegocio, usuarios, historicoMesesAnteriores, dataAtual } = params;

  return {
    meta_valor: meta.valorAlvo,
    mes_referencia: meta.mesReferencia,
    data_atual: (dataAtual ?? new Date()).toISOString().slice(0, 10),
    dados_negocio: {
      ticket_medio: dadosNegocio.ticketMedio,
      taxa_conversao: dadosNegocio.taxaConversaoLeadVenda,
      ciclo_medio_venda_dias: dadosNegocio.cicloMedioVendaDias,
      canal_principal: dadosNegocio.canalPrincipalAquisicao,
    },
    usuarios: usuarios.map((u) => ({
      id: u.id,
      papel: u.papel,
      tempo_disponivel_semana_horas: u.tempoDisponivelSemanaHoras,
      leads_abordaveis_por_dia: u.leadsAbordaveisPorDia,
    })),
    historico_meses_anteriores: historicoMesesAnteriores,
    progresso_semana_atual: [],
  };
}

export async function chamarIATrajetoria(input: TrajetoriaInputIA): Promise<TrajetoriaOutputIA> {
  const client = obterClienteAnthropic();

  const resposta = await client.messages.create({
    model: MODELO_TRAJETORIA_IA,
    max_tokens: 4096,
    system: SISTEMA_PROMPT_TRAJETORIA,
    tools: [TOOL_RETORNAR_TRAJETORIA],
    tool_choice: { type: "tool", name: "retornar_trajetoria" },
    messages: [{ role: "user", content: montarPromptUsuario(input) }],
  });

  const blocoFerramenta = resposta.content.find((bloco) => bloco.type === "tool_use");
  if (!blocoFerramenta || blocoFerramenta.type !== "tool_use") {
    throw new Error("IA nao retornou a tool retornar_trajetoria");
  }

  const validado = trajetoriaOutputIASchema.safeParse(blocoFerramenta.input);
  if (!validado.success) {
    throw new Error(`Resposta da IA fora do output_schema: ${validado.error.message}`);
  }

  return validado.data;
}

const TIPO_PARA_CAMPO: Record<TarefaTipo, keyof TrajetoriaOutputIA["trajetoria"][number]> = {
  lead: "leads_previstos",
  conteudo: "conteudos_previstos",
  post: "posts_previstos",
  follow_up: "follow_ups_previstos",
  venda: "vendas_previstas",
};

export async function persistirTrajetoria(metaId: string, output: TrajetoriaOutputIA) {
  return db.$transaction(async (tx) => {
    await tx.trajetoria.deleteMany({ where: { metaId } });

    const trajetoria = await tx.trajetoria.create({
      data: {
        metaId,
        geradaPor: "ia",
        resumo: output.resumo,
        alertas: output.alertas ? JSON.stringify(output.alertas) : null,
      },
    });

    for (const semana of output.trajetoria) {
      const semanaCriada = await tx.trajetoriaSemana.create({
        data: {
          trajetoriaId: trajetoria.id,
          numeroSemana: semana.numero_semana,
          dataInicio: new Date(semana.data_inicio),
          dataFim: new Date(semana.data_fim),
          leadsPrevistos: semana.leads_previstos,
          conteudosPrevistos: semana.conteudos_previstos,
          postsPrevistos: semana.posts_previstos,
          followUpsPrevistos: semana.follow_ups_previstos,
          vendasPrevistas: semana.vendas_previstas,
          responsavelUsuarioId: semana.responsavel_usuario_id,
          justificativaIa: semana.justificativa_ia,
        },
      });

      const tarefas: Array<{ tipo: TarefaTipo; valorMinimo: number }> = (
        Object.keys(TIPO_PARA_CAMPO) as TarefaTipo[]
      )
        .map((tipo) => ({ tipo, valorMinimo: semana[TIPO_PARA_CAMPO[tipo]] as number }))
        .filter((t) => t.valorMinimo > 0);

      for (const tarefa of tarefas) {
        await tx.tarefa.create({
          data: {
            trajetoriaSemanaId: semanaCriada.id,
            tipo: tarefa.tipo,
            valorMinimo: tarefa.valorMinimo,
            responsavelUsuarioId: semana.responsavel_usuario_id,
            status: "pendente",
          },
        });
      }
    }

    return tx.trajetoria.findUniqueOrThrow({
      where: { id: trajetoria.id },
      include: { semanas: { include: { tarefas: true }, orderBy: { numeroSemana: "asc" } } },
    });
  });
}

export async function gerarTrajetoriaParaConta(conta: Conta) {
  const [meta, dadosNegocio, usuarios] = await Promise.all([
    db.meta.findFirst({ where: { contaId: conta.id, status: "em_andamento" }, orderBy: { criadoEm: "desc" } }),
    db.dadosNegocio.findUnique({ where: { contaId: conta.id } }),
    db.usuario.findMany({ where: { contaId: conta.id } }),
  ]);

  if (!meta) throw new Error("nenhuma meta em andamento para esta conta");
  if (!dadosNegocio) throw new Error("dados do negocio nao cadastrados");
  if (usuarios.length === 0) throw new Error("onboarding de usuarios nao concluido");

  const trajetoriaExistente = await db.trajetoria.findUnique({ where: { metaId: meta.id } });
  if (trajetoriaExistente) {
    return db.trajetoria.findUniqueOrThrow({
      where: { id: trajetoriaExistente.id },
      include: { semanas: { include: { tarefas: true }, orderBy: { numeroSemana: "asc" } } },
    });
  }

  const metasAnteriores = await db.meta.findMany({
    where: { contaId: conta.id, status: { in: ["concluida", "nao_atingida"] } },
    orderBy: { mesReferencia: "desc" },
    take: 3,
  });

  const historicoMesesAnteriores = metasAnteriores.map((m) => ({
    mes: m.mesReferencia,
    meta_valor: m.valorAlvo,
    // MVP: sem registro de valor_atingido historico ainda: aproxima pelo valor_alvo
    // quando concluida, ou 0 quando nao_atingida. Ajustavel quando houver historico real de vendas.
    valor_atingido: m.status === "concluida" ? m.valorAlvo : 0,
  }));

  const input = montarInputIA({ meta, dadosNegocio, usuarios, historicoMesesAnteriores });
  const output = await chamarIATrajetoria(input);
  return persistirTrajetoria(meta.id, output);
}
