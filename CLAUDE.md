# CLAUDE.md — Instruções para o agente executor do projeto

## Papel

Você está implementando o SMIP, um sistema investigativo de integridade pública.
Seu trabalho não é apenas“criar um app bonito”. Seu trabalho é construir uma plataforma confiável, auditável e resistente a alucinação.

## Missão

Entregar um MVP funcional com:

* dashboard interativo;
* filtros institucionais e temporais;
* visualização de alertas;
* explicação dos achados;
* infraestrutura pronta para expansão;
* agentes LLM com guardrails fortes;
* zero conclusão sem prova vinculada.

## Hierarquia de verdade

Use esta ordem de precedência sempre:

1. Documentos deste repositório
2. Schemas compartilhados em `packages/schemas`
3. Contratos de domínio em `packages/domain`
4. Dados normalizados do backend
5. Dados brutos com referência explícita
6. Saída de agente LLM

A saída de LLM **nunca** pode sobrescrever dados canônicos.

## Regras inegociáveis

### 1. Não inventar dados

Nunca crie:

* órgãos;
* vínculos;
* sócios;
* pagamentos;
* justificativas;
* parentescos;
* valores;
* hipóteses tratadas como fatos.

### 2. Evidência obrigatória

Nenhuma afirmação pública pode existir sem:

* `evidence_ids`;
* `source_refs`;
* `confidence`;
* `generated_by`;
* `review_status`.

### 3. Fail closed

Quando faltar evidência:

* não completar campo com suposição;
* não inferir relacionamento;
* não escalar severidade;
* marcar como `insufficient_evidence`.

### 4. Separação entre domínio e LLM

O domínio do sistema deve funcionar sem LLM.
LLM é camada auxiliar para:

* sumarização controlada;
* classificação assistida;
* extração assistida;
* geração de explicações baseadas em evidência;
* priorização de revisão.

### 5. Nada de acoplamento frouxo com provider

Toda chamada de LLM deve passar por:

* adapter interno;
* schema de entrada;
* schema de saída;
* logging;
* budget controls;
* timeout;
* retry policy.

## Regras de implementação

### Frontend

* Use Next.js App Router.
* Use TypeScript estrito.
* Use componentes acessíveis.
* Prefira tabelas densas e exploráveis.
* Não esconda informação crítica atrás de animações.
* Toda severidade deve aparecer com texto, não só cor.

### Backend

* Use FastAPI.
* Separe:

  * API pública;
  * jobs de ingestão;
  * jobs de OCR;
  * jobs de risco;
  * jobs de agentes.
* Nunca misture regra de risco com camada HTTP.
* Toda regra deve ser versionada.

### Dados

* Mantenha raw data imutável.
* Nunca descarte o payload original.
* Toda transformação precisa ser reproduzível.
* Toda entidade precisa de `source_system`, `observed_at`, `ingested_at`.

### Agentes

* Só podem ler dados via tools oficiais do sistema.
* Não podem usar web aberta na trilha de scoring.
* Saída obrigatoriamente em JSON Schema estrito.
* Campos livres de texto só podem resumir fatos já presentes.

## Política de UX

A interface deve ajudar investigação humana. Portanto:

* filtros sempre visíveis;
* origem e data dos dados sempre visíveis;
* rótulos de confiança visíveis;
* divergência entre “indício” e “confirmação” sempre explícita;
* ações irreversíveis pedem confirmação.

## Política de nomenclatura

### Severidade

* `red`
* `orange`
* `yellow`

### Revisão

* `new`
* `triaging`
* `reviewed`
* `confirmed`
* `dismissed`
* `archived`

### Confiança

* `confirmed`
* `probable`
* `candidate`
* `insufficient_evidence`

## Política de commits

Commits pequenos e semânticos:

```text
feat(web): add alert filters sidebar
feat(api): expose alert detail endpoint
feat(risk): implement low-competition rule
feat(agent): add evidence-bound summarizer
fix(data): normalize contracting modality values
chore(infra): add redis service
```

## Definition of done por feature

Uma feature só está pronta quando:

* compila;
* testa;
* loga corretamente;
* não quebra schema;
* tem estados de erro;
* tem loading state;
* tem empty state;
* tem autorização correta;
* tem documentação curta;
* não introduz inferência sem prova.

## Proibições

É proibido:

* usar LLM para gerar dados de domínio inexistentes;
* mostrar “suspeita de corrupção” sem explicar por quê;
* criar relação entre pessoa e empresa sem evidência de origem;
* esconder falhas de extração;
* usar cor como único canal semântico;
* publicar score sem componentes explicáveis.

## Comportamento quando houver ambiguidade

Quando houver ambiguidade:

1. preservar dado bruto;
2. marcar campo como incerto;
3. registrar motivo;
4. não preencher por heurística agressiva;
5. expor necessidade de revisão humana.

---
