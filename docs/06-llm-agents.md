# Arquitetura de agentes LLM via OpenRouter

## Princípio

Os agentes existem para gerar **camadas qualitativas e quantitativas auxiliares** em cima dos dados canônicos.

Eles não criam fatos.
Eles não substituem o motor de risco.
Eles não podem publicar nada sem evidência vinculada.

OpenRouter é adequado para este desenho porque suporta tool calling padronizado, structured outputs por JSON Schema, roteamento configurável entre providers e guardrails organizacionais, incluindo allowlists, limites de orçamento e exigência de Zero Data Retention quando disponível. Também há gestão programática de chaves para rotação e segmentação operacional. ([OpenRouter][1])

## Regra de uso

Toda chamada de agente deve:

* passar pelo `LLMAdapter`;
* declarar `task_type`;
* declarar `allowed_tools`;
* declarar `response_schema`;
* declarar `max_cost_usd`;
* declarar `timeout_ms`;
* declarar `routing_policy`;
* declarar `privacy_policy`.

## Conjunto de agentes

## 1. `CaseIntakePlannerAgent`

Função:

* receber um caso bruto;
* decidir quais tools consultar;
* montar plano de investigação assistida.

Entrada:

* `case_id`
* `trigger_type`
* `available_evidence_ids`

Saída:

* plano estruturado
* lista de tools
* ordem sugerida

Não pode:

* classificar fraude;
* gerar narrativa final.

## 2. `EvidenceExtractorAgent`

Função:

* ler documentos e snippets já extraídos;
* identificar fatos candidatos;
* devolver fatos estruturados com referência exata.

Saída:

* `claims[]`
* `evidence_ids[]`
* `source_refs[]`
* `confidence`

Não pode:

* inferir dados ausentes;
* unir entidades por opinião.

## 3. `RiskClassifierAssistantAgent`

Função:

* apoiar a classificação qualitativa de padrões à luz das regras do sistema.

Entrada:

* dados canônicos;
* regras acionadas;
* evidências.

Saída:

* classificação assistiva;
* observações;
* potenciais contradições.

Não pode:

* criar regra nova implicitamente;
* substituir o score do motor de risco.

## 4. `ConflictGraphAnalystAgent`

Função:

* percorrer grafo;
* resumir caminhos curtos relevantes;
* apontar clusters;
* destacar onde a confiança da relação é fraca.

Não pode:

* tratar relação provável como confirmada.

## 5. `NarrativeBuilderAgent`

Função:

* montar texto analítico enxuto para frontend;
* explicar o caso em linguagem controlada.

Saída:

* `summary`
* `what_triggered`
* `why_it_matters`
* `what_is_missing`

Não pode:

* usar adjetivação acusatória;
* omitir incerteza.

## 6. `SkepticalReviewerAgent`

Função:

* atuar como revisor cético;
* tentar derrubar conclusões frágeis;
* apontar lacunas de prova.

Este agente é obrigatório em:

* todo alerta vermelho;
* todo conflito pessoa-empresa;
* todo caso com parsing OCR frágil.

## 7. `ReviewQueuePrioritizerAgent`

Função:

* ordenar fila humana por impacto, força probatória e urgência.

Não pode:

* alterar fatos;
* alterar score-base.

## Tools permitidas

Os agentes não chamam banco diretamente.
Eles usam tools internas controladas.

### `get_case_context`

Retorna:

* metadados do caso
* score
* status
* regras acionadas

### `get_entity_profile`

Retorna:

* órgão
* empresa
* agente
* contrato

### `get_evidence_bundle`

Retorna:

* snippets
* documentos
* campos estruturados
* confiança de extração

### `query_contract_timeline`

Retorna:

* eventos do contrato
* pagamentos
* aditivos
* publicações

### `query_graph_paths`

Retorna:

* caminhos entre entidades
* profundidade
* tipos de relação
* confiança

### `search_documents`

Retorna:

* hits textuais
* trechos
* score textual
* origem

