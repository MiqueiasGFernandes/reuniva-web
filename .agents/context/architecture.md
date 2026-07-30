# Arquitetura frontend

## Direção padrão

Adote Next.js com App Router e TypeScript estrito, salvo decisão versionada em contrário. Use renderização no servidor como padrão e mova interatividade para componentes cliente pequenos e próximos da folha da árvore.

Adote Atomic Design como padrão de arquitetura de componentes. Classifique componentes visuais pela responsabilidade e nível de composição — átomos, moléculas, organismos, templates e páginas — sem transformar a classificação em pastas vazias ou abstrações sem uso real. Componentes devem permanecer predominantemente apresentacionais: recebem dados e callbacks por propriedades, renderizam a interface e delegam comportamento.

Segregue regras de negócio e comportamento de interface em hooks customizados, com nomes iniciados por `use`. Os hooks coordenam estado, validações, ações e regras da feature; componentes atômicos não devem conhecer essas decisões. Mantenha I/O em serviços ou Server Actions e regras puras em funções testáveis, chamadas pelos hooks quando aplicável, para não acoplar domínio a React nem mover segredos ou código exclusivo do servidor para o cliente.

## Estrutura sugerida

Crie diretórios apenas quando houver código que os justifique:

```text
src/
├── app/                    # rotas, layouts, metadata e boundaries
├── features/<feature>/     # comportamento e UI específica da feature
│   ├── components/         # atoms, molecules, organisms, templates e pages da feature
│   ├── hooks/              # regras de negócio e comportamento de interface
│   ├── actions/
│   ├── schemas/
│   ├── services/
│   └── tests/
├── components/ui/          # componentes atômicos realmente compartilhados
├── lib/                    # infraestrutura e integrações transversais
├── config/                 # configuração validada
└── styles/                 # estilos globais e tokens
```

Coloque componentes, tipos e utilitários próximos de seu uso. Promova-os para uma pasta compartilhada somente após existir reutilização real e semântica estável. Não crie arquivos-barrel se eles ocultarem dependências ou introduzirem ciclos.

## Limites e fluxo de dados

- Páginas e componentes de rota compõem os níveis atômicos; hooks customizados orquestram regras e comportamento; componentes visuais apresentam e disparam callbacks; serviços encapsulam I/O.
- Server Components podem buscar dados diretamente na camada de serviço. Não crie Route Handlers para o frontend chamar a si próprio sem necessidade real.
- Use Server Actions para mutações quando adequadas ao produto e ao modelo de segurança. Valide entrada e autorização no servidor.
- Trate respostas externas como `unknown` até validá-las. Mapeie DTOs para modelos de tela quando os formatos divergirem.
- Mantenha estado na URL para filtros, busca, paginação e abas compartilháveis. Use estado local para interação efêmera.
- Adote estado global somente quando vários ramos independentes precisarem do mesmo estado cliente.
- Use `loading.tsx`, `error.tsx`, `not-found.tsx` e Suspense de forma intencional.

## Integração com o backend

- Seguir [`backend-api.md`](backend-api.md) antes de modelar qualquer integração.
- Derivar paths, métodos, DTOs, security schemes, respostas e erros do OpenAPI corrente de `MiqueiasGFernandes/reuniva-api`; não reconstruí-los por memória.
- Encapsular o transporte em serviços do servidor e manter DTOs externos separados dos modelos de tela quando suas responsabilidades divergirem.
- Preservar credenciais e cookies conforme o contrato. Não mover access ou refresh tokens para armazenamento cliente sem uma decisão arquitetural explícita e compatível com o backend.
- Não criar mocks que passem a funcionar como um contrato paralelo. Fixtures devem reproduzir casos documentados no OpenAPI ou nos testes do backend e indicar sua origem.

## Segurança e privacidade

- Somente variáveis `NEXT_PUBLIC_*` podem chegar ao navegador, e nunca devem conter segredos.
- Não confie em ocultação visual para autorização.
- Escape ou sanitize conteúdo não confiável antes de renderizar HTML.
- Evite armazenar tokens sensíveis em `localStorage`; prefira cookies seguros gerenciados no servidor quando o modelo de autenticação permitir.
- Reduza dados pessoais em logs, telemetria e cache; defina explicitamente quando uma resposta não puder ser armazenada.

## Desempenho

- Evite hidratação desnecessária e grandes dependências cliente.
- Use `next/image`, `next/font`, metadata e APIs de navegação do Next.js quando aplicáveis.
- Paralelize buscas independentes e evite waterfalls.
- Escolha cache e revalidação conforme a atualidade exigida pelos dados; não aplique uma política global por conveniência.
- Meça antes de introduzir memoização manual ou otimizações complexas.
