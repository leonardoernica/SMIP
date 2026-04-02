# CURRENT_STATE.md

> Atualizado: 2026-04-01 — Persistência de overrides de PipelineStatus em localStorage: concluída
> Atualizado: 2026-04-01 — Persistência de filtros na URL: feature concluída e validada
> Atualizado: 2026-04-01 — Padronização de mock dataset: 10 alerts com cobertura completa de fields
> Atualizado: 2026-04-01 — Eliminação de fallbacks genéricos (genericEvidence/genericRules)
> Atualizado: 2026-04-01 — Tool Outputs: mock de trail_alt7_s2 preenchido
> Atualizado: 2026-04-01 — `/alerts` finalizada como listagem operacional principal
> Atualizado: 2026-04-01 — Pós validação manual (correções aplicadas)
> Atualizado: 2026-04-01 — Agent Trail implementado no detalhe do alerta
> Atualizado: 2026-04-01 — Agent Trail com transições de estágio e contribuição explícita
> Atualizado: 2026-04-01 — Tool Outputs implementado no detalhe do alerta
> Atualizado: 2026-04-01 — Timeline do Alerta implementada no detalhe do alerta

## Estado Atual

MVP Web está **consolidado e funcional**. Lint, TypeScript e production build passaram sem erros.
Rodada de QA final concluída com cross-references e consistência visual validados (ver VALIDATION_REPORT.md).
Persistência de filtros na URL **concluída**: `/dashboard` e `/alerts` sincronizam filtros do Zustand com query string automaticamente. Suporte a deep linking, reload e back/forward validado.

## Atualização 3 — 2026-04-01 (refatoração para pipeline engine)

O sistema de alertas passou por refatoração semântica e funcional para refletir seu
propósito real: um **motor de detecção automática com pipeline de enriquecimento**, e não
um painel de revisão manual.

### Mudanças de modelo
- **`ReviewStatus` → `PipelineStatus`**: os antigos estados manuais (new, triaging, reviewed, confirmed, dismissed, archived) foram
substituídos por estados automáticos do pipeline:
  - `detected` — alerta recém-detectado pelo motor de risco
  - `enriching` — enriquecimento cruzado em execução
  - `cross_checked` — verificação cruzada com fontes externas concluída
  - `insufficient_evidence` — evidência insuficiente (suprimido automaticamente)
  - `ready` — pipeline completo, pronto para triagem
  - `suppressed` — suprimido por regra de negócio
- **Store de alertas reprogramada**: `useAlertStore` agora oferece `setPipelineStatus`,
  `advancePipeline` e `flagInsufficientEvidence`. Botões de "confirmar/descartar/arquivar"
  foram removidos.
- **UI atualizada**:
  - seção "Ações de Revisão" substituída por "Status do Pipeline" com stepper visual
  - Botão "Avançar no pipeline" simula progressão automática
  - Botão "Evidência insuficiente" marca como `insufficient_evidence` (fail closed)
  - Botão "Resetar estado" restaura ao status original quando detectada divergência
  - Filtro lateral renomeado para "Status do Pipeline"
  - Chips e labels na listagem `/alerts` atualizados para pipeline
- **`lib/alerts.ts` reescrito**: `STATUS_LABELS` e `STATUS_META` substituem os antigos
  `REVIEW_STATUSES` e `REVIEW_ACTIONS`. Ícones e metadados coerentes com `PipelineStatus`.

### Motivo
O modelo anterior (revisão manual com Confirmar/Descartar/Arquivar) não refletia a realidade
de um motor de detecção que progride automaticamente por estágios até estar pronto para
ação humana. A mudança:
- elimina linguagem de "decisão humana" que não corresponde ao fluxo real
- prepara UI para logs de agentes (próxima etapa)
- reforça fail closed via `insufficient_evidence`

### Impacto
- **Dashboard**: filtros e chips refletem pipeline status
- **Listagem**: colunas e badges atualizados para PipelineStatus
- **Detalhe**: seção de pipeline substitui ações de revisão; stepper visual mostra estágio atual
- **Mocks**: 10 alertas atualizados para PipelineStatus válido
- **Tipos**: `ReviewStatus` obsoleto; novo tipo `PipelineStatus` em `types/index.ts`

