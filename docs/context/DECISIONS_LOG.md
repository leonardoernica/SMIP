# DECISIONS_LOG.md

> Atualizado: 2026-04-01 — Padronização de mock dataset: elimination of fallbacks, cross-doc consistency

> Atualizado: 2026-04-01 — Persistência de overrides de PipelineStatus em localStorage: concluída
> Atualizado: 2026-04-01 — Rodada de consolidação do MVP Web.
> Atualizado: 2026-04-01 — Ações de revisão mockada implementadas.
> Atualizado: 2026-04-01 — Persistência de filtros na URL implementada
> Atualizado: 2026-04-01 — QA final concluída. tsc + lint + build sem erros, zero broken cross-refs.
> Atualizado: 2026-04-01 — Tool Outputs implementado no detalhe do alerta.
> Atualizado: 2026-04-01 — Timeline do Alerta implementada e separada do Agent Trail.
> Atualizado: 2026-04-01 — Agent Trail implementado no detalhe do alerta.

## Decisões Técnicas

### 2026-04-01: Uso de Mocks para MVP Web
- **Contexto**: O backend ainda não está implementado.
- **Decisão**: Usar mocks tipados baseados em `docs/04-data-platform.md` e `docs/08-api-contracts.md` para permitir desenvolvimento paralelo do frontend.
- **Status**: ✅ Ativo — dados mock cobrem 10 alertas, 6 órgãos, 5 empresas, summary determinístico.

### 2026-04-01: Framework e Styling
- **Decisão**: Next.js App Router para roteamento moderno e Tailwind CSS para estilização rápida e consistente.
- **Status**: ✅ Implementado.

### 2026-04-01: Estado Global de Filtros
- **Decisão**: Zustand para gerenciamento de filtros globais com `toggleFilter`, `setPeriod`, `setSearch`, `resetFilters`.
- **Status**: ✅ Implementado em `useFilterStore.ts`.

### 2026-04-01: Topbar sem setState em render/effect
- **Contexto**: Input de busca na Topbar causava re-renders desnecessários.
- **Decisão**: Input não-controlado com `key={search}` + `defaultValue` + debounce via `useRef` (sem `useState`). A key muda quando a store atualiza, remontando o input com valor sincronizado.
- **Status**: ✅ Estabilizado.

### 2026-04-01: Detalhe de Alerta — `alerts/[id]`
- **Decisão**: Página dinâmica (`ƒ`) renderizada sob demanda, com `useParams` para leitura do ID. Evidências e regras mock por alert ID com fallback genérico.
- **Status**: ✅ Estabilizado.

### 2026-04-01: Estrutura Monorepo
- **Decisão**: Manter `apps/web` sem `.git` próprio. Raiz do projeto sem `.git` por enquanto (não inicializado). Nenhuma configuração conflitante.
- **Status**: ✅ Verificado — limpo.

### 2026-04-01: Consolidação MVP (sem nova arquitetura)
- **Decisão**: Esta rodada focou em consolidar o que já existe. Sem novo backend, sem novas abstrações, sem mudança de estrutura.
- **Status**: ✅ Concluído.

### 2026-04-01: Filtros derivados no frontend

- **Decisão**: KPIs, gráficos e tabela são derivados de `filteredAlerts` via `useMemo`
- **Motivo**: Garantir consistência visual total entre todos os elementos do dashboard
- **Trade-off**: Recálculo em memória (aceitável para MVP com dataset pequeno)
- **Status**: ✅ Implementado

### 2026-04-01: Input de busca controlado pela store

- **Decisão**: Remover debounce e estado local. Usar input controlado direto pela store.
- **Motivo**: Eliminar bugs de foco e sincronização. Simplificar fluxo de dados.
- **Status**: ✅ Implementado

### 2026-04-01: Chips de filtros ativos

- **Decisão**: Representar cada filtro ativo como chip removível individualmente
- **Motivo**: Transparência de estado. Melhor UX de investigação.
- **Status**: ✅ Implementado

### 2026-04-01: Ações de revisão mockada com Zustand store

- **Contexto**: Precisava de interatividade para Confirmar/Descartar/Arquivar alertas sem backend.
- **Decisão**: Criar `useAlertStore` para armazenar **apenas overrides** de status. Dados mock originais permanecem imutáveis. Hook `useEnrichedAlerts` funde base + overrides. Dashboard e alerts page usam o hook.
- **Motivo**: Preservar imutabilidade dos dados canônicos (regra CLAUDE.md). Permitir reversão. Manter dados de domínio separados de estado de UI.
- **Trade-off**: Estado volátil (perde em refresh). Será resolvido com localStorage persistente em rodada futura.
- **Status**: ✅ Implementado — botões funcionais, feedback visual, reverter, refletido em `/alerts` e `/dashboard`.

