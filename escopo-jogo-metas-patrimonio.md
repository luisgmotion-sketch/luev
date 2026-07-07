# Escopo — Jogo de Metas e Patrimônio

## 1. Conceito

Jogo 2D de progressão onde o "mapa" é o ciclo de metas financeiras do mês. Cada jogador (ou casal/sócios) controla um personagem que avança de fase conforme cumpre tarefas reais de negócio: prospecção, conteúdo, postagem, vendas. O jogo não é decorativo — ele é a interface visual de um sistema de acompanhamento de metas e patrimônio.

Meta de exemplo usada neste escopo: **R$ 4.000 no mês**. A lógica é genérica e recalcula para qualquer valor.

---

## 2. Modos de jogo

| Modo | Jogadores | Meta | Personagem |
|---|---|---|---|
| **Solo** | 1 | Individual | 1 personagem |
| **Casal** | 2 (vínculo pessoal) | Compartilhada + individuais | 2 personagens, andam juntos no mapa |
| **Sócios** | 2 (vínculo de negócio) | Faturamento compartilhado, papéis distintos (ex: comercial x conteúdo) | 2 personagens com "classes" diferentes |

No cadastro, o jogo pergunta o modo e ajusta as telas seguintes (ex: sócios tem campo de "papel na empresa", casal tem campo de "recompensa do casal").

---

## 3. Onboarding — coleta de dados

**Por jogador:**
- Nome, idade, papel (comercial / conteúdo / operação / misto)
- Renda atual (fixa, variável, mista)
- Tempo disponível por semana para tarefas de negócio
- Quantidade de leads que consegue abordar por dia realisticamente
- Tipo de conteúdo que consegue produzir (reels, stories, carrossel, texto)

**Financeiro (individual e, se casal/sócios, também consolidado):**
- Patrimônio atual: ativos (dinheiro em conta, investimentos, bens), dívidas, reserva de emergência
- Renda mensal dos últimos 3 meses (se tiver, para calibrar a fórmula de previsão)

**Do negócio (se aplicável):**
- Ticket médio
- Taxa de conversão de lead em venda (se não souber, o jogo assume um valor padrão editável, ex: 15%)
- Canal principal de aquisição (Instagram, indicação, prospecção ativa, etc)

Esse cadastro roda uma vez e é editável depois. É a base de todo o cálculo do jogo.

---

## 4. Estrutura da meta (mensal → semanal → diária)

A meta em R$ é **sempre definida pelo usuário** — o valor não é fixo no sistema. Para este teste, o padrão pré-carregado é **R$ 4.000 no mês vigente**, mas o campo é editável a qualquer momento (o usuário pode trocar pra qualquer valor, em qualquer mês).

A partir do valor definido, uma **IA monta a trajetória completa** até a meta (ver seção 4.1) em vez de uma fórmula fixa de "meta ÷ 4 semanas". Isso permite que o ritmo não seja linear — por exemplo, a IA pode sugerir mais esforço de prospecção nas duas primeiras semanas (para dar tempo de o ciclo de venda fechar) e mais foco em fechamento nas últimas.

**Três camadas de meta, geradas pela IA a partir do valor em R$:**
1. Meta mensal (R$) — definida pelo usuário
2. Metas semanais (leads mínimos, conteúdos, posts, follow-ups) — geradas pela IA, diferentes semana a semana se fizer sentido
3. Metas diárias opcionais (check-in rápido, para quem quer o nível mais detalhado)

## 4.1 Motor de trajetória (IA)

Esse é o núcleo "inteligente" do jogo: em vez de dividir a meta de forma linear, uma IA analisa os dados do onboarding e monta o caminho até o valor.

**Entradas que a IA recebe:**
- Meta em R$ (ex: 4.000) e prazo (fim do mês corrente)
- Ticket médio, taxa de conversão, canal principal de aquisição
- Tempo disponível por semana de cada jogador
- Histórico de meses anteriores, se existir (para calibrar se a pessoa costuma performar acima/abaixo do previsto)
- Modo (solo/casal/sócios) e papel de cada um

