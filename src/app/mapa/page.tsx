"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { api } from "@/lib/client-api";
import type { FaseMapa } from "@/components/mapa/phaser/MainScene";

const GameCanvas = dynamic(() => import("@/components/mapa/GameCanvas"), { ssr: false });

interface TarefaDTO {
  id: string;
  status: "pendente" | "parcial" | "concluida";
}

interface SemanaDTO {
  id: string;
  numeroSemana: number;
  tarefas: TarefaDTO[];
}

interface TrajetoriaDTO {
  id: string;
  semanas: SemanaDTO[];
}

export default function PaginaMapa() {
  const [trajetoria, setTrajetoria] = useState<TrajetoriaDTO | null | undefined>(undefined);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<{ meta: unknown; trajetoria: TrajetoriaDTO | null }>("/api/trajetoria")
      .then((resposta) => setTrajetoria(resposta.trajetoria))
      .catch((err) => {
        setTrajetoria(null);
        setErro(err instanceof Error ? err.message : "erro ao carregar trajetoria");
      });
  }, []);

  const fases: FaseMapa[] = (trajetoria?.semanas ?? [])
    .slice()
    .sort((a, b) => a.numeroSemana - b.numeroSemana)
    .map((semana) => {
      const total = semana.tarefas.length;
      const concluidas = semana.tarefas.filter((t) => t.status === "concluida").length;
      const percentual = total > 0 ? (concluidas / total) * 100 : 0;
      return { numero: semana.numeroSemana, percentualConcluido: percentual, concluida: total > 0 && concluidas === total };
    });

  return (
    <div className="container">
      <div className="card">
        <h2>Mapa da jornada</h2>
        <p className="texto-fraco">
          Cada fase representa uma semana da trajetoria. O personagem avanca conforme voce completa as
          tarefas de check-in — nao ha rastreamento de localizacao real nesta versao (isso e V2).
        </p>

        {trajetoria === undefined && <p className="texto-fraco">Carregando...</p>}
        {trajetoria === null && !erro && (
          <p className="texto-fraco">
            Nenhuma trajetoria gerada ainda.{" "}
            <Link href="/meta">Configure a meta e gere a trajetoria com IA</Link>.
          </p>
        )}
        {erro && <p className="erro">{erro}</p>}

        {fases.length > 0 && <GameCanvas fases={fases} />}
      </div>
    </div>
  );
}
