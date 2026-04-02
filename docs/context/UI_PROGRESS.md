# UI_PROGRESS.md

> Atualizado: 2026-04-01 — Padronização de mock dataset: eliminação de fallbacks genéricos.
> Atualizado: 2026-04-01 — Overrides de PipelineStatus persistidos em localStorage.
> Atualizado: 2026-04-01 — `/alerts` finalizada como listagem operacional principal.
> Atualizado: 2026-04-01 — Agent Trail implementado no detalhe do alerta.
> Atualizado: 2026-04-01 — Agent Trail com transições de estágio e contribuição explícita.
> Atualizado: 2026-04-01 — Persistência de filtros na URL: feature concluída e validada.
> Atualizado: 2026-04-01 — Tool Outputs implementado abaixo do Agent Trail.
> Atualizado: 2026-04-01 — Timeline do Alerta implementada abaixo do Agent Trail.

## Componentes Implementados

| Componente | Arquivo | Status |
|-----------|---------|--------|
| RootLayout | `src/app/layout.tsx` | ✅ Pronto |
| DashboardLayout | `src/app/(dashboard)/layout.tsx` | ✅ Pronto |
| Sidebar | `src/components/layout/Sidebar.tsx` | ✅ Pronto |
| Topbar | `src/components/layout/Topbar.tsx` | ✅ Pronto (sem setState em render) |
| Card UI | `src/components/ui/Card.tsx` | ✅ Pronto |
| FilterSidebar | `src/features/dashboard/components/FilterSidebar.tsx` | ✅ Pronto |
| KPICards | `src/features/dashboard/components/KPICards.tsx` | ✅ Pronto |

## Páginas Implementadas

| Página | Rota | Status | Notas |
|--------|------|--------|-------|
| Home | `/` | ✅ Pronto | Redirect → `/dashboard` |
| Dashboard | `/dashboard` | ✅ Pronto | KPIs + 3 gráficos + tabela + filtros |
| Lista de Alertas | `/alerts` | ✅ Pronto | Tabela paginada, busca, links |
| Detalhe de Alerta | `/alerts/[id]` | ✅ Pronto | Score, severidade, resumo, evidências, regras, entidades + status do pipeline (simulação de progresso automático) |
| Contratos | `/contracts` | 🟡 Placeholder | Estrutura pronta, conteúdo MVP |
| Empresas | `/companies` | 🟡 Placeholder | Estrutura pronta, conteúdo MVP |
| Agentes | `/agents` | 🟡 Placeholder | Estrutura pronta, conteúdo MVP |
| Grafo | `/graph` | 🟡 Placeholder | Estrutura pronta, conteúdo MVP |
| Busca | `/search` | 🟡 Placeholder | Estrutura pronta, conteúdo MVP |
| Revisão | `/review` | 🟡 Placeholder | Estrutura pronta, conteúdo MVP |
| Configurações | `/settings` | 🟡 Placeholder | Acessível, estrutura vazia |

## Tipagem e Estado

| Item | Tipo | Status |
|------|------|--------|
| `types/index.ts` | Tipagem de domínio completa | ✅ Pronto |
| `store/useFilterStore.ts` | Zustand filter state | ✅ Pronto |
| `store/useAlertStore.ts` | Zustand status overrides + localStorage | ✅ Pronto |
| `hooks/useEnrichedAlerts.ts` | Hook de enriquecimento | ✅ Pronto |
| `lib/utils.ts` | Utilitários CN, formatação | ✅ Pronto |
| `mocks/index.ts` | Dados mock tipados | ✅ Pronto (10 alertas, 6 órgãos, 5 empresas, evidence/rules completo) |

## Lint e Build (2026-04-01)
- ✅ `npm run lint` — limpo
- ✅ `npm run build` — compilation OK, TypeScript OK, 13 páginas geradas

## Dashboard

| Feature | Status |
|--------|--------|
| KPIs dinâmicos | ✅ |
| Gráficos dinâmicos | ✅ |
| Tabela filtrada | ✅ |
| Filtros funcionais | ✅ |
| Filtro "Tipo" (category) | ✅ |
| Chips ativos | ✅ |
| Reset de filtros | ✅ |
| Período com destaque visual | ✅ |

## Persistência de Overrides em localStorage

| Feature | Status |
|--------|--------|
| `localStorage` key `smip:alert_overrides` | ✅ |
| `loadOverridesFromStorage()` no init | ✅ |
| `saveOverridesToStorage()` em cada mutação | ✅ |
| `setStatus` persiste | ✅ |
| `advancePipeline` persiste | ✅ |
| `flagInsufficientEvidence` persiste | ✅ |
| `resetStatus` remove override alvo | ✅ |
| `resetAll` limpa tudo | ✅ |
| Hidratação no client via DashboardLayout | ✅ |
| SSR-safe (`typeof window` guards) | ✅ |
| Dashboard reflete overrides persistidos | ✅ |
| Listagem `/alerts` reflete overrides | ✅ |
| Detalhe `/alerts/[id]` reflete overrides | ✅ |
| Sem hydration mismatch | ✅ |

## Lint e Build (2026-04-01 — persistência de overrides)
- ✅ `npm run lint` — limpo, zero warnings
- ✅ `npx tsc --noEmit` — limpo, zero erros
- ✅ `npm run build` — TypeScript OK, 13 páginas geradas

## Persistência de Filtros na URL

