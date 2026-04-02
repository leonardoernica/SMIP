# Sistema de UX e UI

## Objetivo da interface

A interface do SMIP deve favorecer:

* leitura comparativa;
* triagem rápida;
* navegação entre entidades;
* confiança no sistema;
* interpretação cuidadosa de achados.

A interface não deve parecer sensacionalista.
Ela deve parecer forense, densa e confiável.

## Princípios de design

1. **Densidade com clareza**
   Mostrar muito sem poluir.

2. **Explicação antes de destaque**
   Alerta importante vem com motivo visível.

3. **Uma tela, múltiplos níveis**
   Resumo, drill-down e evidência sem perder contexto.

4. **Textos moderados**
   Nada de copy alarmista.

5. **Cores sem exagero**
   Vermelho representa severidade, não culpa.

## Arquitetura de informação

### Navegação principal

* Dashboard
* Alertas
* Contratos
* Empresas
* Agentes
* Grafo
* Busca
* Revisão
* Administração

### Navegação contextual

Dentro de um alerta:

* Visão geral
* Evidências
* Regras
* Documentos
* Relações
* Timeline
* Histórico de revisão

## Layout base

### Desktop

Estrutura em 3 colunas quando necessário:

* coluna 1: filtros;
* coluna 2: tabela/lista principal;
* coluna 3: painel contextual.

### Tablet

* filtros recolhíveis;
* tabela principal;
* painel lateral em drawer.

### Mobile

O MVP pode ser responsivo, mas a prioridade é desktop.

## Padrões visuais

### Tipografia

* Fonte primária: Inter
* Títulos: 600–700
* Corpo: 400–500
* Tabelas: 13px a 14px
* Labels secundários: 12px

### Espaçamento

* grid base de 8px
* cards compactos
* tabelas com linhas densas
* whitespace moderado

### Bordas e elevação

* borda sutil;
* sombra leve apenas em overlays;
* nada de skeuomorphism.

## Paleta semântica

### Severidade

* Vermelho: alerta crítico
* Laranja: alerta relevante
* Amarelo: indício

### Estados neutros

* Azul: informação
* Verde: revisado/confirmado documentalmente
* Cinza: insuficiência de dados ou arquivado

### Regra de acessibilidade

Toda severidade deve ser acompanhada por:

* label textual;
* ícone;
* tooltip.

## Componentes obrigatórios

### 1. Filter Sidebar

Com:

* grupos expansíveis;
* multiselect;
* chips ativos;
* botão “limpar”;
* botão “salvar visão”.

### 2. KPI Cards

Devem exibir:

* valor;
* variação temporal;
* tooltip metodológica;
* clique para drill-down.

### 3. Alerts Data Grid

Colunas mínimas:

* severidade;
* score;
* categoria;
* órgão;
* fornecedor;
* valor;
* período;
* status;
* updated_at.

### 4. Evidence Drawer

Ao abrir um alerta:

* mostra trechos relevantes;
* mostra documento original;
* mostra campo fonte;
* mostra confiança.

### 5. Graph Panel

* nós clicáveis;
* legenda;
* filtros por tipo de relação;
* profundidade controlável;
* indicação explícita de relação confirmada ou provável.

### 6. Timeline

* publicação;
* contratação;
* aditivos;
* pagamentos;
* revisões;
* alertas recalculados.

## Padrões de interação

### Hover

Somente para complemento, nunca para conteúdo essencial.

### Click

O clique no alerta abre:

* resumo;
* evidências;
* relações;
* histórico.

### Loading

Usar skeletons compactos em tabelas e cards.

### Empty state

Mostrar:

* motivo;
* filtros ativos;
* ação sugerida.

### Error state

Mostrar:

* falha;
* escopo impactado;
* opção de recarregar;
* referência técnica resumida.

## Rótulos de confiança

Todo bloco qualitativo precisa mostrar uma badge:

* Confirmado documentalmente
* Provável
* Candidato
* Evidência insuficiente

## Conteúdo textual padrão

### Nunca usar

* “corrupção comprovada”
* “fraude confirmada” sem validação formal
* “empresa fantasma” sem nota metodológica e evidência mínima

### Usar

* “indício”
* “inconsistência”
* “alerta”
* “padrão de risco”
* “requer revisão”

## Design tokens iniciais

```json
{
  "radius": {
    "sm": 6,
    "md": 10,
    "lg": 14
  },
  "spacing": {
    "1": 4,
    "2": 8,
    "3": 12,
    "4": 16,
    "5": 20,
    "6": 24
  },
  "font": {
    "xs": 12,
    "sm": 13,
    "md": 14,
    "lg": 16,
    "xl": 20,
    "2xl": 24
  }
}
```

## Padrão de páginas

### Dashboard

* header fixo
* filtros laterais
* 4 a 6 KPIs
* 2 gráficos
* tabela de alertas

### Alert Detail

* header com severidade e score
* cards de contexto
* abas
* evidence drawer
* graph tab

### Entity Page

* summary card
* métricas relacionadas
* alertas relacionados
* timeline
* documentos

---