### Qualidade
- Lint: OK
- Build: OK
- Tipagem consistente (PipelineStatus)

## Atualização 4 — 2026-04-01 (Agent Trail implementado)

Agent Trail adicionado ao detalhe do alerta (`/alerts/[id]`). Mostra como o sistema
chegou ao estado atual do pipeline através de execuções rastreáveis de agentes.

### Nova tipagem (`types/index.ts`)
- **`AgentExecutionStatus`**: `'success' | 'warning' | 'failed' | 'skipped'`
- **`AgentTrailEntry`**:
  - `id`, `pipelineStage`, `agentName`, `agentRole`, `toolName`
  - `executionStatus`, `startedAt`, `finishedAt?`, `summary`
  - `evidenceIds[]`, `notes?`

### Mock (`mocks/index.ts`)
- **`MOCK_AGENT_TRAIL_BY_ALERT`**: trilha por alerta (10 alertas, 27 entradas no total)
  - `risk_detector_v1` (rule_engine) — 10 entradas (detecção, success)
  - `corporate_enricher_v1` (receita_federal_api) — 7 entradas (enriquecimento, success)
  - `pricing_analyst_v1` (price_reference_engine) — 1 entrada (enrichment warning)
  - `cross_checker_v1` (multi_source_validator) — 3 entradas (cross-check, success/failed)

### UI (`/alerts/[id]`)
- Nova seção **Agent Trail** abaixo de "Estado do Pipeline"
- Card por entrada com: agente + papel, tool, etapa do pipeline, status com badge,
  timestamps com duração, resumo, notas (warning/falha), evidências vinculadas
- Linha do tempo vertical com dots por status
- Footer indica estado atual do pipeline e contexto da última execução (falha/parcial)

## Atualização 5 — 2026-04-01 (Agent Trail com transições de estágio)

O Agent Trail foi aprimorado para mostrar explicitamente como cada execução de agente
contribuiu para o progresso do pipeline e qual execução determinou o estado atual do alerta.

### Nova tipagem (`types/index.ts`)
- **`AgentContributionType`**: `'stage_changed' | 'enriched' | 'insufficient' | 'suppressed'`
- **`AgentStageTransition`**: `{ from: PipelineStatus; to: PipelineStatus }`
- **Novos campos em `AgentTrailEntry`**:
  - `contributionType?: AgentContributionType`
  - `stageTransition?: AgentStageTransition`
  - `resultingPipelineStatus?: PipelineStatus`

### Mock (`mocks/index.ts`)
- Todas as 27 entradas de trail agora possuem `contributionType` e `resultingPipelineStatus`
- Entradas que avançaram estágio possuem `stageTransition` com `from` → `to`
- Exemplos de coerência:
  - `alt_1` (status: `detected`): risk_detector → `stage_changed`, permanece em `detected`
  - `alt_2` (status: `enriching`): detector → `detected`, then enricher → `detected`→`enriching`
  - `alt_3` (status: `cross_checked`): detector → enricher → cross_checker, avanço completo
  - `alt_7` (status: `insufficient_evidence`): detector → enricher → cross_checker com
    `contributionType: 'insufficient'` e transição `enriching`→`insufficient_evidence`

### UI (`AgentTrail.tsx`)
- **ContributionBadge**: badge por tipo de contribuição com ícone e cor específica
  - `stage_changed` → ShieldCheck, violet
  - `enriched` → Minus, blue
  - `insufficient` → AlertTriangle, orange
  - `suppressed` → XCircle, red
- **TransitionBadge**: badge inline mostrando `from → to` com seta verde/vermelha
- **StageConnector**: conector visual entre cards indicando "avanço de estágio" ou
  "decaimento de evidência"
- **PipelineEvolution**: sumário no topo mostrando sequência mínima de estágios percorridos,
  com qual agente definiu o estado atual
- Cards da execução decisiva (que causou o estado atual) recebem destaque visual
  (borda violet + ring no dot)
- Footer agora indica qual agente definiu o estado atual

