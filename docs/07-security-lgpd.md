# Segurança, LGPD e governança

## Objetivo

Proteger:

* dados públicos agregados sensíveis;
* trilha investigativa;
* integridade do score;
* segredos de infraestrutura;
* reputação da organização.

## Ameaças principais

* vazamento de dados sensíveis agregados;
* manipulação de score;
* prompt injection em trilhas documentais;
* abuso de API;
* exploração de scrapers/OCR;
* publicação prematura de alegações.

## Controles de acesso

### Perfis

* `viewer`
* `analyst`
* `reviewer`
* `admin`
* `system`

### Regras

* viewer não vê PII integral;
* analyst pode abrir evidências;
* reviewer pode confirmar/descartar;
* admin configura fontes, regras e budgets;
* system executa jobs sem acesso humano interativo.

## Segurança de aplicação

* autenticação via SSO ou auth interna com MFA;
* RBAC no backend;
* auditoria de login;
* CSRF protection;
* rate limiting;
* headers de segurança;
* parametrização estrita;
* upload scanning.

## Segurança de infraestrutura

* VPC isolada;
* sub-redes privadas para bancos;
* WAF na borda;
* secrets manager;
* criptografia em repouso;
* TLS;
* backups versionados;
* política de restore testada;
* segregação entre web e workers.

## Segurança dos pipelines frágeis

Scrapers e OCR devem rodar:

* em containers sem privilégios;
* com filesystem efêmero;
* sem acesso amplo à rede interna;
* com allowlist de egress;
* com timeout e limite de memória.

## LGPD

## Princípios operacionais

* minimização;
* necessidade;
* finalidade;
* transparência;
* segurança;
* retenção controlada.

## Regras

* não exibir CPF completo por padrão;
* não exibir endereços residenciais de pessoas físicas por padrão;
* separar dado bruto de dado servido;
* tokenizar identificadores quando o fluxo permitir;
* registrar base legal e finalidade por classe de dado;
* mascarar em exportações padrão.

## Política de retenção

* raw de fontes: retenção longa, com governança;
* outputs de agente: retenção controlada;
* logs sensíveis: retenção curta a média;
* evidências de caso revisado: conforme política jurídica.

## Auditoria

Registrar:

* quem acessou;
* quem exportou;
* quem confirmou alerta;
* qual regra gerou score;
* qual modelo gerou sumário;
* custo e latência do agente;
* versão da regra;
* versão do schema.

## Política de publicação

Nada com risco reputacional alto deve ser “publicado” sem:

* revisão humana;
* evidência suficiente;
* trilha de decisão;
* nota metodológica.

---
