-- CreateTable
CREATE TABLE "Conta" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "senhaHash" TEXT NOT NULL,
    "modoJogo" TEXT NOT NULL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Sessao" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contaId" TEXT NOT NULL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiraEm" DATETIME NOT NULL,
    CONSTRAINT "Sessao_contaId_fkey" FOREIGN KEY ("contaId") REFERENCES "Conta" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Usuario" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contaId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "idade" INTEGER,
    "papel" TEXT NOT NULL,
    "tempoDisponivelSemanaHoras" REAL NOT NULL,
    "leadsAbordaveisPorDia" INTEGER NOT NULL,
    "tiposConteudoPossiveis" TEXT NOT NULL,
    "rendaMensalMedia" REAL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Usuario_contaId_fkey" FOREIGN KEY ("contaId") REFERENCES "Conta" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DadosNegocio" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contaId" TEXT NOT NULL,
    "nicho" TEXT,
    "ticketMedio" REAL NOT NULL,
    "taxaConversaoLeadVenda" REAL NOT NULL,
    "canalPrincipalAquisicao" TEXT NOT NULL,
    "cicloMedioVendaDias" INTEGER NOT NULL,
    "atualizadoEm" DATETIME NOT NULL,
    CONSTRAINT "DadosNegocio_contaId_fkey" FOREIGN KEY ("contaId") REFERENCES "Conta" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Meta" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contaId" TEXT NOT NULL,
    "valorAlvo" REAL NOT NULL,
    "mesReferencia" TEXT NOT NULL,
    "dataInicio" DATETIME NOT NULL,
    "dataFim" DATETIME NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'em_andamento',
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Meta_contaId_fkey" FOREIGN KEY ("contaId") REFERENCES "Conta" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Trajetoria" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "metaId" TEXT NOT NULL,
    "geradaPor" TEXT NOT NULL,
    "geradaEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resumo" TEXT,
    "alertas" TEXT,
    CONSTRAINT "Trajetoria_metaId_fkey" FOREIGN KEY ("metaId") REFERENCES "Meta" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TrajetoriaSemana" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "trajetoriaId" TEXT NOT NULL,
    "numeroSemana" INTEGER NOT NULL,
    "dataInicio" DATETIME NOT NULL,
    "dataFim" DATETIME NOT NULL,
    "leadsPrevistos" INTEGER NOT NULL,
    "conteudosPrevistos" INTEGER NOT NULL,
    "postsPrevistos" INTEGER NOT NULL,
    "followUpsPrevistos" INTEGER NOT NULL,
    "vendasPrevistas" INTEGER NOT NULL,
    "responsavelUsuarioId" TEXT NOT NULL,
    "justificativaIa" TEXT NOT NULL,
    CONSTRAINT "TrajetoriaSemana_trajetoriaId_fkey" FOREIGN KEY ("trajetoriaId") REFERENCES "Trajetoria" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Tarefa" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "trajetoriaSemanaId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "valorMinimo" REAL NOT NULL,
    "responsavelUsuarioId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pendente',
    CONSTRAINT "Tarefa_trajetoriaSemanaId_fkey" FOREIGN KEY ("trajetoriaSemanaId") REFERENCES "TrajetoriaSemana" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CheckIn" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tarefaId" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "data" DATETIME NOT NULL,
    "valorRealizado" REAL NOT NULL,
    "observacao" TEXT,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CheckIn_tarefaId_fkey" FOREIGN KEY ("tarefaId") REFERENCES "Tarefa" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CheckIn_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Patrimonio" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contaId" TEXT NOT NULL,
    "dataRegistro" DATETIME NOT NULL,
    "ativos" REAL NOT NULL,
    "dividas" REAL NOT NULL,
    CONSTRAINT "Patrimonio_contaId_fkey" FOREIGN KEY ("contaId") REFERENCES "Conta" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Recompensa" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contaId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "condicao" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'bloqueada',
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Recompensa_contaId_fkey" FOREIGN KEY ("contaId") REFERENCES "Conta" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RevisaoSemanal" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "metaId" TEXT NOT NULL,
    "numeroSemana" INTEGER NOT NULL,
    "tarefasConcluidas" TEXT NOT NULL,
    "tarefasNaoConcluidas" TEXT NOT NULL,
    "patrimonioAtual" REAL NOT NULL,
    "percentualChanceMeta" REAL NOT NULL,
    "recomendacaoTexto" TEXT NOT NULL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RevisaoSemanal_metaId_fkey" FOREIGN KEY ("metaId") REFERENCES "Meta" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Conta_email_key" ON "Conta"("email");

-- CreateIndex
CREATE UNIQUE INDEX "DadosNegocio_contaId_key" ON "DadosNegocio"("contaId");

-- CreateIndex
CREATE UNIQUE INDEX "Meta_contaId_mesReferencia_key" ON "Meta"("contaId", "mesReferencia");

-- CreateIndex
CREATE UNIQUE INDEX "Trajetoria_metaId_key" ON "Trajetoria"("metaId");

-- CreateIndex
CREATE UNIQUE INDEX "TrajetoriaSemana_trajetoriaId_numeroSemana_key" ON "TrajetoriaSemana"("trajetoriaId", "numeroSemana");

-- CreateIndex
CREATE UNIQUE INDEX "RevisaoSemanal_metaId_numeroSemana_key" ON "RevisaoSemanal"("metaId", "numeroSemana");
