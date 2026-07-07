"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client-api";
import { useContaAtual } from "@/components/layout/ContaProvider";

const ROTULOS_TIPO: Record<string, string> = {
  lead: "Lead abordado",
  conteudo: "Conteudo criado",
  post: "Post publicado",
  follow_up: "Follow-up",
  venda: "Venda fechada",
};

interface CheckInDTO {
  id: string;
  valorRealizado: number;
}

interface TarefaDTO {
  id: string;
  tipo: keyof typeof ROTULOS_TIPO;
  valorMinimo: number;
  status: "pendente" | "parcial" | "concluida";
  responsavelUsuarioId: string;
  checkIns: CheckInDTO[];
  trajetoriaSemana: { numeroSemana: number };
}

export default function PaginaCheckin() {
  const { conta } = useContaAtual();
  const [tarefas, setTarefas] = useState<TarefaDTO[]>([]);
  const [usuarioId, setUsuarioId] = useState("");
  const [valores, setValores] = useState<Record<string, string>>({});
  const [enviandoId, setEnviandoId] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  async function carregar() {
    try {
      const resposta = await api.get<{ tarefas: TarefaDTO[] }>("/api/tarefas");
      setTarefas(resposta.tarefas);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "erro ao carregar tarefas");
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  useEffect(() => {
    if (conta && conta.usuarios.length > 0 && !usuarioId) {
      setUsuarioId(conta.usuarios[0].id);
    }
  }, [conta, usuarioId]);

  function totalRealizado(tarefa: TarefaDTO) {
    return tarefa.checkIns.reduce((soma, c) => soma + c.valorRealizado, 0);
  }

  async function registrarCheckin(tarefa: TarefaDTO) {
    const valor = Number(valores[tarefa.id] ?? "0");
    if (!usuarioId || !valor || valor <= 0) return;

    setErro(null);
    setEnviandoId(tarefa.id);
    try {
      await api.post("/api/checkin", {
        tarefaId: tarefa.id,
        usuarioId,
        data: new Date().toISOString().slice(0, 10),
        valorRealizado: valor,
      });
      setValores((atual) => ({ ...atual, [tarefa.id]: "" }));
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : "erro ao registrar check-in");
    } finally {
      setEnviandoId(null);
    }
  }

  const tarefasPorSemana = tarefas.reduce<Record<number, TarefaDTO[]>>((acc, t) => {
    const semana = t.trajetoriaSemana.numeroSemana;
    acc[semana] = acc[semana] ?? [];
    acc[semana].push(t);
    return acc;
  }, {});

  return (
    <div className="container">
      <div className="card">
        <h2>Check-in de tarefas</h2>
        <p className="texto-fraco">Registro manual diario, tipo diario de bordo gamificado.</p>
        {conta && conta.usuarios.length > 1 && (
          <div className="campo">
            <label>Quem esta registrando</label>
            <select value={usuarioId} onChange={(e) => setUsuarioId(e.target.value)}>
              {conta.usuarios.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nome}
                </option>
              ))}
            </select>
          </div>
        )}
        {erro && <p className="erro">{erro}</p>}
      </div>

      {Object.keys(tarefasPorSemana).length === 0 && (
        <p className="texto-fraco">Nenhuma tarefa ainda — gere a trajetoria na tela de Meta.</p>
      )}

      {Object.entries(tarefasPorSemana)
        .sort(([a], [b]) => Number(a) - Number(b))
        .map(([semana, tarefasSemana]) => (
          <div className="card" key={semana}>
            <h2>Semana {semana}</h2>
            <div className="grade">
              {tarefasSemana.map((tarefa) => {
                const realizado = totalRealizado(tarefa);
                return (
                  <div key={tarefa.id} className="linha" style={{ alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <strong>{ROTULOS_TIPO[tarefa.tipo] ?? tarefa.tipo}</strong>{" "}
                      <span className={`badge ${tarefa.status}`}>{tarefa.status}</span>
                      <div className="texto-fraco">
                        {realizado} / {tarefa.valorMinimo}
                      </div>
                    </div>
                    <div className="linha" style={{ alignItems: "center" }}>
                      <input
                        type="number"
                        min={0}
                        placeholder="qtd"
                        style={{ width: 90 }}
                        value={valores[tarefa.id] ?? ""}
                        onChange={(e) => setValores((atual) => ({ ...atual, [tarefa.id]: e.target.value }))}
                      />
                      <button onClick={() => registrarCheckin(tarefa)} disabled={enviandoId === tarefa.id}>
                        {enviandoId === tarefa.id ? "..." : "Registrar"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
    </div>
  );
}
