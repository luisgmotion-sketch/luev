import Phaser from "phaser";

export interface FaseMapa {
  numero: number;
  percentualConcluido: number; // 0-100
  concluida: boolean;
}

const COR_FUNDO = 0x0f172a;
const COR_TRILHA = 0x334155;
const COR_FASE_BLOQUEADA = 0x1e293b;
const COR_FASE_ATUAL = 0x38bdf8;
const COR_FASE_CONCLUIDA = 0x22c55e;
const COR_PERSONAGEM = 0xf97316;
const COR_BAU = 0xfacc15;

export class MainScene extends Phaser.Scene {
  private fases: FaseMapa[] = [];

  constructor() {
    super("main");
  }

  init(data: { fases: FaseMapa[] }) {
    this.fases = data.fases;
  }

  create() {
    const largura = this.scale.width;
    const altura = this.scale.height;

    this.cameras.main.setBackgroundColor(COR_FUNDO);

    const margem = 60;
    const espacoUtil = largura - margem * 2;
    const y = altura / 2;

    // trilha
    const trilha = this.add.graphics();
    trilha.lineStyle(6, COR_TRILHA, 1);
    trilha.lineBetween(margem, y, largura - margem, y);

    const total = Math.max(this.fases.length, 1);
    const posicoesX = this.fases.map((_, i) => margem + (espacoUtil * i) / Math.max(total - 1, 1));

    let indiceAtual = this.fases.findIndex((f) => !f.concluida);
    if (indiceAtual === -1) indiceAtual = this.fases.length - 1;

    this.fases.forEach((fase, i) => {
      const x = posicoesX[i];
      const cor = fase.concluida ? COR_FASE_CONCLUIDA : i === indiceAtual ? COR_FASE_ATUAL : COR_FASE_BLOQUEADA;

      const circulo = this.add.circle(x, y, 22, cor);
      circulo.setStrokeStyle(3, 0x0f172a);

      this.add
        .text(x, y, String(fase.numero), { fontSize: "16px", color: "#0f172a", fontStyle: "bold" })
        .setOrigin(0.5);

      this.add
        .text(x, y + 42, `${Math.round(fase.percentualConcluido)}%`, {
          fontSize: "12px",
          color: "#94a3b8",
        })
        .setOrigin(0.5);

      if (fase.concluida) {
        // "bau" simbolico marcando o marco da semana cumprida (escopo secao 5)
        this.add.rectangle(x, y - 46, 16, 12, COR_BAU).setStrokeStyle(2, 0x92400e);
      } else if (i > indiceAtual) {
        // "nevoa" cobrindo trecho ainda nao alcancado
        this.add.circle(x, y, 22, 0x000000, 0.35);
      }
    });

    // personagem: posicionado entre a fase concluida mais recente e a fase atual,
    // de acordo com o percentual de conclusao da fase atual.
    const xAtual = posicoesX[indiceAtual] ?? margem;
    const xAnterior = indiceAtual > 0 ? posicoesX[indiceAtual - 1] : margem;
    const progressoFaseAtual = (this.fases[indiceAtual]?.percentualConcluido ?? 0) / 100;
    const xPersonagem = xAnterior + (xAtual - xAnterior) * progressoFaseAtual;

    const personagem = this.add.triangle(xPersonagem, y - 40, 0, 20, 10, 0, 20, 20, COR_PERSONAGEM);
    personagem.setStrokeStyle(2, 0x7c2d12);

    this.tweens.add({
      targets: personagem,
      y: y - 46,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: "sine.inout",
    });
  }
}