**Saída que a IA gera:**
- Trajetória semana a semana até a meta: quantidade de leads, conteúdos, posts e follow-ups por semana (podem variar de uma semana pra outra)
- Divisão de responsabilidade entre os dois jogadores, se for casal/sócios (baseado no papel de cada um)
- Justificativa curta de cada etapa (ex: "semana 1 e 2 com mais prospecção porque o ciclo de venda médio é de 12 dias")
- Replanejamento automático toda semana: a IA recalcula o restante da trajetória usando o que foi realmente cumprido até ali, não só o plano original

**Como fica tecnicamente:** um modelo de linguagem recebe os dados estruturados do usuário (JSON com meta, histórico, check-ins da semana) e devolve a trajetória também em formato estruturado (JSON), que o jogo usa pra montar as fases e os números das tarefas. O replanejamento roda automaticamente no fechamento de cada semana (seção 9).

---

## 5. Mapa do jogo (baseado na localização real do usuário)

O mapa não é um cenário fictício fixo — ele usa a **localização real do jogador** (GPS/geolocalização), no estilo de um mapa-múndi real (como Pokémon GO ou Zenly), só que o "andar" no mapa é puxado pelo cumprimento das tarefas, não pelo deslocamento físico.

**Como funciona:**
- O personagem aparece posicionado sobre o mapa real da cidade/região do usuário
- Cada tarefa cumprida (lead abordado, conteúdo postado, venda fechada) faz o personagem "andar" um trecho no mapa real, em direção a um ponto de destino simbólico definido no início do mês (ex: um marco da cidade, ou um ponto que representa a meta batida)
- Marcos de progresso viram **pontos de interesse reais no mapa** (ex: ao bater a meta semanal, aparece um "baú" fixado em algum lugar do mapa perto do usuário)
- No modo casal/sócios, os dois personagens aparecem no mesmo mapa real; se moram/atuam em lugares diferentes, cada um tem seu próprio trajeto, e existe um "ponto de encontro" no mapa quando a meta compartilhada é batida

Mapeamento jogo ↔ realidade:
- **Distância percorrida no mapa real** = % de cumprimento da semana/mês
- **Moedas/XP** = cada lead abordado, conteúdo postado, venda fechada
- **Baús no mapa** = marcos da semana (ex: bateu o mínimo de leads)
- **Obstáculos** = dias sem produtividade, objeções de venda registradas, tarefas não feitas (aparecem como "névoa" cobrindo parte do trajeto)

Se a semana é cumprida, o personagem avança o trecho previsto no mapa real e há uma recompensa visual. Se não é cumprida, o personagem fica parado no trajeto — sem punição agressiva, só reflexo honesto do progresso real.

*Observação técnica:* isso exige permissão de localização e uma API de mapas (Google Maps ou Mapbox) para renderizar o trajeto real; o "andar" do personagem é sempre disparado por eventos do jogo (check-ins), nunca por movimento físico real do usuário.

---

## 6. Sistema de tarefas (quests semanais)

| Tipo | Exemplo de meta mínima | Responsável |
|---|---|---|
| Leads abordados | 10/semana | Individual ou compartilhado |
| Conteúdo criado | 3/semana | Individual |
| Posts publicados | 3/semana | Individual |
| Follow-up de leads antigos | 5/semana | Individual |
| Vendas fechadas | 2/semana | Compartilhado (meta final) |

Cada tarefa tem: nome, valor mínimo semanal, valor realizado (input do usuário), status (feito/parcial/não feito), peso na pontuação geral.

**Check-in:** o usuário registra manualmente (ex: "abordei 3 leads hoje") — não precisa de integração automática no MVP. Isso vira um "log" diário simples, tipo um diário de bordo gamificado.

---

## 7. Sistema de recompensas

Duas camadas:

1. **Recompensas do jogo** (automáticas): desbloqueio de fase, skin do personagem, novo cenário, "conquistas" (ex: "5 semanas seguidas batendo a meta de leads").
2. **Recompensas reais** (definidas pelo próprio casal/sócios no cadastro): cada um escolhe o que ganha ao bater a meta da semana ou do mês — jantar, compra, dia de folga, etc. O jogo apenas lembra e confirma quando a condição é cumprida.

Penalidade é sempre leve e só visual (personagem "cansado", cenário mais cinza) — nunca punitiva de verdade, só honestidade de progresso.

---

## 8. Patrimônio