### Qualidade
- Lint: OK, zero warnings
- Build: OK (13 páginas, 5.4s)
- TypeScript: zero erros

## Atualização 6 — 2026-04-01 (Timeline do Alerta implementada)

Nova seção **Timeline do Alerta** adicionada em `/alerts/[id]`, abaixo de Agent Trail.
Esta seção responde à pergunta: **"quais eventos relevantes aconteceram ao longo do ciclo
de vida do alerta?"**, de forma distinta do Agent Trail (que responde "quais agentes
rodaram e como contribuíram para o pipeline").

### Nova tipagem (`types/index.ts`)
- **`AlertTimelineEventType`**:
  `'alert_detected' | 'pipeline_started' | 'pipeline_stage_changed' | 'evidence_linked' | 'agent_execution_completed' | 'insufficient_evidence_flagged' | 'ready_for_exposure' | 'suppressed'`
- **`AlertTimelineEvent`**:
  - `id`, `alertId`, `type` (AlertTimelineEventType)
  - `timestamp`, `title`, `description`
  - `relatedAgentTrailId?: string` — referência ao Agent Trail quando aplicável
  - `relatedEvidenceIds?: string[]` — evidências vinculadas pelo evento
  - `resultingPipelineStatus?: PipelineStatus` — status do pipeline após o evento

### Mock (`mocks/index.ts`)
- **`MOCK_ALERT_TIMELINE_BY_ALERT`**: 10 alertas, timelines cronológicas derivadas
  logicamente do AgentTrail correspondente, sem inventar eventos contraditórios
- Exemplos de coerência:
  - `alt_1` (detected): 2 eventos (detecção + conclusão do detector)
  - `alt_3` (cross_checked): 4 eventos (detecção → pipeline_started → enriching → cross_checked)
  - `alt_7` (insufficient_evidence): 4 eventos incluindo `insufficient_evidence_flagged`

### UI (`AlertTimeline.tsx`)
- Componente **AlertTimeline** com timeline vertical de cards empilhados
- Cada evento exibe: tipo com badge colorido (8 tipos), timestamp UTC, título, descrição
- Rodapé do card: status resultante, contagem de evidências, referência ao Agent Trail
- Legenda de tipos de evento no topo
- Empty state quando não há eventos
- Visual técnico, auditável e cronológico — distinto do Agent Trail

### UI (`/alerts/[id]`)
- Nova seção **Timeline do Alerta** dentro de Card, abaixo de Agent Trail
- Header com ícone Clock e título "Timeline do Alerta"
- Dados alimentados por `MOCK_ALERT_TIMELINE_BY_ALERT[alert.id]`

### Diferença conceitual: Agent Trail vs. Timeline
| Aspecto | Agent Trail | Timeline do Alerta |
|---------|------------|-------------------|
| Pergunta | Quem executou? Com qual ferramenta? | O que aconteceu? Em que ordem? |
| Foco | Execuções técnicas de agentes | Eventos do ciclo de vida do alerta |
| Campos-chave | agentName, toolName, executionStatus, contributionType | type (evento), title, description, resultingPipelineStatus |
| Relação | Causa das mudanças | Efeito observado no alerta |
| Referências cruzadas | evidenceIds | relatedAgentTrailId, relatedEvidenceIds |

### Qualidade
- Lint: OK, zero warnings
- Build: OK (13 páginas, 5.4s)
- TypeScript: zero erros

## Atualização 7 — 2026-04-01 (Tool Outputs implementado)

Nova seção **Tool Outputs** adicionada em `/alerts/[id]`, entre o Agent Trail e a
Timeline do Alerta. Esta seção responde à pergunta: **"quais dados estruturados cada
tool retornou durante a execução do agente?"**.

### Nova tipagem (`types/index.ts`)
- **`ToolOutputArtifact`**: `id`, `toolName`, `title`, `outputData: Record<string, unknown>`,
  `evidenceIds[]`, `success`, `notes?`
- **`ToolCallResult`**: `trailEntryId` (referência ao AgentTrailEntry), `artifacts: ToolOutputArtifact[]`

