# Motor de risco

## Objetivo

Classificar padrões de risco com base em:

* regras determinísticas;
* evidência documentada;
* relações de entidades;
* contexto temporal.

## Filosofia

O motor de risco é a camada primária de decisão.
LLM não decide severidade final.

## Taxonomia

### Alerta Vermelho

Alto risco com evidência forte e/ou combinação robusta de fatores.

### Alerta Laranja

Risco moderado a moderadamente alto.

### Alerta Amarelo

Indício ou inconsistência inicial.

## Regras iniciais

### `PROC_LOW_COMPETITION_SINGLE_VALID_BID`

Condição:

* menos de 3 participantes
* uma única proposta válida

Peso:

* 5

### `PROC_DIRECT_AWARD_HIGH_VALUE`

Condição:

* contratação direta/dispensa
* alto valor relativo
* justificativa ausente ou fraca

Peso:

* 4

### `PRICE_OVER_150_MARKET_BASELINE`

Condição:

* valor > 150% de baseline comparável

Peso:

* 5

### `PRICE_OVER_120_MARKET_BASELINE`

Condição:

* valor > 120% de baseline comparável

Peso:

* 3

### `CONTRACT_ADDITIVES_OVER_30_PCT`

Condição:

* aditivos recorrentes
* aumento acumulado > 30%

Peso:

* 4

### `PAYMENT_ADVANCE_OVER_50_NO_JUSTIFICATION`

Condição:

* pagamento antecipado > 50%
* sem justificativa documental suficiente

Peso:

* 5

### `NEW_COMPANY_HIGH_VALUE_AWARD`

Condição:

* empresa com <= 1 ano
* contrato > R$ 500 mil

Peso:

* 2

### `DOCUMENTED_DIRECT_OWNERSHIP_CONFLICT`

Condição:

* participação societária documentada
* agente relacionado ao contrato ou fiscalização

Peso:

* 5

## Fórmula inicial de score

```text
alert_score =
  soma(pesos das regras acionadas)
  + bonus de recorrência
  + bonus de convergência entre categorias
  - penalidade por baixa confiança de dado
```

## Thresholds iniciais

```text
0-1   sem alerta relevante
2-4   amarelo
5-8   laranja
9+    vermelho
```

## Ajustes de confiança

Se a evidência for:

* confirmada: multiplicador 1.0
* provável: multiplicador 0.8
* candidata: multiplicador 0.5
* insuficiente: não publicar como alerta de investigação

## Saída obrigatória de uma regra

```json
{
  "rule_code": "PROC_LOW_COMPETITION_SINGLE_VALID_BID",
  "matched": true,
  "weight": 5,
  "evidence_ids": ["ev_123", "ev_124"],
  "source_refs": ["comprasgov:proc:9981"],
  "confidence": "confirmed",
  "explanation": "Processo com menos de 3 participantes e uma única proposta válida.",
  "computed_at": "2026-04-01T12:00:00Z"
}
```

## Política de publicação

### Pode ir ao dashboard

* amarelo, laranja e vermelho com evidência mínima válida

### Exige revisão humana antes de destaque ampliado

* qualquer vermelho;
* qualquer caso com relação pessoa-empresa;
* qualquer caso baseado em parsing frágil;
* qualquer caso com evidência contraditória.

## Explainability

Todo alerta precisa expor:

* score;
* regras acionadas;
* pesos;
* evidências;
* data dos fatos;
* origem;
* confiança;
* revisão humana ou não.

---
