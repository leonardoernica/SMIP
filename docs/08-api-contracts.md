# Contratos de API

## Convenções

### Base

`/api/v1`

### Formato

* JSON
* UTC em ISO 8601
* paginação cursor-based quando necessário

### Envelope padrão

```json
{
  "data": {},
  "meta": {
    "request_id": "req_123",
    "generated_at": "2026-04-01T12:00:00Z"
  },
  "error": null
}
```

## `GET /alerts`

### Query params

* `sphere`
* `power`
* `agency_type`
* `agency_id`
* `state`
* `municipality`
* `severity`
* `category`
* `status`
* `review_status`
* `date_field`
* `date_from`
* `date_to`
* `min_score`
* `max_score`
* `supplier_name`
* `cnpj`
* `contract_modality`
* `value_min`
* `value_max`
* `page`
* `page_size`
* `sort`

### Response

```json
{
  "data": [
    {
      "id": "alt_001",
      "severity": "red",
      "score": 10,
      "category": "low_competition",
      "title": "Baixa concorrência com proposta única",
      "agency": {
        "id": "ag_1",
        "name": "Órgão Exemplo",
        "power": "executive",
        "sphere": "federal"
      },
      "supplier": {
        "id": "co_1",
        "name": "Fornecedor Exemplo",
        "cnpj_masked": "12.***.***/0001-**"
      },
      "contract": {
        "id": "ct_1",
        "number": "123/2026",
        "value": 1800000
      },
      "status": "new",
      "updated_at": "2026-04-01T12:00:00Z"
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "page_size": 25
  },
  "error": null
}
```

## `GET /alerts/:id`

```json
{
  "data": {
    "id": "alt_001",
    "severity": "red",
    "score": 10,
    "category": "low_competition",
    "summary": "Processo com baixa concorrência e proposta única.",
    "review_status": "triaging",
    "rules": [
      {
        "rule_code": "PROC_LOW_COMPETITION_SINGLE_VALID_BID",
        "weight": 5,
        "confidence": "confirmed",
        "evidence_ids": ["ev_1", "ev_2"]
      }
    ],
    "evidence": [
      {
        "id": "ev_1",
        "source_ref": "comprasgov:proc:9981",
        "snippet": "Apenas uma proposta válida foi aceita...",
        "confidence": "confirmed"
      }
    ],
    "entities": {
      "agency_id": "ag_1",
      "supplier_id": "co_1",
      "contract_id": "ct_1"
    }
  },
  "meta": {},
  "error": null
}
```

## `GET /dashboard/summary`

```json
{
  "data": {
    "kpis": {
      "total_alerts": 1342,
      "red_alerts": 83,
      "orange_alerts": 341,
      "yellow_alerts": 918
    },
    "by_power": [
      { "power": "executive", "count": 800 },
      { "power": "judiciary", "count": 110 },
      { "power": "legislative", "count": 190 }
    ],
    "by_severity": [
      { "severity": "red", "count": 83 },
      { "severity": "orange", "count": 341 },
      { "severity": "yellow", "count": 918 }
    ],
    "timeseries": [
      { "date": "2026-03-01", "count": 22 },
      { "date": "2026-03-02", "count": 18 }
    ]
  },
  "meta": {},
  "error": null
}
```

## `GET /entities/company/:id`

Retorna:

* dados cadastrais
* contratos relacionados
* alertas relacionados
* sócios
* timeline
* graph summary

## `GET /graph/case/:id`

Retorna:

* nodes
* edges
* confidence
* source refs

## `POST /review/alerts/:id/decision`

```json
{
  "decision": "confirmed",
  "comment": "Evidência suficiente para manter o alerta em destaque interno."
}
```

## `POST /agents/run`

Endpoint interno apenas.

```json
{
  "task_type": "case_narrative",
  "case_id": "case_123",
  "agent_name": "NarrativeBuilderAgent",
  "allowed_tools": [
    "get_case_context",
    "get_evidence_bundle",
    "query_graph_paths"
  ]
}
```

---