### 2026-04-01: pipeline engine — migração de revisão manual para pipeline automático

- **Contexto**: O modelo anterior de ações de revisão (Confirmar/Descartar/Arquivar) pressupunha
  um operador humano tomando decisões manuais sobre cada alerta. Isso não reflete a realidade do
  SMIP: alertas são gerados por um motor de detecção automática e progridem por estágios de
  enriquecimento e verificação cruzada até estarem prontos para triagem humana. A linguagem de
  "decisão humana" estava semanticamente incorreta.
- **Decisão**: Substituir `ReviewStatus` por `PipelineStatus` em todo o sistema.
  - Novos estados: `detected`, `enriching`, `cross_checked`, `insufficient_evidence`, `ready`, `suppressed`
  - Store de alertas reprogramada com `setPipelineStatus`, `advancePipeline`, `flagInsufficientEvidence`
  - UI de detalhe do alerta reescrita: stepper visual substitui ações de revisão manuais
  - Botões de simulação do pipeline (avançar, evidência insuficiente, resetar)
  - `lib/alerts.ts` reescrito com `STATUS_LABELS` e `STATUS_META` para pipeline
  - Filtro lateral e listagem atualizados para `pipelineStatus`
- **Motivo**:
  - Eliminar linguagem de "decisão humana" que não corresponde ao fluxo real de detecção automática
  - Preparar UI para logs de agentes (trilha de quais agentes executaram em cada etapa)
  - Reforçar fail closed via `insufficient_evidence` quando evidência é inadequada
  - Alinhar nomenclatura à política de pipeline engine de agentes
- **Trade-offs**:
  - Simulação client-side ainda (avança com clique); backend real irá triggerar progressão automática
  - Mock status em todos os alertas; nem todos os caminhos de pipeline estão cobertos nos dados mock
- **Impacto**:
  - Tipos de domínio: `PipelineStatus` substitui `ReviewStatus`
  - Store: `useAlertStore` agora exporta ações de pipeline
  - Filtros: chave `pipelineStatus` em vez de `reviewStatus`
  - Detail page: seção "Ações de Revisão" substituída por "Status do Pipeline" com stepper
  - Listagem: badges e chips na tabela `/alerts` atualizados
  - Dashboard: filtros reagem a pipeline status
- **Status**: ✅ Implementado — tipagem, store, lib, componentes, mocks e filtros alinhados.

### 2026-04-01: Agent Trail com transições de estágio e contribuição explícita

- **Contexto**: O Agent Trail original mostrava as execuções de agentes mas não deixava claro
  **qual entrada causou mudança de estágio** no pipeline e qual apenas enriqueceu contexto.
  O operador não conseguia reconstruir a evolução temporal do alerta com base na trilha.
- **Decisão**: Adicionar ao `AgentTrailEntry`:
  - `contributionType`: `'stage_changed' | 'enriched' | 'insufficient' | 'suppressed'` —
    indica a natureza da contribuição da execução para o pipeline
  - `stageTransition`: `{ from: PipelineStatus; to: PipelineStatus }` — presente quando
    houve mudança de estágio (ausente quando a execução apenas enriqueceu)
  - `resultingPipelineStatus`: o status do pipeline após a execução
  - Atualizar todas as 27 entradas de mock com estes campos de forma coerente
  - `AgentTrail.tsx` agora exibe:
    - `ContributionBadge` por tipo de contribuição
    - `TransitionBadge` (from → to com setas coloridas)
    - `StageConnector` entre cards (avanço ou decaimento)
    - `PipelineEvolution` sumarizando a sequência de estágios
    - Destaque visual na execução que definiu o estado atual
    - Footer indica qual agente causou o estado atual
- **Motivo**:
  - Tornar auditável a relação entre execução de agente e PipelineStatus
  - Permitir ao operador identificar rapidamente qual execução causou insuficiência ou supressão
  - Manter a trilha como documentação técnica, não como chat ou log informal
- **Não inventa provas**: as transições são derivadas dos dados de `resultingPipelineStatus`;
  toda entrada mantém `evidenceIds` vinculados (ou empty se nenhum gerado)
- **Status**: ✅ Implementado — tipos, mocks, componente UI atualizados.

### 2026-04-01: Persistência de filtros na URL

- **Contexto**: Filtros do Zustand eram voláteis — recarregar a página ou compartilhar o link perdia
  o estado de investigação do operador. Também não era possível usar back/forward do navegador para
  navegar entre combinações de filtros.
