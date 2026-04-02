# IMPLEMENTATION_PLAN.md

> Atualizado: 2026-04-01 — Padronização de mock dataset: eliminação de fallbacks genéricos.
> Atualizado: 2026-04-01 — Persistência de overrides de PipelineStatus em localStorage: concluída e validada.
> Atualizado: 2026-04-01 — Rodada de consolidação do MVP Web concluída.
> Atualizado: 2026-04-01 — Ações de revisão mockada concluídas.
> Atualizado: 2026-04-01 — Agent Trail com transições de estágio e contribuição explícita.
> Atualizado: 2026-04-01 — QA final concluída: tsc, lint, build e cross-refs validados
> Atualizado: 2026-04-01 — Persistência de filtros na URL: feature concluída e validada.
> Atualizado: 2026-04-01 — Tool Outputs: mock de trail_alt7_s2 preenchido (100% coverage)
> Atualizado: 2026-04-01 — Tool Outputs implementado no detalhe do alerta.
> Atualizado: 2026-04-01 — Timeline do Alerta implementada.

## Checklist MVP Web — Status Atual

- [x] Scaffold `apps/web` (Next.js, Tailwind, TS)
- [x] Layout principal (Sidebar, Topbar, Shell)
- [x] Estado global de filtros (Zustand)
- [x] Mocks tipados (Alertas, KPIs, Entidades)
- [x] Dashboard funcional com filtros reais
- [x] Chips ativos (remoção individual + limpeza total)
- [x] Busca integrada (sem bug de foco)
- [x] Filtro "Tipo" (category) conectado
- [x] Período com destaque visual
- [x] Tabela filtrada + KPIs dinâmicos + gráficos dinâmicos
- [x] Página de Detalhe do Alerta
    - [x] Cabeçalho, Score, Severidade
    - [x] Resumo, Regras, Evidências
    - [x] Entidades relacionadas (Órgão, Fornecedor, Contrato)
    - [x] Status do Pipeline (stepper visual + simulação de progresso)
        - [x] Stepper: detected → enriching → cross_checked → ready
        - [x] Botão "Avançar no pipeline"
        - [x] Botão "Evidência insuficiente" (fail closed)
        - [x] Botão "Resetar estado"
        - [x] Badge de status atualizado
    - [x] Agent Trail (trilha de execução de agentes)
        - [x] Tipagem `AgentTrailEntry` + `AgentExecutionStatus`
        - [x] Mock `MOCK_AGENT_TRAIL_BY_ALERT` (27 entradas, 4 agentes)
        - [x] Componente `AgentTrail` com timeline vertical
        - [x] Card por entrada: agente, tool, estágio, status, timestamp, resumo, evidências
        - [x] Footer com contexto do PipelineStatus atual
    - [x] Timeline do Alerta (eventos cronológicos do ciclo de vida)
        - [x] Tipagem `AlertTimelineEventType` + `AlertTimelineEvent`
        - [x] Mock `MOCK_ALERT_TIMELINE_BY_ALERT` (10 alertas, timelines coerentes)
        - [x] Componente `AlertTimeline` com eventos empilhados
        - [x] 8 tipos de evento com badges coloridos
        - [x] Integração em `/alerts/[id]` abaixo de Agent Trail
    - [x] Mock evidence/rules centralizado (100% coverage, sem fallback genérico)
    - [ ] Placeholder para Grafo (Cytoscape.js)
- [x] Páginas Placeholder Estruturadas
    - [x] Contratos, Empresas, Agentes, Grafo, Busca, Revisão, Settings
- [x] Validação manual concluída (foco, filtros, chips, tipos, data)
- [x] Refatoração de review status → pipeline status
    - [x] PipelineStatus type em `types/index.ts`
    - [x] `lib/alerts.ts` reescrito com `STATUS_LABELS` e `STATUS_META`
    - [x] `useAlertStore` com pipeline simulation (`setPipelineStatus`, `advancePipeline`, `flagInsufficientEvidence`)
    - [x] `useFilterStore` renomeado para `pipelineStatus`
    - [x] `FilterSidebar` atualizado
    - [x] `/alerts/[id]` pipeline section
    - [x] `/alerts` listing chips + columns
    - [x] Mocks atualizados

---

## Próxima Fase — Persistência + dados reais

- [x] Página `/alerts` completa (tabela principal + filtros + paginação client-side)
- [x] Pipeline simulation no detalhe (avançar, evidência insuficiente, resetar)
- [x] Dashboard reflete pipeline status atualizado
- [x] Agent Trail dentro de `/alerts/[id]` (tipagem, mock, UI completa)
- [x] Timeline do Alerta dentro de `/alerts/[id]` (tipagem, mock, UI completa)
- [x] Persistência de filtros na URL (`?severity=red&pipelineStatus=ready`)
- [x] Persistência de overrides de PipelineStatus em localStorage
    - [x] `smip:alert_overrides` key
    - [x] `loadOverridesFromStorage()` + `saveOverridesToStorage()` helpers
    - [x] Todas ações que mudam overrides persistem (setStatus, advance, flag, reset, resetAll)
    - [x] Hidratação via `hydrateAlertStore()` no DashboardLayout (useEffect)
    - [x] SSR-safe (typeof window guard, sem hydration mismatch)
    - [x] Dashboard, /alerts, /alerts/[id] refletem overrides
    - [x] Limpeza do storage remove override → retorno ao mock base
    - [x] Hook `useFiltersFromURL` (hydrate from URL on mount, Zustand → URL subscriber, popstate handler)
    - [x] Integrado em `/dashboard` e `/alerts`
    - [x] Busca da Topbar refletida na URL (`q=`)
    - [x] Multi-select serializados em CSV (`severity=red,orange`)
    - [x] `valueRange` → `value_min` + `value_max`
    - [x] `period` → `start` + `end`
    - [x] Guarda contra sync loops (`hydrating` ref gate)
- [ ] Conectar frontend com API (mock → real)

---

## Fase Seguinte — Backend real

- [ ] localStorage de overrides de status
- [ ] Conexão com API real
- [ ] OpenRouter integration
- [ ] Execução real de agentes

---

## Depois

- [ ] Contracts
- [ ] Companies
- [ ] Agents
- [ ] Graph
- [ ] Review workspace
- [ ] Search unificada
