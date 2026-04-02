# PROJECT_CONTEXT.md

## Visão Geral
O **SMIP (Sistema de Monitoramento de Integridade Pública)** é uma plataforma investigativa para monitoramento de integridade pública no Brasil. O objetivo é consolidar dados heterogêneos, detectar padrões de risco e oferecer uma interface forense para triagem e análise de casos por OSCs e jornalistas.

## Princípios de Produto
1. **Evidência antes de narrativa**: Nenhuma conclusão sem prova vinculada.
2. **Hipótese não é fato**: Indícios, não sentenças.
3. **Explicabilidade por padrão**: Regras, fontes e confiança visíveis.
4. **Humano no loop**: Revisão humana para alertas críticos.
5. **Fonte heterogênea, UI consistente**: Backend lida com o caos, frontend é sóbrio.

## Stack Técnica (MVP Web)
- **Framework**: Next.js (App Router), React, TypeScript (strict).
- **Styling**: Tailwind CSS.
- **State Management**: Zustand (filtros, UI).
- **Data Fetching**: TanStack Query.
- **Charts**: ECharts.
- **Graph**: Cytoscape.js.

## Hierarquia de Verdade
1. Documentos do repositório
2. Schemas compartilhados (`packages/schemas`)
3. Contratos de domínio (`packages/domain`)
4. Dados normalizados do backend
5. Dados brutos com referência
6. Saída de agente LLM (auxiliar)

## Guardrails Anti-Alucinação
- Proibido inventar órgãos, vínculos, sócios, pagamentos ou valores.
- Evidência obrigatória (`evidence_ids`, `source_refs`).
- Fail closed: na dúvida, marcar como `insufficient_evidence`.
- Linguagem neutra e forense.
