# Produto e escopo do MVP

## Problema

OSCs precisam investigar contratos, licitações, pagamentos e vínculos entre agentes públicos e fornecedores, mas os dados são fragmentados, heterogêneos e frequentemente pouco utilizáveis.

## Usuários principais

### Analista de integridade

Quer encontrar rapidamente casos prioritários.

### Jornalista investigativo

Quer navegar do alerta até a evidência documental.

### Coordenador de OSC

Quer visão consolidada, volume de alertas e priorização por risco.

### Revisor jurídico

Quer ver exatamente quais fatos sustentam a classificação.

## Jobs to be done

1. “Quero ver contratos suspeitos por órgão e período.”
2. “Quero filtrar apenas Judiciário ou Executivo.”
3. “Quero entender por que esse alerta foi gerado.”
4. “Quero ver quem são as empresas e sócios envolvidos.”
5. “Quero separar indício fraco de caso forte.”
6. “Quero exportar um dossiê inicial.”

## MVP funcional

## Tela 1 — Dashboard de alertas

Deve mostrar:

* KPIs principais;
* distribuição por severidade;
* distribuição por poder;
* distribuição por esfera;
* volume por período;
* lista de alertas;
* filtros persistentes.

## Tela 2 — Detalhe do alerta

Deve mostrar:

* resumo do caso;
* severidade;
* score;
* regras acionadas;
* evidências;
* contratos relacionados;
* pagamentos relacionados;
* empresa;
* agentes públicos relacionados;
* grafo básico;
* timeline do caso;
* decisão humana.

## Tela 3 — Exploração de entidades

Páginas para:

* órgão;
* contrato;
* empresa;
* agente público;
* licitação;
* fornecedor.

## Tela 4 — Busca investigativa

Busca por:

* nome de órgão;
* CNPJ;
* número do contrato;
* nome da empresa;
* termo documental.

## Tela 5 — Fila de revisão

Tabela operacional com:

* severidade;
* score;
* categoria;
* última atualização;
* revisor;
* status;
* ação.

## Filtros obrigatórios

### Institucionais

* esfera;
* poder;
* tipo de órgão;
* órgão;
* unidade gestora.

### Temporais

* data de publicação;
* data da contratação;
* data do pagamento;
* período customizado;
* atalhos:

  * 7 dias
  * 30 dias
  * 90 dias
  * ano atual
  * período customizado

### Analíticos

* severidade;
* categoria;
* score mínimo;
* status da revisão;
* confiança;
* modalidade;
* faixa de valor.

### Entidades

* fornecedor;
* CNPJ;
* município;
* UF.

## Não objetivos do MVP

* cobrir todos os municípios do Brasil;
* determinar culpa;
* automatizar denúncia formal;
* inferir parentesco sem base oficial confiável;
* substituir revisão humana.

## Requisitos de UX do MVP

* zero tela vazia sem orientação;
* filtros sempre legíveis;
* cada número agregador deve abrir drill-down;
* cada alerta deve levar à evidência;
* o usuário deve conseguir sair de um número até o PDF ou registro base;
* o sistema deve deixar claro quando o dado é incompleto.

---
