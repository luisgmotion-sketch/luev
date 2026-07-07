"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client-api";

const ROTULOS_TIPO: Record<string, string> = {
  lead: "Lead abordado",
  conteudo: "Conteudo criado",
  post: "Post publicado",
  follow_up: "Follow-up",
  venda: "Venda fechada",
};

interface RevisaoDTO {
  id: string;
  numeroSemana: number;
  tarefasConcluidas: string;
  tarefasNaoConcluidas: string;
  patrimonioAtual: number;
  percentualChanceMeta: number;
  recomendacaoTexto: string;
}

interface TarefaDTO {
  id: string;
  tipo: keyof typeof ROTULOS_TIPO;
  valorMinimo: number;
}

function interpretacao(percentual: number): "acima_100" | "entre_70_100" | "abaixo_70" {
  if (percentual > 100) return "acima_100";
  if (percentual >= 70) return "entre_70_100";
  return "abaixo_70";
}

export default function PaginaRevisaoSemanal() {
  const [numeroSemana, setNumeroSemana] = useState(1);
  const [tarefas, setTarefas] = useState<TarefaDTO[]>([]);
  const [revisao, setRevisao] = useState<RevisaoDTO | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [fechando, setFechando] = useState(false);

  async function carregarTarefas(semana: number) {
    const resposta = await api.get<{ tarefas: TarefaDTO[] }>(`/api/tarefas?numeroSemana=${semana}`);
    setTarefas(resposta.tarefas);
  }

  async function carregarRevisao(semana: number) {
    const resposta = await api.get<{ revisoes: RevisaoDTO[] }>("/api/revisao-semanal");
    setRevisao(resposta.revisoes.find((r) => r.numeroSemana === semana) ?? null);
  }

  useEffect(() => {
    carregarTarefas(numeroSemana);
    carregarRevisao(numeroSemana);
  }, [numeroSemana]);

  async function fecharSemana() {
    setErro(null);
    setFechando(true);
    try {
      const resposta = await api.post<{ revisao: RevisaoDTO }>("/api/revisao-semanal", { numeroSemana });
      setRevisao(resposta.revisao);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "erro ao fechar semana");
    } finally {
      setFechando(false);
    }
  }

  function nomeTarefa(id: string) {
    const tarefa = tarefas.find((t) => t.id === id);
    return tarefa ? `${ROTULOS_TIPO[tarefa.tipo] ?? tarefa.tipo} (min. ${tarefa.valorMinimo})` : id;
  }

  const concluidas: string[] = revisao ? JSON.parse(revisao.tarefasConcluidas) : [];
  const naoConcluidas: string[] = revisao ? JSON.parse(revisao.tarefasNaoConcluidas) : [];

  return (
    <div className="container">
      <div className="card">
        <h2>Revisao semanal</h2>
        <p className="texto-fraco">
          Fechamento de domingo: o que foi cumprido, o patrimonio atual e a % de chance de bater a meta.
        </p>
        <div className="campo" style={{ maxWidth: 160 }}>
          <label>Semana</label>
          <select value={numeroSemana} onChange={(e) => setNumeroSemana(Number(e.target.value))}>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                Semana {n}
              </option>
            ))}
          </select>
        </div>
        <button onClick={fecharSemana} disabled={fechando}>
          {fechando ? "Calculando..." : "Fechar / recalcular semana"}
        </button>
        {erro && <p className="erro">{erro}</p>}
      </div>

      {revisao && (
        <>
          <div className="card">
            <h2>Checklist</h2>
            <p>
              <strong>Concluidas</strong>
            </p>
            <ul>
              {concluidas.length === 0 && <li className="texto-fraco">nenhuma</li>}
              {concluidas.map((id) => (
                <li key={id}>{nomeTarefa(id)}</li>
              ))}
            </ul>
            <p>
              <strong>Nao concluidas</strong>
            </p>
            <ul>
              {naoConcluidas.length === 0 && <li className="texto-fraco">nenhuma</li>}
              {naoConcluidas.map((id) => (
                <li key={id}>{nomeTarefa(id)}</li>
              ))}
            </ul>
          </div>

          <div className="card">
            <h2>Patrimonio e chance de bater a meta</h2>
            <p>Patrimonio atual: R$ {revisao.patrimonioAtual.toLocaleString("pt-BR")}</p>
            <p>
              Chance de bater a meta:{" "}
              <span className={`badge ${interpretacao(revisao.percentualChanceMeta)}`}>
                {revisao.percentualChanceMeta.toFixed(1)}%
              </span>
            </p>
            <div className="barra-progresso" style={{ margin: "8px 0" }}>
              <div style={{ width: `${Math.min(100, revisao.percentualChanceMeta)}%` }} />
            </div>
            <p>{revisao.recomendacaoTexto}</p>
          </div>
        </>
      )}
    </div>
  );
}
