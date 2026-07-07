"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/client-api";

export interface UsuarioConta {
  id: string;
  nome: string;
  papel: string;
  idade: number | null;
  tempoDisponivelSemanaHoras: number;
  leadsAbordaveisPorDia: number;
  tiposConteudoPossiveis: string;
  rendaMensalMedia: number | null;
}

export interface DadosNegocioConta {
  id: string;
  ticketMedio: number;
  taxaConversaoLeadVenda: number;
  canalPrincipalAquisicao: string;
  cicloMedioVendaDias: number;
  nicho: string | null;
}

export interface ContaAtual {
  id: string;
  email: string;
  modoJogo: "solo" | "casal" | "socios";
  usuarios: UsuarioConta[];
  dadosNegocio: DadosNegocioConta | null;
}

interface ContaContexto {
  conta: ContaAtual | null;
  carregando: boolean;
  recarregar: () => Promise<void>;
}

const Contexto = createContext<ContaContexto>({
  conta: null,
  carregando: true,
  recarregar: async () => {},
});

export function ContaProvider({ children }: { children: React.ReactNode }) {
  const [conta, setConta] = useState<ContaAtual | null>(null);
  const [carregando, setCarregando] = useState(true);

  const recarregar = useCallback(async () => {
    setCarregando(true);
    try {
      const resposta = await api.get<{ conta: ContaAtual | null }>("/api/auth/me");
      setConta(resposta.conta);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    recarregar();
  }, [recarregar]);

  return (
    <Contexto.Provider value={{ conta, carregando, recarregar }}>{children}</Contexto.Provider>
  );
}

export function useContaAtual() {
  return useContext(Contexto);
}
