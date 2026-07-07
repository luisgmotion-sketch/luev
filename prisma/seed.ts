import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

// Espelha exemplo_dados_completo de jogo-metas-patrimonio-schema.json.
async function main() {
  const senhaHash = await bcrypt.hash("senha123", 10);

  const conta = await db.conta.create({
    data: {
      email: "casal.exemplo@teste.com",
      senhaHash,
      modoJogo: "casal",
      usuarios: {
        create: [
          {
            nome: "Usuario 1",
            papel: "comercial",
            tempoDisponivelSemanaHoras: 15,
            leadsAbordaveisPorDia: 4,
            tiposConteudoPossiveis: JSON.stringify(["reels", "stories"]),
          },
          {
            nome: "Usuario 2",
            papel: "conteudo",
            tempoDisponivelSemanaHoras: 10,
            leadsAbordaveisPorDia: 1,
            tiposConteudoPossiveis: JSON.stringify(["carrossel", "texto"]),
          },
        ],
      },
      dadosNegocio: {
        create: {
          ticketMedio: 500,
          taxaConversaoLeadVenda: 0.2,
          canalPrincipalAquisicao: "prospeccao_ativa",
          cicloMedioVendaDias: 12,
        },
      },
      metas: {
        create: {
          valorAlvo: 4000,
          mesReferencia: "2026-07",
          dataInicio: new Date("2026-07-01"),
          dataFim: new Date("2026-07-31"),
          status: "em_andamento",
        },
      },
      patrimonios: {
        create: {
          dataRegistro: new Date("2026-07-01"),
          ativos: 12000,
          dividas: 2000,
        },
      },
    },
  });

  console.log(`Conta de exemplo criada: ${conta.email} (id: ${conta.id})`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
