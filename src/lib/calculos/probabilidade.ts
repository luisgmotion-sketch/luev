import { diasNoMes, diasPassadosNoMes } from "@/lib/calculos/data-utils";
import type { CalculoProbabilidadeResultado } from "@/types/domain";

// Formula MVP de calculo_probabilidade em jogo-metas-patrimonio-schema.json:
// ritmo_esperado = (dias_passados_no_mes / dias_totais_do_mes) * meta_valor
// progresso_real = soma(vendas_realizadas * ticket_medio)
// percentual_chance = (progresso_real / ritmo_esperado) * 100, limitado entre 0 e 150
export function calcularProbabilidade(params: {
  metaValor: number;
  mesReferencia: string;
  vendasRealizadas: number;
  ticketMedio: number;
  dataAtual?: Date;
}): CalculoProbabilidadeResultado {
  const dataAtual = params.dataAtual ?? new Date();
  const diasPassados = diasPassadosNoMes(params.mesReferencia, dataAtual);
  const diasTotais = diasNoMes(params.mesReferencia);

  const ritmoEsperado = (diasPassados / diasTotais) * params.metaValor;
  const progressoReal = params.vendasRealizadas * params.ticketMedio;

  const percentualBruto = ritmoEsperado > 0 ? (progressoReal / ritmoEsperado) * 100 : 0;
  const percentualChance = Math.min(150, Math.max(0, percentualBruto));

  const interpretacao =
    percentualChance > 100 ? "acima_100" : percentualChance >= 70 ? "entre_70_100" : "abaixo_70";

  return {
    ritmo_esperado: ritmoEsperado,
    progresso_real: progressoReal,
    percentual_chance: percentualChance,
    interpretacao,
  };
}

const TEXTOS_FAIXA: Record<CalculoProbabilidadeResultado["interpretacao"], string> = {
  acima_100: "Voce esta no ritmo de passar a meta. Continue no mesmo padrao.",
  entre_70_100: "Dentro do possivel, mas precisa de atencao nas proximas tarefas.",
  abaixo_70: "Alerta: o ritmo atual esta abaixo do necessario, ajuste o esforco desta semana.",
}

export function gerarRecomendacaoTexto(
  resultado: CalculoProbabilidadeResultado,
  leadsFaltantes: number
): string {
  const base = TEXTOS_FAIXA[resultado.interpretacao];
  if (resultado.interpretacao !== "acima_100" && leadsFaltantes > 0) {
    return `${base} Faltam aproximadamente ${leadsFaltantes} leads para ficar no ritmo.`;
  }
  return base;
}
