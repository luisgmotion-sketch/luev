"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client-api";

interface RecompensaDTO {
  id: string;
  tipo: "jogo" | "real";
  condicao: string;
  descricao: string;
  status: "bloqueada" | "disponivel" | "resgatada";
}

const ROTULOS_STATUS: Record<RecompensaDTO["status"], string> = {
  bloqueada: "bloqueada",
  disponivel: "disponivel",
  resgatada: "resgatada",
};

export default function PaginaRecompensas() {
  const [recompensas, setRecompensas] = useState<RecompensaDTO[]>([]);
  const [tipo, setTipo] = useState<"jogo" | "real">("real");
  const [condicao, setCondicao] = useState("bater meta semanal");
  const [descricao, setDescricao] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function carregar() {
    const resposta = await api.get<{ recompensas: RecompensaDTO[] }>("/api/recompensas");
    setRecompensas(resposta.recompensas);
  }

  useEffect(() => {
    carregar();
  }, []);

  async function criar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      await api.post("/api/recompensas", { tipo, condicao, descricao });
      setDescricao("");
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : "erro ao criar recompensa");
    } finally {
      setEnviando(false);
    }
  }

  async function resgatar(id: string) {
    setErro(null);
    try {
      await api.patch(`/api/recompensas/${id}`, { status: "resgatada" });
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : "erro ao resgatar recompensa");
    }
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Recompensas</h2>
        <p className="texto-fraco">
          Recompensas de jogo (desbloqueio de fase no mapa) sao automaticas ao fechar a semana. Aqui voce
          cadastra as recompensas reais vinculadas a bater a meta semanal ou mensal.
        </p>
        <form onSubmit={criar}>
          <div className="grade" style={{ gridTemplateColumns: "1fr 1fr" }}>
            <div className="campo">
              <label>Tipo</label>
              <select value={tipo} onChange={(e) => setTipo(e.target.value as "jogo" | "real")}>
                <option value="real">real</option>
                <option value="jogo">jogo</option>
              </select>
            </div>
            <div className="campo">
              <label>Condicao</label>
              <select value={condicao} onChange={(e) => setCondicao(e.target.value)}>
                <option value="bater meta semanal">bater meta semanal</option>
                <option value="bater meta mensal">bater meta mensal</option>
              </select>
            </div>
          </div>
          <div className="campo">
            <label>Descricao (ex: jantar fora, dia de folga)</label>
            <input value={descricao} onChange={(e) => setDescricao(e.target.value)} required />
          </div>
          <button type="submit" disabled={enviando}>
            {enviando ? "Salvando..." : "Cadastrar recompensa"}
          </button>
          {erro && <p className="erro">{erro}</p>}
        </form>
      </div>

      <div className="card">
        <h2>Suas recompensas</h2>
        <div className="grade">
          {recompensas.map((r) => (
            <div key={r.id} className="linha" style={{ justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <strong>{r.descricao}</strong>
                <div className="texto-fraco">
                  {r.tipo} · {r.condicao}
                </div>
              </div>
              <div className="linha" style={{ alignItems: "center" }}>
                <span className={`badge ${r.status === "disponivel" ? "concluida" : r.status === "resgatada" ? "entre_70_100" : "pendente"}`}>
                  {ROTULOS_STATUS[r.status]}
                </span>
                {r.status === "disponivel" && <button onClick={() => resgatar(r.id)}>Resgatar</button>}
              </div>
            </div>
          ))}
          {recompensas.length === 0 && <p className="texto-fraco">Nenhuma recompensa cadastrada ainda.</p>}
        </div>
      </div>
    </div>
  );
}