- **Decisão**: Implementar `useFiltersFromURL` + `FiltersFromURLProvider`:
  - **Hidratação no mount**: URL params → Zustand store (uma vez)
  - **Subscriber**: Zustand → URL push (via `router.replace`, sem reload)
  - **Popstate handler**: back/forward → hydrate store de `window.location.search`
  - **Guard de sync loop**: `hydrating` ref impede URL overwrite durante hidratação
  - Serialização:
    | filtro | param URL | formato |
    |--------|-----------|---------|
    | sphere | `sphere` | CSV (federal,state) |
    | power | `power` | CSV (executive,legislative) |
    | severity | `severity` | CSV (red,orange,yellow) |
    | pipelineStatus | `pipelineStatus` | CSV (detected,ready) |
    | category | `category` | CSV (contract,company) |
    | modality | `modality` | CSV |
    | valueRange | `value_min` + `value_max` | inteiros |
    | period | `start` + `end` | YYYY-MM-DD |
    | search | `q` | URI-encoded |
  - Integrado em `/dashboard` e `/alerts` via `<FiltersFromURLProvider />`
  - `Topbar` sincroniza `search` → `setSearch` → `q=` na URL automaticamente
  - `modality` está na store e no hook de serialização, mas não há UI de filtro ainda
    (reservado para expansão futura)
- **Motivo**:
  - Permitir bookmarking e compartilhamento de combinações de filtros
  - Suportar navegação back/forward do navegador
  - Garantir que recarregar a página não perca estado de investigação
  - Manter Zustand como single source of truth (URL é reflexo, não origem)
- **Trade-offs**:
  - URL grow com muitos filtros multi-select (aceitável, uso de CSV compacto)
  - `modality` serializável mas sem UI — inerte até ser exposto
  - `agencyType`, `agency`, `state`, `municipality` estão na store mas não são serializados
    na URL (reservados para backend real)
- **QA manual**:
  - `/dashboard` sem query string: filtros vazios ✓
  - `/dashboard?q=test&severity=red,orange`: hidrata corretamente ✓
  - `/alerts?pipelineStatus=detected,enriching&category=contracting`: filtra ✓
  - Back/forward: re-hidrata store corretamente ✓
  - Recarregar: mantém filtros na URL ✓
  - Limpar filtros: URL limpa sem query string ✓
- **Status**: ✅ Implementado — hook, provider, integração em páginas, build validado.

### 2026-04-01: Agent Trail no detalhe do alerta

- **Contexto**: O pipeline automático progride por etapas, mas o operador não tem visibilidade de **como** o sistema chegou ao estado original. Faltava trilha auditável de quais agentes foram executados, quais tools usaram e quais evidências geraram.
- **Decisão**: Adicionar `AgentTrailEntry` em `types/index.ts` com os campos:
  `id, pipelineStage, agentName, agentRole, toolName, executionStatus, startedAt, finishedAt?, summary, evidenceIds[], notes?`.
  - `AgentExecutionStatus`: `'success' | 'warning' | 'failed' | 'skipped'`
  - Mock `MOCK_AGENT_TRAIL_BY_ALERT` em `mocks/index.ts`: 27 entradas para 10 alertas, 4 agentes distintos
  - Componente `AgentTrail` em `features/alerts/components/AgentTrail.tsx`:
    - Timeline vertical com dots por status
    - Card por entrada com agente, tool, etapa, badges de status, timestamps com duração, resumo, notas, evidências
    - Footer com contexto do pipeline atual
  - Integrado em `/alerts/[id]` como seção abaixo de "Estado do Pipeline"
- **Motivo**:
  - Operadores precisam saber quais agentes executaram para confiar no resultado
  - Trail auditável reforça fail closed (quando agente falha, isso é explícito)
  - Prepara integração com backend real de agentes (substituir mock por dados reais)
- **Não inventa provas**: toda entrada referencia `evidenceIds` existentes; sem reasoning livre
- **Status**: ✅ Implementado — tipagem, mock, componente UI, integração na página de detalhe.

### 2026-04-01: Timeline do Alerta — separada do Agent Trail

- **Contexto**: Existia confusão conceitual entre "Agent Trail" (como agentes/pipeline executaram)
  e "Timeline do Alerta" (eventos cronológicos do ciclo de vida do alerta).
  Misturá-los violaria a separação conceitual exigida.
- **Decisão**: Criar `AlertTimelineEventType` com 8 tipos de evento:
  `alert_detected`, `pipeline_started`, `pipeline_stage_changed`, `evidence_linked`,
  `agent_execution_completed`, `insufficient_evidence_flagged`, `ready_for_exposure`, `suppressed`.
  - Interface `AlertTimelineEvent` com `id, alertId, type, timestamp, title, description` +
    opcionais `relatedAgentTrailId, relatedEvidenceIds, resultingPipelineStatus`
  - Mock `MOCK_ALERT_TIMELINE_BY_ALERT` para 10 alertas, coerente com pipeline/trail/evidence
  - Componente `AlertTimeline` integrado em `/alerts/[id]` abaixo do Agent Trail