### Mock (`mocks/index.ts`)
- **`MOCK_TOOL_OUTPUTS_BY_ALERT`**: saídas por trail entry para 10 alertas
  - `rule_engine` — retorna dados de regras acionadas (propostas, valores, limiares)
  - `receita_federal_api` — retorna QSO com sócios, CPFs, vínculos
  - `multi_source_validator` — retorna resultado de cross-check por fonte
  - `price_reference_engine` — retorna referência de preços com cobertura parcial
  - Propositalmente não cobre todos os 27 trail entries: algumas execuções simples
    não produzem output estruturado rico (apenas disparam a regra)

### UI (`ToolOutputArtifacts.tsx`)
- Componente com artefatos colapsáveis por trail entry
- Cada artefato exibe: título, toolName, badge sucesso/parcial, evidências
- JSON viewer inline com syntax-coloring (strings=teal, numbers=amber, booleans=emerald/red, keys=violet)
- Notas de falha/parcialidade destacadas em laranja
- Contagem total no header: `✓N` success, `✗N` parciais

### UI (`/alerts/[id]`)
- Nova seção **Tool Outputs** entre Agent Trail e Timeline do Alerta
- Header com ícono Database e título "Tool Outputs"
- Dados alimentados por `MOCK_TOOL_OUTPUTS_BY_ALERT[alert.id]`

### Separação conceitual reforçada
| Componente | Pergunta | Conteúdo |
|------------|----------|----------|
| Agent Trail | Quem executou? Em que etapa? | Execuções com contribuição, transições de estágio |
| **Tool Outputs** | **O que a tool retornou?** | **JSON estruturado por chamada** |
| Timeline do Alerta | O que aconteceu com o alerta? | Eventos cronológicos do ciclo de vida |

### Qualidade
- Lint: OK, zero warnings
- Build: OK (13 páginas)
- TypeScript: zero erros

## Atualização 8 — 2026-04-01 (Padronização do dataset mock)

Auditoria e padronização sistemática do conjunto de dados mock dos 10 alertas.
Objetivo: eliminar ad-hoc UI fallbacks (`genericEvidence()`, `genericRules()`), garantir
cobertura completa de campos e coerência narrativa cross-document.

### Problema detectado
- Alertas `alt_4` a `alt_10` não possuíam entradas em `MOCK_EVIDENCE_BY_ALERT` nem
  `MOCK_RULES_BY_ALERT`, causando queda em fallbacks genéricos no detalhe do alerta.
- Inconsistências cross-doc: referências a empresas/CNPJs no Agent Trail, Timeline e
  Tool Outputs que não coincidiam com `supplier`/`agency` dos alertas.
- Interfaces `EvidenceItem` e `RuleHit` ausentes de `types/index.ts`.

### Arquivos modificados
- **`mocks/index.ts`**:
  - Populados `MOCK_EVIDENCE_BY_ALERT` para `alt_4`–`alt_10` (13 entradas totais)
  - Populados `MOCK_RULES_BY_ALERT` para `alt_4`–`alt_10` (18RuleHits totais)
  - Corrigidos supplier/CNPJ mismatches:
    - `alt_9`: Trail/Tools referenciam *Delta Engenharia* → supplier ajustado de `co_1`
      para `co_3` (coerente com QSO `11223344000166`)
    - `alt_7`: Tool output continha CNPJ fantasma `99887766000155` não vinculado a supplier
      `co_2` → alinhado para CNPJ real `11223344000177` (*Gamma Serv. Médicos*)
    - Removido artefato unicode em `ev_23` (`TCE-SP/2024/00042\u200b` → `TCE-SP/2024/00042`)

- **`types/index.ts`**:
  - Adicionadas interfaces `EvidenceItem` e `RuleHit` para tipagem explícita
  - Corrigido bloco JSDoc com `*` faltante que causava falha de parse em `tsc`

- **`/alerts/[id]/page.tsx`**:
  - Removidas definições locais duplicadas de `MOCK_EVIDENCE_BY_ALERT`, `MOCK_RULES_BY_ALERT`
  - Removidas funções `genericEvidence()` e `genericRules()` (fallback ad-hoc)
  - Importações centralizadas em `mocks/index.ts`
  - Limpeza de unused imports pós-remoção de fallbacks

