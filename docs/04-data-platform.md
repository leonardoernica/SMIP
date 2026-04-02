# Plataforma de dados

## Objetivo

Criar uma pipeline confiável para transformar fontes públicas heterogêneas em entidades e eventos utilizáveis pelo motor de risco.

## Zonas de dados

### Raw Zone

Armazena:

* JSON original;
* HTML original;
* PDF original;
* CSV original;
* metadata de ingestão.

Regra:

* imutável;
* nunca sobrescrever;
* versionado por timestamp e fonte.

### Normalized Zone

Armazena:

* entidades canônicas;
* campos padronizados;
* relacionamentos básicos;
* validações.

### Enriched Zone

Armazena:

* vínculos societários;
* relações de contrato;
* features derivadas;
* flags de qualidade.

### Serving Zone

Armazena:

* materializações para frontend;
* agregações;
* índices de busca;
* grafos prontos para consulta.

## Modelo canônico inicial

### `public_agency`

* id
* sphere
* power
* agency_type
* name
* parent_agency_id
* state
* municipality
* source_system
* source_ref
* observed_at

### `public_agent`

* id
* full_name
* role_name
* employment_type
* agency_id
* start_date
* end_date
* source_system
* source_ref
* confidence

### `company`

* id
* legal_name
* trade_name
* cnpj
* registration_status
* opened_at
* source_system
* source_ref

### `company_partner`

* id
* company_id
* partner_name
* partner_role
* ownership_pct
* source_system
* source_ref
* confidence

### `procurement_process`

* id
* process_number
* modality
* object_summary
* agency_id
* published_at
* estimated_value
* source_system
* source_ref

### `contract`

* id
* contract_number
* procurement_process_id
* supplier_company_id
* agency_id
* signed_at
* start_at
* end_at
* total_value
* source_system
* source_ref

### `contract_amendment`

* id
* contract_id
* amendment_number
* signed_at
* delta_value
* delta_pct
* justification_text
* source_system
* source_ref

### `payment`

* id
* contract_id
* supplier_company_id
* paid_at
* amount
* payment_stage
* source_system
* source_ref

### `evidence`

* id
* entity_type
* entity_id
* source_system
* source_ref
* raw_object_path
* extracted_snippet
* extraction_method
* confidence
* observed_at

### `alert`

* id
* entity_type
* entity_id
* severity
* score
* status
* primary_rule_code
* confidence
* created_at
* updated_at

## Índices essenciais

### PostgreSQL

* `company(cnpj)`
* `contract(contract_number, agency_id)`
* `procurement_process(process_number, agency_id)`
* `payment(contract_id, paid_at)`
* `alert(severity, status, updated_at)`
* `public_agency(sphere, power, state, municipality)`

### OpenSearch

* full text de contratos
* justificativas
* editais
* PDFs OCRizados
* snippets indexados

### Neo4j

Nós:

* Agency
* Agent
* Company
* Partner
* Contract
* Payment
* ProcurementProcess
* Address

Relações:

* AUTHORIZES
* INSPECTS
* WON
* PAID_TO
* HAS_PARTNER
* RELATED_TO
* PARTICIPATED_IN
* HAS_ADDRESS

## Qualidade de dados

### Checks obrigatórios

* schema válido;
* campos obrigatórios;
* datas parseáveis;
* valores monetários não negativos;
* CNPJ em formato canônico;
* duplicidade identificada;
* referências de origem presentes.

### Score de qualidade por registro

* `high`
* `medium`
* `low`
* `unprocessable`

### Score de qualidade por fonte

Métricas:

* completude;
* consistência;
* parse rate;
* latência;
* taxa de erro.

## Entity resolution

### Confirmado

* identificador oficial idêntico

### Provável

* alta similaridade + múltiplos atributos concordantes

### Candidato

* similaridade textual isolada

Regras:

* só `confirmado` alimenta automaticamente alertas críticos;
* `provável` exige revisão para certos fluxos;
* `candidato` não sai para frontend público como relação forte.

## OCR e parsing

### Ferramentas

* OCRmyPDF
* Tesseract
* pdfplumber
* Camelot
* Tabula
* Apache Tika

### Política

* PDF nativo: extrair texto primeiro
* PDF escaneado: OCR
* tabela detectada: tentar extração tabular
* falha: encaminhar para revisão técnica

## Orquestração

### Airflow DAGs

* `ingest_federal_ocds`
* `enrich_company_registry`
* `parse_documents`
* `build_serving_tables`
* `recompute_alert_scores`
* `run_llm_qualitative_pass`

---