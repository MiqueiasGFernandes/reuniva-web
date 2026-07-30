# Backend e contrato da API

## Fonte canônica

- Repositório: [`MiqueiasGFernandes/reuniva-api`](https://github.com/MiqueiasGFernandes/reuniva-api).
- Branch de referência: `main`.
- Contrato HTTP canônico: [`docs/openapi/openapi.yaml`](https://github.com/MiqueiasGFernandes/reuniva-api/blob/main/docs/openapi/openapi.yaml).
- Contexto operacional: [`README.md`](https://github.com/MiqueiasGFernandes/reuniva-api/blob/main/README.md).
- Modelo de domínio: [`docs/domain/domain-model.puml`](https://github.com/MiqueiasGFernandes/reuniva-api/blob/main/docs/domain/domain-model.puml).
- Modelo de dados: [`docs/database/mer.puml`](https://github.com/MiqueiasGFernandes/reuniva-api/blob/main/docs/database/mer.puml).
- Implementação HTTP e testes são evidência complementar quando o contrato for omisso ou aparentar divergência.

O backend é externo a este checkout. Consultar a revisão corrente pelo MCP do GitHub antes de implementar ou revisar qualquer fluxo que dependa de API, autenticação, autorização ou domínio. Não confiar somente neste resumo, pois ele pode ficar desatualizado.

## Ordem de autoridade

Usar as fontes nesta ordem:

1. contrato OpenAPI versionado na revisão consultada;
2. critérios de aceite ou especificação explicitamente versionados para a tarefa;
3. testes HTTP/de integração do backend;
4. código de apresentação, DTOs e casos de uso do backend;
5. modelos de domínio e de dados;
6. README do backend;
7. contexto local do frontend.

Se duas fontes divergirem, não escolher silenciosamente. Registrar arquivos, ref e commit consultados, explicar a divergência e evitar consolidá-la no frontend até haver uma decisão.

## Procedimento obrigatório

Para uma tarefa afetada pela API:

1. Confirmar acesso ao repositório pelo MCP do GitHub e consultar `main`, salvo se a tarefa indicar outra ref.
2. Ler no OpenAPI apenas os paths, operações, schemas, respostas e security schemes envolvidos.
3. Conferir os testes HTTP/de integração correspondentes quando o comportamento, cookies, headers, autorização ou erros não estiverem totalmente determinados pelo contrato.
4. Tratar respostas como `unknown` na fronteira do frontend e validá-las sem ampliar o contrato.
5. Registrar na entrega o repositório, ref, SHA e arquivos do backend usados como evidência.

Nunca inferir campos, enumerações, permissões, mensagens, códigos de erro ou rotas a partir de nomes de tela. Uma ausência no contrato significa funcionalidade não contratada, não permissão para inventá-la.

## Estado observado em 2026-07-30

Na revisão `2113a7f2e07f9689caaabdff923e995d1f616b15` de `main`, a API se descreve como uma API HTTP para gestão de igrejas e expõe cadastro inicial de igreja, verificação de e-mail, recuperação e alteração de senha, login, renovação e encerramento de sessão, listagem/revogação de sessões, identidade atual e acesso contextualizado por igreja.

O modelo de autenticação observado usa access token Bearer e refresh token opaco rotativo em cookie HttpOnly. Esse parágrafo é apenas um retrato datado para orientação; reler o contrato corrente antes de usar qualquer detalhe em código.
