# SMIP — Sistema de Monitoramento de Integridade Pública

## Visão geral

O SMIP é uma plataforma investigativa para monitoramento de integridade pública no Brasil.

O objetivo do sistema não é “provar corrupção automaticamente”. O objetivo é:

* consolidar dados públicos heterogêneos;
* detectar padrões de risco;
* explicar por que um alerta foi gerado;
* oferecer a OSCs uma interface operacional para triagem, análise e documentação de casos.

O MVP deve ser um **dashboard interativo** com:

* filtros institucionais;
* filtros temporais;
* filtros geográficos;
* filtros por severidade;
* filtros por categoria de indício;
* lista e exploração de achados;
* visualização de evidências;
* exploração de vínculos em grafo;
* explicação auditável do motor de risco.

## Princípios de produto

1. **Evidência antes de narrativa**
   Nenhuma conclusão é exibida sem documento, registro ou relação rastreável.

2. **Hipótese não é fato**
   O sistema gera indícios, não sentenças.

3. **Explicabilidade por padrão**
   Todo alerta mostra regras acionadas, fontes, campos, datas e nível de confiança.

4. **Humano no loop**
   Alertas críticos exigem revisão humana antes de exposição pública ampliada.

5. **Fonte heterogênea, UI consistente**
   O backend lida com caos; o frontend não pode parecer caótico.

## Escopo do MVP

### Entradas prioritárias

* Compras.gov.br com OCDS
* Receita Federal PJ
* Portal da Transparência / fontes federais acessíveis para agentes públicos
* Dados contextuais mínimos de território e período

### Achados prioritários

* baixa concorrência;
* dispensa/contratação direta sensível;
* sobrepreço por comparação;
* aditivos excessivos;
* pagamento antecipado suspeito;
* empresa muito recente em contrato alto;
* conflito societário documentável;
* padrões de cluster empresarial suspeito.

### Filtros do MVP

* esfera: federal, estadual, municipal;
* poder: executivo, legislativo, judiciário;
* tipo de órgão: ministério, autarquia, fundação, empresa estatal, tribunal, prefeitura, câmara, assembleia, secretaria;
* UF;
* município;
* órgão;
* período de publicação;
* período de assinatura;
* período de pagamento;
* severidade: vermelho, laranja, amarelo;
* categoria do alerta;
* status da revisão: novo, em análise, confirmado, descartado, arquivado;
* faixa de valor;
* modalidade de contratação;
* fornecedor;
* CNPJ;
* situação do contrato.

## Arquitetura resumida

Fluxo principal:

`Fontes -> Ingestão -> Normalização -> Enriquecimento -> Data Store -> Risk Engine -> Agentes LLM -> API -> Dashboard`

## Stack resumida

### Frontend

* Next.js
* React
* TypeScript
* Tailwind CSS
* TanStack Query
* Zustand
* Cytoscape.js
* ECharts
* MapLibre GL

### Backend

* Python
* FastAPI
* Pydantic
* SQLAlchemy
* Celery ou workers dedicados
* Redis
* RabbitMQ

### Dados

* PostgreSQL
* PostGIS
* TimescaleDB
* Neo4j
* OpenSearch
* S3/MinIO

### Orquestração

* Airflow
* dbt
* Great Expectations

### Infra

* Docker
* Kubernetes a partir da fase 2
* Terraform
* GitHub Actions

## Pastas do projeto

```text
smip/
  apps/
    web/
    api/
    worker-ingestion/
    worker-ocr/
    worker-risk/
    worker-agents/
  packages/
    ui/
    config/
    schemas/
    llm-contracts/
    domain/
  infra/
    terraform/
    k8s/
    docker/
  docs/
    01-product-mvp.md
    02-ux-ui-system.md
    03-architecture.md
    04-data-platform.md
    05-risk-engine.md
    06-llm-agents.md
    07-security-lgpd.md
    08-api-contracts.md
    09-delivery-plan.md
  CLAUDE.md
```

## Definição de pronto do MVP

O MVP está pronto quando:

* o dashboard carrega dados reais de fontes federais;
* o usuário consegue filtrar por poder, esfera, órgão e tempo;
* o usuário consegue abrir um alerta e ver evidências;
* o usuário consegue navegar do alerta para contrato, empresa, agente e documentos;
* o sistema consegue gerar score e severidade;
* o sistema registra trilha de auditoria;
* os agentes LLM só produzem saídas estruturadas e rastreáveis;
* não existe geração de texto analítico sem `evidence_ids`.

---