### Políticas aplicadas
- **Centralização sobre duplicação**: toda evidence/rules mapeada em `mocks/index.ts`
- **Zero fallback**: todos os 10 alerts possuem entradas explícitas
- **Cross-document consistency**: mocks alinhados com `MOCK_AGENT_TRAIL`, `MOCK_ALERT_TIMELINE`
  e `MOCK_TOOL_OUTPUTS`

### Qualidade
- **tsc**: OK, zero erros
- **lint**: OK, zero warnings
- **build**: OK (13 páginas, sem erros)
- **QA manual**: zero regressão em `/alerts` e `/dashboard`; coerência cross-doc validada

### Separação conceitual reforçada
| Componente | Pergunta | Conteúdo |
|------------|----------|----------|
| Agent Trail | Quem executou? Em que etapa? | Execuções com contribuição, transições de estágio |
| Tool Outputs | O que a tool retornou? | JSON estruturado por chamada |
| Timeline do Alerta | O que aconteceu com o alerta? | Eventos cronológicos do ciclo de vida |
| Evidence & Rules | Com qual base? | Fontes documentais e regras de scoring |

### Scaffold e Infraestrutura
- Next.js 15 App Router em `apps/web` com TypeScript estrito.
- Nenhuma aninhamento de git — sem `apps/web/.git` — estrutura monorepo limpa.

### Layout
- `RootLayout` (`/src/app/layout.tsx`): fontes Geist, metadata SMIP, estrutura `flex-col`.
- `DashboardLayout` (`/src/app/(dashboard)/layout.tsx`): `QueryClientProvider`, `Sidebar`, `Topbar`, `main`.
- `Sidebar`: navegação por `usePathname`, itens ativos, ícones Lucide, link Settings.
- `Topbar`: busca controlada direto pela store (input controlado), bell, avatar.

### Tipagem de Domínio
- `src/types/index.ts`: `Sphere`, `Power`, `AgencyType`, `Severity`, `ReviewStatus`, `Confidence`, `PublicAgency`, `Company`, `Contract`, `Alert`, `KPI`, `DashboardSummary`, `FilterState`.
- Todos alinhados com a política de nomenclatura do `CLAUDE.md`.

### Estado Global
- `src/store/useFilterStore.ts`: Zustand com `toggleFilter`, `setValueRange`, `setSearch`, `setPeriod`, `resetFilters`, `activeFilterCount`.
- Tipado, com keys explícitas para array filters, contagem correta de filtros ativos.
- `src/store/useAlertStore.ts`: Zustand para overrides de status de pipeline. Exporta `setPipelineStatus`, `advancePipeline`, `flagInsufficientEvidence`, `resetStatus`, `resetAll`. Mocks originais permanecem imutáveis; a store armazena apenas deltas.

### Hooks
- `src/hooks/useEnrichedAlerts.ts`: Hook que retorna alertas com status resolvido (base mock + overrides da store). Usa memorização eficiente para reatividade sem over-fetching.

### Utilitários e UI
- `src/lib/utils.ts`: `cn` (clsx/tailwind-merge), `formatCurrency`, `formatDate`, `formatCNPJ`.
- `src/components/ui/Card.tsx`: `Card`, `CardHeader`, `CardContent`, `CardTitle`.

### Dados Mock
- `src/mocks/index.ts`: 6 órgãos, 5 empresas, 10 alertas com cobertura completa de `Severity` e `PipelineStatus`, `DashboardSummary` determinístico.

### Dashboard (`/dashboard`)
- **KPIs**: 4 cards (Total, Crítico, Relevante, Indício) com ícones e cores.
- **Gráficos**: 3 gráficos Recharts (Por Severidade, Por Poder, Últimos 14 dias).
- **Tabela de Alertas Recentes**: 7 colunas, severidade com ícone+texto, link "Detalhe" para `/alerts/[id]`, "Ver todos" para `/alerts`, filtro por busca, empty state.
- **Chips de filtros ativos**: badge de contagem no header do dashboard.
- **Sidebar de Filtros** (`FilterSidebar`): Esfera (botoes), Poder (botoes), Entidade (checkboxes), Severidade (checkboxes), Status do Pipeline (checkboxes), Valor (inputs min/max), Período (presets).
- **Enrichment**: usa `useEnrichedAlerts()` para KPIs, gráficos e tabela refletirem status atualizados via ações de revisão.

