"use client";

import { useEffect, useRef } from "react";
import type { FaseMapa } from "@/components/mapa/phaser/MainScene";

interface GameCanvasProps {
  fases: FaseMapa[];
}

export default function GameCanvas({ fases }: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<import("phaser").Game | null>(null);

  useEffect(() => {
    let ativo = true;

    async function iniciar() {
      const [{ default: Phaser }, { MainScene }] = await Promise.all([
        import("phaser"),
        import("@/components/mapa/phaser/MainScene"),
      ]);

      if (!ativo || !containerRef.current) return;

      gameRef.current = new Phaser.Game({
        type: Phaser.AUTO,
        parent: containerRef.current,
        width: containerRef.current.clientWidth || 640,
        height: 260,
        scene: [MainScene],
        transparent: true,
      });

      gameRef.current.scene.start("main", { fases });
    }

    iniciar();

    return () => {
      ativo = false;
      gameRef.current?.destroy(true);
      gameRef.current = null;
    };
  }, [fases]);

  return <div ref={containerRef} style={{ width: "100%", minHeight: 260 }} />;
}
