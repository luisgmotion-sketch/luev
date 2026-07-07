"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useContaAtual } from "@/components/layout/ContaProvider";

export default function PaginaInicial() {
  const { conta, carregando } = useContaAtual();
  const router = useRouter();

  useEffect(() => {
    if (carregando) return;
    router.replace(conta ? "/mapa" : "/login");
  }, [carregando, conta, router]);

  return (
    <div className="container">
      <p className="texto-fraco">Carregando...</p>
    </div>
  );
}
