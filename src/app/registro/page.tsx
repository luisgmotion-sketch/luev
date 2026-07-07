"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/client-api";
import { useContaAtual } from "@/components/layout/ContaProvider";

export default function PaginaRegistro() {
  const router = useRouter();
  const { recarregar } = useContaAtual();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [modoJogo, setModoJogo] = useState<"solo" | "casal" | "socios">("solo");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      await api.post("/api/auth/registrar", { email, senha, modoJogo });
      await recarregar();
      router.push("/onboarding");
    } catch (err) {
      setErro(err instanceof Error ? err.message : "erro ao registrar");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Criar conta</h2>
        <p className="texto-fraco">
          No modo casal ou socios, este login representa o grupo inteiro — voce cadastra os dados das
          duas pessoas no onboarding a seguir.
        </p>
        <form onSubmit={enviar}>
          <div className="campo">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="campo">
            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              type="password"
              minLength={6}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
            />
          </div>
          <div className="campo">
            <label htmlFor="modoJogo">Modo de jogo</label>
            <select id="modoJogo" value={modoJogo} onChange={(e) => setModoJogo(e.target.value as typeof modoJogo)}>
              <option value="solo">Solo</option>
              <option value="casal">Casal</option>
              <option value="socios">Socios</option>
            </select>
          </div>
          <button type="submit" disabled={enviando}>
            {enviando ? "Criando..." : "Criar conta"}
          </button>
          {erro && <p className="erro">{erro}</p>}
        </form>
        <p className="texto-fraco" style={{ marginTop: 16 }}>
          Ja tem conta? <Link href="/login">Entrar</Link>
        </p>
      </div>
    </div>
  );
}
