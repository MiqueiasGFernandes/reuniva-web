# Engenharia e qualidade

## Código

- Use nomes orientados ao domínio e funções pequenas, com uma responsabilidade observável.
- Prefira composição, funções puras e dependências explícitas.
- Modele estados impossíveis para que não sejam representáveis com unions discriminadas e tipos específicos.
- Evite booleanos ambíguos, coerções implícitas, efeitos para derivar estado e duplicação de fonte de verdade.
- Comentários devem explicar contexto ou decisão, não narrar o código.
- Siga o formatador, linter, aliases e convenções existentes assim que forem configurados.

## UI e acessibilidade

- Comece por HTML semântico; use ARIA apenas para completar semântica ausente.
- Todo controle deve ter rótulo, estado e feedback acessíveis.
- Mantenha ordem de foco previsível, interação por teclado e foco visível.
- Não comunique significado apenas por cor. Respeite contraste, zoom, redução de movimento e layouts responsivos.
- Preserve o valor digitado quando uma submissão falhar e leve o foco ao erro quando isso ajudar a correção.
- Evite layout shift e forneça dimensões ou placeholders apropriados para mídia e conteúdo assíncrono.

## Testes

Use a menor camada que prove o comportamento:

- testes unitários para regras puras, schemas e mapeamentos;
- testes de componente para interação, estados e acessibilidade;
- testes de integração para fronteiras servidor/API;
- testes E2E para jornadas críticas, não para cobrir cada variação visual.

Teste comportamento público, não detalhes internos. Inclua casos feliz, inválido, vazio e erro quando relevantes. Para regressões, escreva um teste que falhe antes da correção sempre que viável.

## Dependências e configuração

Antes de instalar um pacote, verifique manutenção, licença, peso no cliente, compatibilidade com React/Next.js, segurança e se o benefício supera a complexidade. Use versões compatíveis com o manifesto e lockfile; não escolha versões por memória.

Valide variáveis de ambiente na inicialização e mantenha um exemplo sem segredos quando o projeto adotar configuração externa.

## Pronto para entrega

Uma alteração está pronta quando:

- satisfaz os critérios de aceite sem ampliar o escopo;
- possui estados de UI, acessibilidade e responsividade adequados;
- cobre lógica e riscos relevantes com testes;
- passa pelos comandos disponíveis de tipos, lint, testes e build;
- não inclui logs temporários, segredos, código morto ou suppressions sem justificativa;
- atualiza documentação e este contexto quando uma decisão estável mudou.
