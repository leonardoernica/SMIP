# Plano de entrega

## Fase 0 — Fundação técnica

Duração alvo: 2 semanas

### Entregas

* monorepo
* CI básico
* Docker Compose
* PostgreSQL
* Redis
* RabbitMQ
* MinIO
* Next.js shell
* FastAPI shell
* auth mínima para ambiente privado

## Fase 1 — Dados federais e dashboard base

Duração alvo: 4 a 6 semanas

### Entregas

* pipeline Compras.gov.br
* esquema canônico
* ingestão raw
* normalização
* primeiras regras
* dashboard com filtros
* tabela de alertas
* detalhe do alerta
* busca básica
* evidências básicas

## Fase 2 — Grafo e revisão

Duração alvo: 3 a 4 semanas

### Entregas

* Neo4j
* páginas de empresa/contrato/agente
* graph view
* timeline
* fila de revisão
* status de revisão
* export de dossiê simples

## Fase 3 — Agentes LLM assistivos

Duração alvo: 2 a 3 semanas

### Entregas

* adapter OpenRouter
* tools internas
* structured outputs
* agents iniciais
* schema validation
* reviewer cético
* budget controls
* logs de custo e latência

## Fase 4 — OCR e expansão documental

Duração alvo: 3 a 4 semanas

### Entregas

* OCR pipeline
* indexação OpenSearch
* evidence drawer melhorado
* parsing tabular
* flags de confiança de extração

## Critérios de aceite por fase

### Fase 1

* dados reais aparecem no dashboard;
* filtros funcionam;
* alerta detalha evidência.

### Fase 2

* grafo navegável;
* fila de revisão operacional.

### Fase 3

* agentes funcionam com tools;
* nenhuma saída sem `evidence_ids`.

### Fase 4

* PDFs relevantes são pesquisáveis;
* OCR falho fica sinalizado.

## Backlog prioritário inicial

1. scaffold do monorepo
2. auth e layout base
3. schema canônico
4. ingestão OCDS
5. endpoints de dashboard
6. grid de alertas
7. detalhe do alerta
8. motor de score v1
9. graph model v1
10. adapter OpenRouter
11. EvidenceExtractorAgent
12. SkepticalReviewerAgent
13. fila de revisão
14. auditoria
15. OCR pipeline

---