Tela separada, atualizada manualmente (semanal ou mensal):
- Ativos (conta, investimentos, bens)
- Dívidas
- Patrimônio líquido = ativos - dívidas
- Histórico em gráfico de evolução (linha do tempo)

No modo casal/sócios: visão individual + visão consolidada.

---

## 9. Revisão semanal (fechamento de domingo)

Dashboard mostrado toda semana com:
- **Checklist**: o que foi concluído x o que não foi (por tarefa e por pessoa)
- **Patrimônio atual** atualizado
- **% de chance de bater ou passar a meta do mês** (ver cálculo abaixo)
- Recomendação automática em texto simples (ex: "faltam 12 leads pra ficar no ritmo, dá pra recuperar nas próximas 2 semanas")

Essa tela é o "coração" do jogo — é onde o casal/sócios se senta e revisa junto.

---

## 10. Cálculo da % de chance de atingir a meta

**Versão simples (MVP):**
```
ritmo_esperado = (dias_passados_no_mes / dias_totais_do_mes) * meta_total
progresso_real = soma do valor gerado até agora (vendas x ticket médio, ou leads convertidos)
% chance = (progresso_real / ritmo_esperado) * 100, limitado entre 0% e 150%
```
- Acima de 100% → já está no ritmo de passar a meta
- Entre 70-100% → dentro do possível, precisa de atenção
- Abaixo de 70% → alerta, mostra o que precisa mudar

**Versão avançada (V2):** usar histórico de semanas anteriores (regressão linear simples) para prever a tendência real em vez de só comparar com o ritmo linear esperado. Fica mais preciso quando o negócio tem sazonalidade.

---

## 11. Estrutura de dados (schema sugerido)

- **Usuario**: id, nome, papel, modo, dados_financeiros
- **Meta**: id, valor, mes_ano, ticket_medio, taxa_conversao, leads_necessarios
- **Tarefa**: id, tipo, valor_minimo_semana, responsavel_id, semana_id
- **CheckIn**: id, tarefa_id, data, valor_realizado
- **Patrimonio**: id, usuario_id (ou casal_id), data, ativos, dividas, liquido
- **Recompensa**: id, condicao, descricao, status, tipo (jogo/real)
- **Semana**: id, meta_id, numero, status, % concluido
- **Trajetoria**: id, meta_id, semana_numero, leads_previstos, conteudos_previstos, posts_previstos, justificativa_ia, gerada_em
- **Localizacao**: id, usuario_id, latitude, longitude, ponto_no_mapa (atualizado a cada evento do jogo, não é rastreamento contínuo)

---

## 12. Telas principais

1. Onboarding (dados pessoais, financeiros, modo de jogo)
2. Configuração da meta mensal
3. Mapa do mundo (fases da semana — aqui entra sua arte)
4. Check-in diário de tarefas
5. Dashboard de revisão semanal
6. Tela de patrimônio (com gráfico)
7. Tela de recompensas (jogo + reais)
8. Perfil do casal/sócios (visão consolidada)

---

## 13. Roadmap sugerido

**MVP**
- Onboarding completo
- 1 meta ativa por vez, editável pelo usuário (padrão de teste: R$ 4.000 no mês)
- Motor de trajetória com IA gerando a divisão semanal (versão inicial, sem replanejamento automático ainda)
- Check-in manual de leads/conteúdo/posts
- Fórmula simples de % de chance
- Tela de patrimônio manual
- Mapa 2D estático com fases genéricas (a versão geolocalizada entra no V2, por causa da complexidade de API de mapas)

**V2**
- Mapa migrado para localização real do usuário (Google Maps/Mapbox)
- Replanejamento automático semanal da trajetória pela IA
- Fases animadas, avatar customizável
- Recompensas reais configuráveis com notificação
- Modo sócios com papéis e pesos diferentes por tarefa
- Gráfico de evolução patrimonial

**V3**
- Sincronização em tempo real entre os dois jogadores
- Notificações push de check-in
- Sistema de XP/níveis mais robusto, conquistas de longo prazo

---

## Observação final

Todo o sistema de cálculo (leads necessários, % de chance) é construído a partir de 3 números que o usuário controla: **ticket médio, taxa de conversão e meta em R$**. Isso torna o jogo reutilizável para qualquer valor de meta ou qualquer negócio, não só o cenário de R$ 4.000 usado como exemplo aqui.
