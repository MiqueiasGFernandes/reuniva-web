# Reuniva Web

Frontend da Reuniva para gestão de igrejas, construído com Next.js, React e TypeScript.

O contrato HTTP canônico pertence ao repositório
[`MiqueiasGFernandes/reuniva-api`](https://github.com/MiqueiasGFernandes/reuniva-api),
em `docs/openapi/openapi.yaml`. Não modele integrações somente a partir deste README.

## Primeiros passos

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

Copie `.env.example` para `.env.local` e ajuste `REUNIVA_API_URL` quando a API não estiver em
`http://localhost:8000`. Em produção, o padrão é `https://reuniva-api.onrender.com`; configure a
variável no ambiente de deployment somente quando precisar sobrescrever esse endereço.

Configure `NEXT_PUBLIC_TURNSTILE_SITE_KEY` com a sitekey pública do widget Cloudflare Turnstile.
Em produção ela é necessária para login, cadastro e solicitação de recuperação de senha. Ambientes
locais e E2E sem a variável usam somente o token controlado do fake, sem chamar o Cloudflare.

## Deploy no Cloudflare Workers

Este projeto usa OpenNext. Uma build Next.js comum (`npm run build`) gera apenas `.next` e não
produz o Worker esperado em `.open-next/worker.js`.

Em **Workers & Pages > reuniva-web > Settings > Build**, configure:

- Build command: `npm run build:cloudflare`
- Deploy command: `npm run deploy:cloudflare`

O comando de deploy também executa a build OpenNext para permanecer seguro quando for chamado
isoladamente pelo Cloudflare Workers Builds.

## Comandos

```bash
npm run dev        # desenvolvimento
npm run dev:test   # desenvolvimento para E2E, com autopreenchimento de teste
npm run build      # build de produção
npm run start      # servidor de produção
npm run lint       # análise estática
npm run lint:fix   # corrige automaticamente problemas de lint
npm run typecheck  # verificação de tipos
npm test           # testes automatizados
npm run e2e        # testes E2E headless (Next.js e API devem estar executando)
npm run e2e:chrome # testes E2E headless no Chrome
npm run e2e:ci     # inicia ambiente isolado e executa todos os testes E2E
npm run e2e:open   # abre o runner interativo do Cypress
npm run fake:api   # API fake contratual em http://127.0.0.1:8000
npm run verify:commit # lint com correção, build, testes unitários e E2E
```

O Husky executa `npm run verify:commit` no hook `pre-commit`. O E2E isolado remove variáveis de
execução binária herdadas por clientes Git gráficos, usa Chrome headless e reserva temporariamente as
portas `3100` para o Next.js e `8011` para a API fake, encerrando ambos ao concluir.

O botão `Preencher com dados de teste` só é renderizado em `NODE_ENV=test` ou durante
`npm run dev:test`. A proteção bloqueia explicitamente o recurso quando `NODE_ENV=production`.

## API fake para testes

O servidor em [`tests/fakes/reuniva-api-fake-server.ts`](tests/fakes/reuniva-api-fake-server.ts)
reproduz a superfície HTTP do OpenAPI da Reuniva API em memória: cadastro inicial, verificação e
recuperação de e-mail/senha, login, refresh rotativo, logout, sessões, identidade e contexto de
igreja. Cada instância mantém estado isolado e pode usar uma porta dinâmica nos testes.

Execute manualmente com:

```bash
npm run fake:api
```

Altere a porta quando necessário:

```bash
FAKE_API_PORT=8011 npm run fake:api
```

Credenciais verificadas: `admin@reuniva.test` / `SenhaSegura123`. O módulo exporta fixtures,
`reset()`, `login()` e `enqueueResponse()` para preparar cenários contratuais como rate limiting.
O fake existe somente para testes e não substitui o OpenAPI canônico.

## Estrutura

```text
src/
├── app/                    # rotas, layouts, metadata e estilos globais
└── features/
    └── auth/
        ├── actions/        # autenticação no servidor e cookies HttpOnly
        ├── components/     # componentes organizados por Atomic Design
        ├── hooks/          # estado e comportamento do formulário
        ├── schemas/        # validação das entradas
        └── services/       # transporte e validação do contrato da API
```

Diretórios compartilhados ou novas camadas devem ser criados apenas quando houver código que
os justifique. Consulte [`.agents/AGENTS.md`](.agents/AGENTS.md) antes de implementar novas
funcionalidades.