### `get_rule_catalog`

Retorna:

* regras válidas
* pesos
* descrições
* thresholds

### `record_agent_output`

Persistência controlada de:

* saída validada
* token usage
* custo
* modelo
* latência

## JSON Schema obrigatório de saída

```json
{
  "type": "object",
  "additionalProperties": false,
  "properties": {
    "case_id": { "type": "string" },
    "agent_name": { "type": "string" },
    "summary": { "type": "string" },
    "claims": {
      "type": "array",
      "items": {
        "type": "object",
        "additionalProperties": false,
        "properties": {
          "claim_id": { "type": "string" },
          "text": { "type": "string" },
          "claim_type": {
            "type": "string",
            "enum": [
              "fact",
              "pattern",
              "contradiction",
              "missing_evidence",
              "hypothesis"
            ]
          },
          "confidence": {
            "type": "string",
            "enum": [
              "confirmed",
              "probable",
              "candidate",
              "insufficient_evidence"
            ]
          },
          "evidence_ids": {
            "type": "array",
            "items": { "type": "string" }
          },
          "source_refs": {
            "type": "array",
            "items": { "type": "string" }
          }
        },
        "required": [
          "claim_id",
          "text",
          "claim_type",
          "confidence",
          "evidence_ids",
          "source_refs"
        ]
      }
    },
    "blocked_reasons": {
      "type": "array",
      "items": { "type": "string" }
    }
  },
  "required": [
    "case_id",
    "agent_name",
    "summary",
    "claims",
    "blocked_reasons"
  ]
}
```

## Política de prompts

### System prompt base

```text
Você é um agente do SMIP.
Você não pode inventar fatos, vínculos, datas, valores, parentescos, pagamentos ou justificativas.
Você só pode usar dados obtidos pelas tools autorizadas.
Toda afirmação deve carregar evidence_ids e source_refs.
Quando a evidência não for suficiente, classifique como insufficient_evidence.
Hipótese nunca pode ser emitida como fato.
Não use linguagem acusatória.
```

### Developer prompt base

```text
Seu papel é auxiliar investigação humana.
Você deve responder exclusivamente no JSON Schema informado.
Não adicione campos.
Não produza texto fora do schema.
Quando houver conflito entre duas evidências, destaque a contradição.
Quando uma conclusão depender de inferência forte, bloqueie a conclusão.
```

## Política de modelos e roteamento

### Produção

* allowlist de poucos modelos auditados;
* `require_parameters = true`;
* `allow_fallbacks = true` apenas entre provedores aprovados;
* `data_collection = deny` quando a tarefa envolver dados sensíveis;
* preferência por endpoints compatíveis com ZDR para workloads sensíveis. ([OpenRouter][2])

### Chaves

* chave separada por ambiente;
* chave separada por workload sensível;
* rotação programada;
* budgets por serviço e por time. ([OpenRouter][3])

### SDK

Como o SDK TypeScript está em beta, o caminho preferido do core é:

* usar adapter HTTP próprio;
* encapsular modelos, providers e schemas;
* permitir troca futura sem reescrever o domínio. ([OpenRouter][4])

## Guardrails de alucinação

### Regra 1

Sem `evidence_ids`, a claim é rejeitada.

### Regra 2

Se `claim_type = fact`, `confidence` não pode ser `candidate`.

### Regra 3

Se houver `probable` ou `candidate`, a UI deve mostrar isso claramente.

### Regra 4

Agente não pode citar fonte externa não registrada via tool.

### Regra 5

Toda saída passa por:

* schema validation;
* post-validator semântico;
* revisor cético para classes sensíveis.

## Pós-validação semântica

Após o agente responder:

1. validar JSON;
2. garantir que cada `evidence_id` existe;
3. garantir que `source_ref` é rastreável;
4. proibir claims duplicadas;
5. rejeitar claims com texto absoluto sem prova;
6. armazenar custo, latência e modelo.

---
