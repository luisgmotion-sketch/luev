import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { erroValidacao, erroNaoAutenticado, erroNaoEncontrado, exigirContaAutenticada } from "@/lib/api-helpers";

const atualizarStatusSchema = z.object({
  status: z.enum(["bloqueada", "disponivel", "resgatada"]),
});

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const conta = await exigirContaAutenticada();
  if (!conta) return erroNaoAutenticado();

  const { id } = await params;
  const body = await request.json();
  const dados = atualizarStatusSchema.safeParse(body);
  if (!dados.success) return erroValidacao(dados.error);

  const existente = await db.recompensa.findFirst({ where: { id, contaId: conta.id } });
  if (!existente) return erroNaoEncontrado("recompensa nao encontrada");

  // resgatar so e permitido a partir de "disponivel", garantindo que a condicao
  // ja tenha sido cumprida (desbloqueada automaticamente pela revisao semanal).
  if (dados.data.status === "resgatada" && existente.status !== "disponivel") {
    return NextResponse.json(
      { erro: "recompensa precisa estar disponivel antes de ser resgatada" },
      { status: 409 }
    );
  }

  const recompensa = await db.recompensa.update({
    where: { id },
    data: { status: dados.data.status },
  });

  return NextResponse.json({ recompensa });
}
