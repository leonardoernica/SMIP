# Arquitetura do sistema

## Estilo arquitetural

### Escolha

Monólito modular no core + serviços de job especializados.

## Motivo

O principal desafio do SMIP não é tráfego social massivo.
O principal desafio é:

* heterogeneidade de fonte;
* pipelines frágeis;
* qualidade de dado;
* rastreabilidade.

Por isso:

* o **core web/api** deve ser centralizado;
* a **ingestão, OCR, scoring e agentes** devem ser isolados em workers.

## Visão C4 — Contexto

### Usuários

* analistas
* jornalistas
* revisores
* administradores

### Sistemas externos

* Compras.gov.br
* Receita Federal PJ
* portais de transparência
* fontes contextuais
* OpenRouter

### Sistema SMIP

* web app
* API
* data platform
* risk engine
* agent orchestration

## Visão C4 — Containers

### 1. `apps/web`

Responsável por:

* dashboard;
* navegação;
* busca;
* revisão;
* visualização de grafo.

### 2. `apps/api`

Responsável por:

* autenticação;
* filtros;
* endpoints;
* queries agregadas;
* detalhe de entidades;
* gestão de alertas;
* trilha de revisão.

### 3. `apps/worker-ingestion`

Responsável por:

* coleta de dados;
* adaptação por fonte;
* persistência raw;
* eventos de ingestão.

### 4. `apps/worker-ocr`

Responsável por:

* OCR;
* parsing de PDF;
* extração tabular;
* indexação documental.

### 5. `apps/worker-risk`

Responsável por:

* cálculo de features;
* execução de regras;
* cálculo de score;
* classificação.

### 6. `apps/worker-agents`

Responsável por:

* chamadas OpenRouter;
* tool execution supervisionada;
* sumarização com evidência;
* classificação assistida;
* QA cético.

### 7. `data stores`

* PostgreSQL
* Neo4j
* OpenSearch
* Redis
* RabbitMQ
* S3/MinIO

## Fluxo operacional

### Ingestão

1. fonte disponível
2. conector coleta
3. raw armazenado
4. evento emitido

### Normalização

1. parser específico
2. schema canônico
3. validação
4. persistência relacional

### Enriquecimento

1. resolver empresas
2. resolver sócios
3. vincular contratos
4. gerar relações

### Scoring

1. derivar features
2. aplicar regras
3. registrar score
4. classificar severidade

### Agentes

1. receber caso e evidências
2. chamar tools do backend
3. devolver JSON estrito
4. armazenar saída auxiliar
5. nunca sobrescrever score ou fatos canônicos

## Estratégia por ambiente

### Desenvolvimento

* Docker Compose
* bancos locais
* MinIO local
* seeds controlados

### Staging

* cluster compartilhado
* dados mascarados quando necessário
* tracing ativo
* budget reduzido de LLM

### Produção

* Kubernetes
* secret manager
* object storage gerenciado
* WAF
* backups automáticos
* observabilidade completa

## Padrões de módulos no backend

```text
api/
  auth/
  alerts/
  contracts/
  entities/
  evidence/
  review/
  search/
  metrics/
  admin/

domain/
  alerts/
  contracts/
  entities/
  evidence/
  scoring/
  review/

services/
  ingestion/
  normalization/
  enrichment/
  graph/
  llm/
```

## Decisões arquiteturais

### ADR-001

Frontend em Next.js com TypeScript.

### ADR-002

Backend principal em FastAPI.

### ADR-003

Risco e scoring em serviço separado do API layer.

### ADR-004

OpenRouter encapsulado por adapter interno.

### ADR-005

Saída de agente somente via JSON Schema estrito.

### ADR-006

Relações de grafo exigem fonte e confiança.

### ADR-007

PDF e OCR em pipeline separado e sandboxado.

### ADR-008

PostgreSQL como system of record.

---
