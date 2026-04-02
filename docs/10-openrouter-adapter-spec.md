# Especificação do adapter OpenRouter

## Objetivo

Abstrair:

* modelo;
* provider;
* política de privacidade;
* schema;
* budget;
* retries;
* logs.

## Interface interna

```ts
export type LLMTaskType =
  | "case_intake"
  | "evidence_extraction"
  | "risk_assist"
  | "graph_summary"
  | "narrative"
  | "skeptical_review"
  | "queue_prioritization";

export interface LLMCallInput {
  taskType: LLMTaskType;
  modelProfile: string;
  messages: Array<{ role: "system" | "developer" | "user" | "tool"; content: string }>;
  tools?: unknown[];
  responseSchema?: unknown;
  maxCostUsd: number;
  timeoutMs: number;
  metadata: {
    caseId?: string;
    alertId?: string;
    environment: "dev" | "staging" | "prod";
  };
}

export interface LLMCallOutput<T = unknown> {
  parsed: T | null;
  rawText: string | null;
  model: string;
  provider: string | null;
  tokenUsage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
  costUsd?: number;
  latencyMs: number;
  schemaValid: boolean;
  blockedReason?: string;
}
```

## Perfis de modelo

### `strict-json-low-latency`

Uso:

* classificação curta
* extraction assistida
* roteamento rápido

### `strict-json-high-reasoning`

Uso:

* revisão cética
* consolidação de caso complexo

### `narrative-safe`

Uso:

* explicações curtas com linguagem controlada

## Política de chamada

### Sempre enviar

* system prompt
* developer prompt
* schema estrito
* tools allowlist
* timeout
* metadata de observabilidade

### Nunca enviar

* credenciais internas
* dumps completos desnecessários
* dados não usados na tarefa

## Pós-processamento

* validar schema
* validar semântica
* registrar custo
* registrar provider
* registrar modelo
* persistir output só se válido

## Regras de fallback

* permitido apenas entre providers aprovados;
* nunca trocar para modelo de classe diferente sem perfil equivalente;
* nunca remover schema em fallback.

## Política de dados

Em workloads sensíveis:

* `data_collection = deny`
* preferência por ZDR-compatible providers
* budgets restritos
* logs internos mascarados quando preciso. ([OpenRouter][2])

---
