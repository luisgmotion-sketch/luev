"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client-api";
import { useContaAtual } from "@/components/layout/ContaProvider";

const PAPEIS = ["comercial", "conteudo", "operacao", "misto"] as const;
const TIPOS_CONTEUDO = ["reels", "stories", "carrossel", "texto"] as const;
const CANAIS = ["instagram", "indicacao", "prospeccao_ativa", "trafego_pago", "outro"] as const;

interface FormUsuario {
  nome: string;
  idade: string;
  papel: (typeof PAPEIS)[number];
  tempoDisponivelSemanaHoras: string;
  leadsAbordaveisPorDia: string;
  tiposConteudoPossiveis: string[];
  rendaMensalMedia: string;
}

function usuarioVazio(): FormUsuario {
  return {
    nome: "",
    idade: "",
    papel: "misto",
    tempoDisponivelSemanaHoras: "10",
    leadsAbordaveisPorDia: "3",
    tiposConteudoPossiveis: [],
    rendaMensalMedia: "",
  };
}

export default function PaginaOnboarding() {
  const { conta, carregando } = useContaAtual();
  const router = useRouter();

  const [usuarios, setUsuarios] = useState<FormUsuario[]>([usuarioVazio()]);
  const [nicho, setNicho] = useState("");
  const [ticketMedio, setTicketMedio] = useState("500");
  const [taxaConversaoPercentual, setTaxaConversaoPercentual] = useState("15");
  const [canalPrincipalAquisicao, setCanalPrincipalAquisicao] = useState<(typeof CANAIS)[number]>(
    "prospeccao_ativa"
  );
  const [cicloMedioVendaDias, setCicloMedioVendaDias] = useState("12");

  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState(false);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (carregando) return;
    if (!conta) {
      router.replace("/login");
      return;
    }
    const quantidade = conta.modoJogo === "solo" ? 1 : 2;
    if (conta.usuarios.length > 0) {
      setUsuarios(
        conta.usuarios.map((u) => ({
          nome: u.nome,
          idade: u.idade?.toString() ?? "",
          papel: u.papel as FormUsuario["papel"],
          tempoDisponivelSemanaHoras: String(u.tempoDisponivelSemanaHoras),
          leadsAbordaveisPorDia: String(u.leadsAbordaveisPorDia),
          tiposConteudoPossiveis: JSON.parse(u.tiposConteudoPossiveis || "[]"),
          rendaMensalMedia: u.rendaMensalMedia?.toString() ?? "",
        }))
      );
    } else {
      setUsuarios(Array.from({ length: quantidade }, usuarioVazio));
    }
    if (conta.dadosNegocio) {
      setNicho(conta.dadosNegocio.nicho ?? "");
      setTicketMedio(String(conta.dadosNegocio.ticketMedio));
      setTaxaConversaoPercentual(String(conta.dadosNegocio.taxaConversaoLeadVenda * 100));
      setCanalPrincipalAquisicao(conta.dadosNegocio.canalPrincipalAquisicao as (typeof CANAIS)[number]);
      setCicloMedioVendaDias(String(conta.dadosNegocio.cicloMedioVendaDias));
    }
  }, [carregando, conta, router]);

  function atualizarUsuario(indice: number, campo: keyof FormUsuario, valor: string | string[]) {
    setUsuarios((atual) =>
      atual.map((u, i) => (i === indice ? { ...u, [campo]: valor } : u))
    );
  }

  function alternarTipoConteudo(indice: number, tipo: string) {
    setUsuarios((atual) =>
      atual.map((u, i) => {
        if (i !== indice) return u;
        const jaTem = u.tiposConteudoPossiveis.includes(tipo);
        return {
          ...u,
          tiposConteudoPossiveis: jaTem
            ? u.tiposConteudoPossiveis.filter((t) => t !== tipo)
            : [...u.tiposConteudoPossiveis, tipo],
        };
      })
    );
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setSucesso(false);
    setEnviando(true);
    try {
      await api.post("/api/onboarding", {
        usuarios: usuarios.map((u) => ({
          nome: u.nome,
          idade: u.idade ? Number(u.idade) : undefined,
          papel: u.papel,
          tempoDisponivelSemanaHoras: Number(u.tempoDisponivelSemanaHoras),
          leadsAbordaveisPorDia: Number(u.leadsAbordaveisPorDia),
          tiposConteudoPossiveis: u.tiposConteudoPossiveis,
          rendaMensalMedia: u.rendaMensalMedia ? Number(u.rendaMensalMedia) : undefined,
        })),
      });

      await api.post("/api/negocio", {
        nicho: nicho || undefined,
        ticketMedio: Number(ticketMedio),
        taxaConversaoLeadVenda: Number(taxaConversaoPercentual) / 100,
        canalPrincipalAquisicao,
        cicloMedioVendaDias: Number(cicloMedioVendaDias),
      });

      setSucesso(true);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "erro ao salvar onboarding");
    } finally {
      setEnviando(false);
    }
  }

  if (carregando || !conta) return <div className="container">Carregando...</div>;

  return (
    <div className="container">
      <div className="card">
        <h2>Onboarding</h2>
        <p className="texto-fraco">
          Modo de jogo: <strong>{conta.modoJogo}</strong>. Esses dados alimentam o motor de IA que monta a
          trajetoria semanal ate a meta.
        </p>
      </div>

      <form onSubmit={enviar}>
        {usuarios.map((usuario, indice) => (
          <div className="card" key={indice}>
            <h2>{usuarios.length > 1 ? `Pessoa ${indice + 1}` : "Seus dados"}</h2>
            <div className="grade" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <div className="campo">
                <label>Nome</label>
                <input
                  value={usuario.nome}
                  onChange={(e) => atualizarUsuario(indice, "nome", e.target.value)}
                  required
                />
              </div>
              <div className="campo">
                <label>Idade</label>
                <input
                  type="number"
                  min={0}
                  value={usuario.idade}
                  onChange={(e) => atualizarUsuario(indice, "idade", e.target.value)}
                />
              </div>
              <div className="campo">
                <label>Papel</label>
                <select value={usuario.papel} onChange={(e) => atualizarUsuario(indice, "papel", e.target.value)}>
                  {PAPEIS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div className="campo">
                <label>Renda mensal media (R$)</label>
                <input
                  type="number"
                  min={0}
                  value={usuario.rendaMensalMedia}
                  onChange={(e) => atualizarUsuario(indice, "rendaMensalMedia", e.target.value)}
                />
              </div>
              <div className="campo">
                <label>Horas disponiveis por semana</label>
                <input
                  type="number"
                  min={0}
                  value={usuario.tempoDisponivelSemanaHoras}
                  onChange={(e) => atualizarUsuario(indice, "tempoDisponivelSemanaHoras", e.target.value)}
                  required
                />
              </div>
              <div className="campo">
                <label>Leads abordaveis por dia</label>
                <input
                  type="number"
                  min={0}
                  value={usuario.leadsAbordaveisPorDia}
                  onChange={(e) => atualizarUsuario(indice, "leadsAbordaveisPorDia", e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="campo">
              <label>Tipos de conteudo que consegue produzir</label>
              <div className="linha">
                {TIPOS_CONTEUDO.map((tipo) => (
                  <label key={tipo} style={{ display: "flex", alignItems: "center", gap: 6, width: "auto" }}>
                    <input
                      type="checkbox"
                      style={{ width: "auto" }}
                      checked={usuario.tiposConteudoPossiveis.includes(tipo)}
                      onChange={() => alternarTipoConteudo(indice, tipo)}
                    />
                    {tipo}
                  </label>
                ))}
              </div>
            </div>
          </div>
        ))}

        <div className="card">
          <h2>Dados do negocio</h2>
          <div className="grade" style={{ gridTemplateColumns: "1fr 1fr" }}>
            <div className="campo">
              <label>Nicho</label>
              <input value={nicho} onChange={(e) => setNicho(e.target.value)} />
            </div>
            <div className="campo">
              <label>Ticket medio (R$)</label>
              <input
                type="number"
                min={0}
                value={ticketMedio}
                onChange={(e) => setTicketMedio(e.target.value)}
                required
              />
            </div>
            <div className="campo">
              <label>Taxa de conversao lead → venda (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={taxaConversaoPercentual}
                onChange={(e) => setTaxaConversaoPercentual(e.target.value)}
                required
              />
            </div>
            <div className="campo">
              <label>Ciclo medio de venda (dias)</label>
              <input
                type="number"
                min={1}
                value={cicloMedioVendaDias}
                onChange={(e) => setCicloMedioVendaDias(e.target.value)}
                required
              />
            </div>
            <div className="campo">
              <label>Canal principal de aquisicao</label>
              <select
                value={canalPrincipalAquisicao}
                onChange={(e) => setCanalPrincipalAquisicao(e.target.value as (typeof CANAIS)[number])}
              >
                {CANAIS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <button type="submit" disabled={enviando}>
          {enviando ? "Salvando..." : "Salvar onboarding"}
        </button>
        {erro && <p className="erro">{erro}</p>}
        {sucesso && <p style={{ color: "var(--cor-primaria)", marginTop: 8 }}>Onboarding salvo com sucesso.</p>}
      </form>
    </div>
  );
}
