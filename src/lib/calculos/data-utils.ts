// Utilitarios de data para o mes de referencia (formato YYYY-MM) da Meta.

export function primeiroDiaMes(mesReferencia: string): Date {
  const [ano, mes] = mesReferencia.split("-").map(Number);
  return new Date(Date.UTC(ano, mes - 1, 1));
}

export function ultimoDiaMes(mesReferencia: string): Date {
  const [ano, mes] = mesReferencia.split("-").map(Number);
  return new Date(Date.UTC(ano, mes, 0));
}

export function diasNoMes(mesReferencia: string): number {
  return ultimoDiaMes(mesReferencia).getUTCDate();
}

export function diasPassadosNoMes(mesReferencia: string, dataAtual: Date): number {
  const inicio = primeiroDiaMes(mesReferencia);
  const fim = ultimoDiaMes(mesReferencia);
  const dataLimitada = dataAtual < inicio ? inicio : dataAtual > fim ? fim : dataAtual;
  const diffMs = dataLimitada.getTime() - inicio.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
}

// Divide o mes em semanas de 7 dias (a ultima pode ser mais curta), conforme
// TrajetoriaSemana.numero_semana (1-5) do schema.
export function semanasDoMes(mesReferencia: string): Array<{ numero: number; inicio: Date; fim: Date }> {
  const inicioMes = primeiroDiaMes(mesReferencia);
  const fimMes = ultimoDiaMes(mesReferencia);
  const semanas: Array<{ numero: number; inicio: Date; fim: Date }> = [];

  let inicioSemana = inicioMes;
  let numero = 1;
  while (inicioSemana <= fimMes) {
    const fimSemana = new Date(inicioSemana);
    fimSemana.setUTCDate(fimSemana.getUTCDate() + 6);
    const fimSemanaLimitado = fimSemana > fimMes ? fimMes : fimSemana;

    semanas.push({ numero, inicio: inicioSemana, fim: fimSemanaLimitado });

    const proximoInicio = new Date(fimSemanaLimitado);
    proximoInicio.setUTCDate(proximoInicio.getUTCDate() + 1);
    inicioSemana = proximoInicio;
    numero += 1;
  }

  return semanas;
}
