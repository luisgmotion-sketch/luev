"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client-api";

interface PatrimonioDTO {
  id: string;
  dataRegistro: string;
  ativos: number;
  dividas: number;
  liquido: number;
}

function GraficoLiquido({ historico }: { historico: PatrimonioDTO[] }) {
  if (historico.length < 2) return <p className="texto-fraco">Registre pelo menos 2 pontos para ver o grafico.</p>;

  const largura = 640;
  const altura = 120;
  const valores = historico.map((h) => h.liquido);
  const min = Math.min(...valores, 0);
  const max = Math.max(...valores, 1);
  const escalaX = largura / (historico.length - 1);
  const escalaY = (v: number) => altura - ((v - min) / (max - min || 1)) * altura;

  const pontos = historico.map((h, i) => `${i * escalaX},${escalaY(h.liquido)}`).join(" ");

  return (
    <svg viewBox={`0 0 ${largura} ${altura}`} style={{ width: "100%", height: 140 }}>
      <polyline points={pontos} fill="none" stroke="#22c55e" strokeWidth={2} />
      {historico.map((h, i) => (
        <circle key={h.id} cx={i * escalaX} cy={escalaY(h.liquido)} r={3} fill="#22c55e" />
      ))}
    </svg>
  );
}

export default function PaginaPatrimonio() {
  const [historico, setHistorico] = useState<PatrimonioDTO[]>([]);
  const [ativos, setAtivos] = useState("");
  const [dividas, setDividas] = useState("");
  const [dataRegistro, setDataRegistro] = useState(new Date().toISOString().slice(0, 10));
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function carregar() {
    const resposta = await api.get<{ historico: PatrimonioDTO[]; atual: PatrimonioDTO | null }>("/api/patrimonio");
    setHistorico(resposta.historico);
  }

  useEffect(() => {
    carregar();
  }, []);

  async function registrar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      await api.post("/api/patrimonio", {
        dataRegistro,
        ativos: Number(ativos),
        dividas: Number(dividas),
      });
      setAtivos("");
      setDividas("");
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : "erro ao registrar patrimonio");
    } finally {
      setEnviando(false);
    }
  }

  const atual = historico.at(-1);

  return (
    <div className="container">
      <div className="card">
        <h2>Patrimonio</h2>
        {atual && (
          <p className="texto-fraco">
            Ativos: R$ {atual.ativos.toLocaleString("pt-BR")} · Dividas: R$ {atual.dividas.toLocaleString("pt-BR")}{" "}
            · Liquido: <strong>R$ {atual.liquido.toLocaleString("pt-BR")}</strong>
          </p>
        )}
        <GraficoLiquido historico={historico} />
      </div>

      <div className="card">
        <h2>Novo registro</h2>
        <form onSubmit={registrar}>
          <div className="grade" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
            <div className="campo">
              <label>Data</label>
              <input type="date" value={dataRegistro} onChange={(e) => setDataRegistro(e.target.value)} required />
            </div>
            <div className="campo">
              <label>Ativos (R$)</label>
              <input type="number" min={0} value={ativos} onChange={(e) => setAtivos(e.target.value)} required />
            </div>
            <div className="campo">
              <label>Dividas (R$)</label>
              <input type="number" min={0} value={dividas} onChange={(e) => setDividas(e.target.value)} required />
            </div>
          </div>
          <button type="submit" disabled={enviando}>
            {enviando ? "Salvando..." : "Registrar"}
          </button>
          {erro && <p className="erro">{erro}</p>}
        </form>
      </div>

      <div className="card">
        <h2>Historico</h2>
        <div className="grade">
          {historico
            .slice()
            .reverse()
            .map((h) => (
              <div key={h.id} className="linha" style={{ justifyContent: "space-between" }}>
                <span>{h.dataRegistro.slice(0, 10)}</span>
                <span>Liquido: R$ {h.liquido.toLocaleString("pt-BR")}</span>
              </div>
            ))}
          {historico.length === 0 && <p className="texto-fraco">Nenhum registro ainda.</p>}
        </div>
      </div>
    </div>
  );
}
