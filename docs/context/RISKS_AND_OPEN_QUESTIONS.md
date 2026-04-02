# RISKS_AND_OPEN_QUESTIONS.md

## Riscos Identificados
1. **Dados Mocks vs Reais**: Risco de os mocks divergirem significativamente da estrutura final do backend, exigindo refatoração.
2. **Complexidade do Grafo**: Cytoscape.js pode exigir customização significativa para atender à densidade de informação desejada.
3. **Responsividade**: O foco é Desktop, mas a usabilidade em Tablet pode ser um desafio se não for planejada.

## Questões em Aberto
1. **Autenticação**: Como será o fluxo inicial de auth no frontend para o MVP? (Usaremos placeholder por enquanto).
2. **Performance de Filtros**: Como garantir performance em filtros complexos no frontend com muitos dados mockados?
3. **Integração OpenRouter**: Definição final dos endpoints de proxy no backend para as chamadas de agentes.