### Página de Alertas (`/alerts`)
- Tabela operacional completa com paginação client-side (`PAGE_SIZE = 10`), colunas: Status, Severidade, Score, Alerta, Órgão, Contrato, Valor, Data, Detalhe.
- Links clicáveis nos títulos e coluna "Detalhe" para `/alerts/[id]`.
- Filtros completos via Topbar + `FilterSidebar` (category, sphere, power, severity, pipelineStatus, period, valueRange).
- Filtragem usa `useEnrichedAlerts()` para refletir status atualizados.
- Empty state com ícone e contexto de busca quando aplicável.
- Paginação com controles Anterior/Próxima + botões de página numéricos.
- Reset automático para página segura quando filtros reduzem dataset (clamp, sem `useEffect`).
- Chips de filtros ativos com remoção individual.
- Contador de resultados "X de Y alertas" no header.
- Botão "Limpar N filtros(s)" quando filtros ativos > 0.
- `src/lib/alerts.ts` — módulo compartilhado com:
  - `filterAlerts()` — função de filtragem reutilizável
  - `CATEGORY_LABELS`, `SPHERE_LABELS`, `POWER_LABELS`, `STATUS_LABELS`, `STATUS_META`, `STATUS_ICONS`, `SEVERITY_META` — labels e ícones centralizados
  - `getStatusLabel()` — helper para labels de status

### Página de Detalhe de Alerta (`/alerts/[id]`)
- **ScoreRing**: SVG circular com cor dinâmica por score (/10).
- **Severidade**: badge com cor, ícone e label (Crítico/Relevante/Indício).
- **Resumo**: card com texto, confiança e tipo da entidade.
- **Entidades relacionadas**: cards de Órgão, Fornecedor e condicionalmente Contrato.
- **Regras acionadas**: lista com `triggered` state, peso em pontos, descrição e código.
- **Evidências vinculadas**: lista com tipo (database/document), fonte e link externo.
- **Status do Pipeline**: stepper visual com 4 etapas (`detected` → `enriching` → `cross_checked` → `ready`), badge de status, botões de simulação (avançar, evidência insuficiente, resetar).
- Estado de "não encontrado" com link de retorno.

### Páginas Placeholder (todas estruturadas corretamente)
- `/contracts` — Contratos
- `/companies` — Empresas
- `/agents` — Agentes Públicos
- `/graph` — Grafo de Vínculos
- `/review` — Fila de Revisão
- `/search` — Busca Investigativa
- `/settings` — página de configurações (vazia mas acessível via Sidebar)

### Rotas
- `○ /` → redirect `/dashboard`
- `○ /dashboard` (estático)
- `○ /alerts` (estático)
- `ƒ /alerts/[id]` (dinâmico — server-rendered)
- `○ /agents, /companies, /contracts, /graph, /review, /search, /settings` (estáticos)

## Lint e Build (2026-04-01, atualização ações de revisão)
- ✅ `npm run lint` — limpo, zero erros, zero warnings
- ✅ `npx tsc --noEmit` — limpo, zero erros
- ✅ `npm run build` — TypeScript OK, 13 páginas geradas, zero erros

## Status do Monorepo
- `apps/web/.git` → **não existe** (correto, monorepo)
- Nenhuma configuração local que conflita com monorepo

## Próximos Passos (próxima rodada)
1. Adicionar confirmação explícita antes de ações irreversíveis (política de UX do CLAUDE.md).
2. Expandir mocks para mais alertas (testes de paginação/padrões).
3. Conectar frontend ao backend real (substituir mocks por API calls).
4. Preencher módulos placeholder (contratos, empresas, agentes, grafo, busca, revisão) com dados e tabelas.
