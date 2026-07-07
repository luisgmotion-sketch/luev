// Wrapper fino sobre fetch para as rotas em src/app/api/*. Sempre inclui cookies
// (credentials: "include") para a sessao de autenticacao basica/local.

async function requisicao<T>(url: string, options?: RequestInit): Promise<T> {
  const resposta = await fetch(url, {
    ...options,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options?.headers },
  });

  const corpo = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    throw new Error(corpo?.erro ?? `erro ${resposta.status} ao chamar ${url}`);
  }
  return corpo as T;
}

export const api = {
  get: <T>(url: string) => requisicao<T>(url),
  post: <T>(url: string, body?: unknown) =>
    requisicao<T>(url, { method: "POST", body: body !== undefined ? JSON.stringify(body) : undefined }),
  patch: <T>(url: string, body?: unknown) =>
    requisicao<T>(url, { method: "PATCH", body: body !== undefined ? JSON.stringify(body) : undefined }),
};
