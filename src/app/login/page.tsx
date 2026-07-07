"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/client-api";
import { useContaAtual } from "@/components/layout/ContaProvider";

export default function PaginaLogin() {
  const router = useRouter();
  const { recarregar } = useContaAtual();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      await api.post("/api/auth/login", { email, senha });
      await recarregar();
      router.push("/mapa");
    } catch (err) {
      setErro(err instanceof Error ? err.message : "erro ao entrar");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Entrar</h2>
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
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
            />
          </div>
          <button type="submit" disabled={enviando}>
            {enviando ? "Entrando..." : "Entrar"}
          </button>
          {erro && <p className="erro">{erro}</p>}
        </form>
        <p className="texto-fraco" style={{ marginTop: 16 }}>
          Ainda nao tem conta? <Link href="/registro">Criar conta</Link>
        </p>
      </div>
    </div>
  );
}
