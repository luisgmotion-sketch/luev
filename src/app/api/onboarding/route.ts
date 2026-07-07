import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { onboardingSchema } from "@/lib/validation/schemas";
import { erroValidacao, erroNaoAutenticado, exigirContaAutenticada } from "@/lib/api-helpers";

// Onboarding roda uma vez e e editavel depois (escopo secao 3): este POST
// substitui os Usuario da conta atual, cobrindo tanto a criacao inicial quanto edicoes.
export async function POST(request: NextRequest) {
  const conta = await exigirContaAutenticada();
  if (!conta) return erroNaoAutenticado();

  const body = await request.json();
  const dados = onboardingSchema.safeParse(body);
  if (!dados.success) return erroValidacao(dados.error);

  const quantidadeEsperada = conta.modoJogo === "solo" ? 1 : 2;
  if (dados.data.usuarios.length !== quantidadeEsperada) {
    return NextResponse.json(
      {
        erro: `modo de jogo '${conta.modoJogo}' exige exatamente ${quantidadeEsperada} usuario(s)`,
      },
      { status: 400 }
    );
  }

  const usuarios = await db.$transaction(async (tx) => {
    await tx.usuario.deleteMany({ where: { contaId: conta.id } });
    await tx.usuario.createMany({
      data: dados.data.usuarios.map((u) => ({
        contaId: conta.id,
        nome: u.nome,
        idade: u.idade,
        papel: u.papel,
        tempoDisponivelSemanaHoras: u.tempoDisponivelSemanaHoras,
        leadsAbordaveisPorDia: u.leadsAbordaveisPorDia,
        tiposConteudoPossiveis: JSON.stringify(u.tiposConteudoPossiveis),
        rendaMensalMedia: u.rendaMensalMedia,
      })),
    });
    return tx.usuario.findMany({ where: { contaId: conta.id } });
  });

  return NextResponse.json({ usuarios }, { status: 201 });
}

export async function GET() {
  const conta = await exigirContaAutenticada();
  if (!conta) return erroNaoAutenticado();

  const usuarios = await db.usuario.findMany({ where: { contaId: conta.id } });
  return NextResponse.json({ usuarios });
}
