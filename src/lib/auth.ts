import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

const COOKIE_NAME = "sessao_id";
const SESSAO_DURACAO_MS = 30 * 24 * 60 * 60 * 1000; // 30 dias

export async function hashSenha(senha: string): Promise<string> {
  return bcrypt.hash(senha, 10);
}

export async function verificarSenha(senha: string, hash: string): Promise<boolean> {
  return bcrypt.compare(senha, hash);
}

export async function criarSessao(contaId: string): Promise<void> {
  const sessao = await db.sessao.create({
    data: {
      contaId,
      expiraEm: new Date(Date.now() + SESSAO_DURACAO_MS),
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, sessao.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: sessao.expiraEm,
  });
}

export async function obterContaAtual() {
  const cookieStore = await cookies();
  const sessaoId = cookieStore.get(COOKIE_NAME)?.value;
  if (!sessaoId) return null;

  const sessao = await db.sessao.findUnique({
    where: { id: sessaoId },
    include: { conta: { include: { usuarios: true, dadosNegocio: true } } },
  });

  if (!sessao || sessao.expiraEm < new Date()) {
    return null;
  }

  return sessao.conta;
}

export async function encerrarSessao(): Promise<void> {
  const cookieStore = await cookies();
  const sessaoId = cookieStore.get(COOKIE_NAME)?.value;
  if (sessaoId) {
    await db.sessao.deleteMany({ where: { id: sessaoId } });
  }
  cookieStore.delete(COOKIE_NAME);
}