| Feature | Status |
|--------|--------|
| Hook `useFiltersFromURL` | ✅ |
| Provider `FiltersFromURLProvider` | ✅ |
| Hidratação no mount (URL → Zustand) | ✅ |
| Subscriber ativo (Zustand → URL) | ✅ |
| Guard contra sync loop (`hydrating`) | ✅ |
| Back/forward (popstate handler) | ✅ |
| `/dashboard` com `<FiltersFromURLProvider />` | ✅ |
| `/alerts` com `<FiltersFromURLProvider />` | ✅ |
| Topbar `search` → `q=` na URL | ✅ |
| Serialização array (CSV) | ✅ sphere, power, severity, pipelineStatus, category, modality |
| Serialização `valueRange` → value_min/value_max | ✅ |
| Serialização `period` → start/end | ✅ |
| Serialização `search` → q | ✅ |
| Deep link com query string | ✅ |
| Recarregar página com filtros | ✅ |
| Back/forward do navegador | ✅ |
| Limpar filtros → URL limpa | ✅ |

## Topbar

| Feature | Status |
|--------|--------|
| Busca funcional | ✅ |
| Sincronização com store | ✅ |
| Bug de foco corrigido | ✅ |

## /alerts (2026-04-01 — Finalizada como Listagem Operacional Principal)

| Feature | Status |
|--------|--------|
| Tabela completa (9 colunas: Status, Severidade, Score, Alerta, Órgão, Contrato, Valor, Data, Detalhe) | ✅ |
| Filtros da sidebar funcionais (category, sphere, power, severity, pipelineStatus, period, valueRange) | ✅ |
| Filtro de busca via Topbar (Zustand) | ✅ |
| Paginação client-side (PAGE_SIZE = 10) | ✅ |
| Reset para página segura (clamp) ao mudar filtros | ✅ |
| Chips de filtros ativos com remoção individual | ✅ |
| Contador "X de Y alertas" no header | ✅ |
| Botão "Limpar N filtros" quando ativos > 0 | ✅ |
| Empty state com ícone e contexto de busca | ✅ |
| Links para `/alerts/[id]` (título + coluna "Detalhe") | ✅ |
| Ordenação por data (mais recente primeiro) | ✅ |

## Alert Detail

| Feature | Status |
|--------|--------|
| Score | ✅ |
| Severidade | ✅ |
| Evidências | ✅ (mock centralizado, sem fallback genérico) |
| Regras | ✅ (mock centralizado, sem fallback genérico) |
| Entidades relacionadas | ✅ |
| Status do Pipeline (stepper visual) | ✅ |
| Stepper: detected → enriching → cross_checked → ready | ✅ |
| Botão "Avançar no pipeline" | ✅ |
| Botão "Evidência insuficiente" (fail closed) | ✅ |
| Botão "Resetar estado" | ✅ |
| Badge de status atualizado | ✅ |
| **Agent Trail** (trilha com transições de estágio) | ✅ |
| Trail: contributionType (stage_changed, enriched, insufficient, suppressed) | ✅ |
| Trail: stageTransition (from → to) por entrada | ✅ |
| Trail: resultingPipelineStatus por entrada | ✅ |
| Trail: PipelineEvolution (sequência de estágios no topo) | ✅ |
| Trail: StageConnector (avanço ou decaimento entre cards) | ✅ |
| Trail: TransitionBadge (from → to com setas coloridas) | ✅ |
| Trail: ContributionBadge (tipo de contribuição por execução) | ✅ |
| Trail: execução decisiva destacada visualmente | ✅ |
| Trail: footer indica agente que definiu estado atual | ✅ |
| **Timeline do Alerta** (eventos cronológicos do ciclo de vida) | ✅ |
| Timeline: 8 tipos de evento com badges coloridos | ✅ |
| Timeline: cards empilhados com timestamp, título, descrição | ✅ |
| Timeline: status resultante, evidências, referência ao Agent Trail | ✅ |
| Timeline: legenda de tipos de evento | ✅ |
| Timeline: coerente com AgentTrail (relatedAgentTrailId) | ✅ |

## Próximos Passos
1. Persistir overrides em localStorage ✅ feito.
2. Padronizar dataset mock (todos os campos em todos os alerts) ✅ feito.
3. Conectar frontend ao backend real.

## Tipagem e Estado (agora inclui Agent Trail)

| Item | Tipo | Status |
|------|------|--------|
| `types/index.ts` | Tipagem de domínio + AgentTrailEntry + AgentContributionType + AgentStageTransition | ✅ Pronto |
| `types/index.ts` | `AgentExecutionStatus` | ✅ Pronto |
| `mocks/index.ts` | `MOCK_AGENT_TRAIL_BY_ALERT` | ✅ Pronto (27 entradas, 4 agentes, contributionType + stageTransition) |
| `features/alerts/components/AgentTrail.tsx` | Componente AgentTrail | ✅ Pronto |
| `types/index.ts` | `AlertTimelineEventType` + `AlertTimelineEvent` | ✅ Pronto |
| `mocks/index.ts` | `MOCK_ALERT_TIMELINE_BY_ALERT` | ✅ Pronto (10 alertas, timelines coerentes) |
| `features/alerts/components/AlertTimeline.tsx` | Componente AlertTimeline | ✅ Pronto |

## Placeholders

| Página | Status |
|--------|--------|
| contracts | ✅ |
| companies | ✅ |
| agents | ✅ |
| graph | ✅ |
| review | ✅ |
| search | ✅ |

## Status Enrichment

| Feature | Status |
|--------|--------|
| Store de overrides em Zustand | ✅ |
| Hook de enriquecimento de alertas | ✅ |
| Dashboard reflete status atualizado | ✅ |
| Lista de alertas reflete status atualizado | ✅ |
| Detalhe reflete status atualizado | ✅ |
| Filtro por pipelineStatus com dados enriquecidos | ✅ |

---

## Próximos Passos
1. Persistir overrides em localStorage ✅ feito.
2. Padronizar dataset mock (todos os campos presentes em todos os alerts) ✅ feito.
3. Conectar frontend ao backend real (substituir mocks por API calls).