- **Motivo**:
  - Separar claramente *como* os agentes executaram (*Agent Trail*) de *o que aconteceu* com o alerta (*Timeline*)
  - Permitir auditoria de eventos do ciclo de vida independentemente de execução de agentes
  - Manter UI limpa e conceitualmente correta
- **Não inventa provas**: timeline derivada de pipeline status, trail entries e evidências existentes
- **Status**: ✅ Implementado — tipagem, mocks, componente UI, integração na página de detalhe, documentação atualizada.

### 2026-04-01: Persistência de overrides de PipelineStatus em localStorage

- **Contexto**: Overrides de status de pipeline eram voláteis — recarregar a página ou navegar
  entre rotas descartava mudanças feitas pelo operador na simulação do pipeline. Isso impedia
  validação manual completa e quebrava a experiência de investigação entre sessões.
- **Decisão**: Persistir apenas `overrides` (não mocks base) em `localStorage` via helpers
  `loadOverridesFromStorage()` e `saveOverridesToStorage()` dentro do `useAlertStore`.
  - Key: `smip:alert_overrides`
  - Formato: `Record<string, PipelineStatus>` (ex: `{ "alt_1": "enriching" }`)
  - Ações que persistem: `setStatus`, `advancePipeline`, `flagInsufficientEvidence`,
    `resetStatus` (remove chave), `resetAll` (limpa objeto inteiro)
  - Hidratação: `hydrateAlertStore()` chamado via `useEffect` no `DashboardLayout` (única vez
    no mount). Isso garante que o render inicial no client seja `{ overrides: {} }` (igual ao
    servidor) e evita hydration mismatch; o useEffect então atualiza a store com dados reais.
  - SSR-safe: `typeof window === 'undefined'` guarda `loadOverridesFromStorage`; módulo nunca
    acessa `window` no topo de forma insegura.
  - Fallback: erro de `JSON.parse` ou storage indisponível retorna `{}` silenciosamente.
- **Motivo**:
  - Simular persistência do backend real antes de ter API
  - Permitir QA manual completa (reload, back/forward, reabrir aba = estado preservado)
  - Manter separação clara entre dados canônicos (mocks) e deltas do operador (overrides)
- **Trade-offs**:
  - localStorage é síncrono e limitado a ~5MB — aceitável para um `Record<string, string>`
  - Não persiste timestamp de quando o override foi feito — pode ser adicionado depois
  - Não há URL para overrides (feature separada, decisão futura)
- **Status**: ✅ Implementado — store, helpers, hidratação, build validado.

### 2026-04-01: Padronização de mock dataset — eliminação de fallbacks genéricos

- **Contexto**: 7 dos 10 alertas (`alt_4`–`alt_10`) não possuíam entradas de evidência ou
  regras em `MOCK_EVIDENCE_BY_ALERT` / `MOCK_RULES_BY_ALERT`. O detail page fallback
  para `genericEvidence()` e `genericRules()` mascarava dados incompletos e gerava
  inconsistências cross-document (trail referenciava empresa X, alert apontava empresa Y).
- **Decisão**:
  - Mapear explicitamente `MOCK_EVIDENCE_BY_ALERT` e `MOCK_RULES_BY_ALERT` para todos os 10 alertas
  - Remover `genericEvidence()` e `genericRules()` permanentemente
  - Centralizar definições em `mocks/index.ts` (remover duplicatas locais no detail page)
  - Adicionar interfaces `EvidenceItem` e `RuleHit` em `types/index.ts`
  - Aplicar regra de cross-document consistency: supplier/CNPJ nos alerts devem coincidir
    com `MOCK_AGENT_TRAIL` e `MOCK_TOOL_OUTPUTS`
- **Correções aplicadas**:
  - `alt_9`: supplier `co_1` → `co_3` (Delta Engenharia, coerente com trail/tool)
  - `alt_7`: CNPJ fantasma `99887766000155` → `11223344000177` (Gamma Serv. Médicos)
  - `ev_23`: removido unicode artifact (zero-width space) no título
  - JSDoc block fix: `*` faltante causando `tsc` failure
- **Motivo**:
  - Eliminar camadas ad-hoc que não existiriam em produção
  - Garantir que cada alerta tenha evidência e regras explícitas antes da integração real
  - Reforçar política de centralização sobre duplicação
  - Tornar QA manual confiável (sem dados inventados por fallback)
- **Regras CLAUDE.md aplicadas**:
  - Regra 1 (não inventar dados): correções baseadas em trail/tool existentes, não em suposições
  - Regra 2 (evidência obrigatória): toda afirmação agora tem `evidence_ids` explícitos
  - Regra 4 (separação domínio/LLM): mocks são domínio puro, sem inferência
- **Não introduzido**: nenhuma factory, camada de normalização runtime, ou validador — conforme restrição
- **Status**: ✅ Implementado — types, mocks, detail page, tsc/lint/build validados.
