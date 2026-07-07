"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client-api";

interface MetaDTO {
  id: string;
  valorAlvo: number;
  mesReferencia: string;
  status: string;
}

interface TrajetoriaSemanaDTO {
  id: string;
  numeroSemana: number;
  dataInicio: string;
  dataFim: string;
  leadsPrevistos: number;
  conteudosPrevistos: number;
  postsPrevistos: number;
  followUpsPrevistos: number;
  vendasPrevistas: number;
  responsavelUsuarioId: string;
  justificativaIa: string;
}

interface TrajetoriaDTO {
  id: string;
  resumo: string | null;
  alertas: string | null;
  semanas: TrajetoriaSemanaDTO[];
}

function mesReferenciaAtual(): string {
  const agora = new Date();
  return `${agora.getUTCFullYear()}-${String(agora.getUTCMonth() + 1).padStart(2, "0")}`;
}

export default function PaginaMeta() {
  const [valorAlvo, setValorAlvo] = useState("4000");
  const [mesReferencia, setMesReferencia] = useState(mesReferenciaAtual());
  const [meta, setMeta] = useState<MetaDTO | null>(null);
  const [trajetoria, setTrajetoria] = useState<TrajetoriaDTO | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [gerando, setGerando] = useState(false);

  async function carregar(mes: string) {
    try {
      const resposta = await api.get<{ meta: (MetaDTO & { trajetoria: TrajetoriaDTO | null }) | null }>(
        `/api/meta?mesReferencia=${mes}`
      );
      if (resposta.meta) {
        setMeta(resposta.meta);
        setValorAlvo(String(resposta.meta.valorAlvo));
        setTrajetoria(resposta.meta.trajetoria);
      }
    } catch (err) {
      setErro(err instanceof Error ? err.message : "erro ao carregar meta");
    }
  }

  useEffect(() => {
    carregar(mesReferencia);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function salvarMeta(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setSalvando(true);
    try {
      const resposta = await api.post<{ meta: MetaDTO }>("/api/meta", {
        valorAlvo: Number(valorAlvo),
        mesReferencia,
      });
      setMeta(resposta.meta);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "erro ao salvar meta");
    } finally {
      setSalvando(false);
    }
  }

  async function gerarTrajetoria() {
    setErro(null);
    setGerando(true);
    try {
      const resposta = await api.post<{ trajetoria: TrajetoriaDTO }>("/api/trajetoria/gerar");
      setTrajetoria(resposta.trajetoria);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "erro ao gerar trajetoria");
    } finally {
      setGerando(false);
    }
  }

  const alertas: string[] = trajetoria?.alertas ? JSON.parse(trajetoria.alertas) : [];

  return (
    <div className="container">
      <div className="card">
        <h2>Meta mensal</h2>
        <form onSubmit={salvarMeta} className="linha" style={{ alignItems: "flex-end" }}>
          <div className="campo" style={{ flex: 1 }}>
            <label>Valor alvo (R$)</label>
            <input type="number" min={1} value={valorAlvo} onChange={(e) => setValorAlvo(e.target.value)} />
          </div>
          <div className="campo" style={{ flex: 1 }}>
            <label>Mes de referencia (YYYY-MM)</label>
            <input
              value={mesReferencia}
              onChange={(e) => setMesReferencia(e.target.value)}
              onBlur={() => carregar(mesReferencia)}
            />
          </div>
          <button type="submit" disabled={salvando}>
            {salvando ? "Salvando..." : "Salvar meta"}
          </button>
        </form>
        {meta && (
          <p className="texto-fraco" style={{ marginTop: 8 }}>
            Meta ativa: R$ {meta.valorAlvo.toLocaleString("pt-BR")} em {meta.mesReferencia} — status {meta.status}
          </p>
        )}
        {erro && <p className="erro">{erro}</p>}
      </div>

      <div className="card">
        <h2>Trajetoria gerada pela IA</h2>
        <p className="texto-fraco">
          Chamada unica no inicio do mes: a IA distribui leads, conteudos, posts, follow-ups e vendas por
          semana, sem dividir a meta de forma linear.
        </p>
        <button onClick={gerarTrajetoria} disabled={gerando || !meta}>
          {gerando ? "Gerando..." : trajetoria ? "Trajetoria ja gerada (ver abaixo)" : "Gerar trajetoria com IA"}
        </button>

        {trajetoria && (
          <div style={{ marginTop: 16 }}>
            {trajetoria.resumo && <p>{trajetoria.resumo}</p>}
            {alertas.length > 0 && (
              <ul>
                {alertas.map((a, i) => (
                  <li key={i} className="erro">
                    {a}
                  </li>
                ))}
              </ul>
            )}
            <div className="grade">
              {trajetoria.semanas.map((semana) => (
                <div key={semana.id} className="card" style={{ marginBottom: 0 }}>
                  <strong>
                    Semana {semana.numeroSemana} ({semana.dataInicio.slice(0, 10)} a{" "}
                    {semana.dataFim.slice(0, 10)})
                  </strong>
                  <p className="texto-fraco">{semana.justificativaIa}</p>
                  <div className="linha">
                    <span>Leads: {semana.leadsPrevistos}</span>
                    <span>Conteudos: {semana.conteudosPrevistos}</span>
                    <span>Posts: {semana.postsPrevistos}</span>
                    <span>Follow-ups: {semana.followUpsPrevistos}</span>
                    <span>Vendas: {semana.vendasPrevistas}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
