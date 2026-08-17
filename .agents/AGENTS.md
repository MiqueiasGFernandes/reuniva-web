# Reuniva Web — contexto para agentes

Este repositório contém o frontend da Reuniva. A stack definida é Next.js + React + TypeScript. O projeto ainda está em sua fase inicial; não invente regras de negócio, contratos de API, identidade visual ou decisões de infraestrutura ausentes.

## Ordem de leitura

Leia somente o necessário para a tarefa, nesta ordem:

1. [`context/product.md`](context/product.md): escopo conhecido e decisões pendentes.
2. [`context/design.md`](context/design.md): arquivo Figma canônico e procedimento obrigatório de consulta visual.
3. [`context/backend-api.md`](context/backend-api.md): backend canônico, contrato e procedimento obrigatório de consulta.
4. [`context/architecture.md`](context/architecture.md): arquitetura e limites técnicos.
5. [`context/engineering.md`](context/engineering.md): padrões de código, testes e entrega.
6. A skill aplicável em [`skills/`](skills/).

## Regras obrigatórias

- Use TypeScript estrito e preserve tipagem ponta a ponta; não use `any` para contornar erros.
- Prefira React Server Components. Adicione `"use client"` somente no menor limite que precise de estado, efeitos ou APIs do navegador.
- Organize código por feature, use Atomic Design como padrão para componentes e mantenha regras de negócio em hooks customizados, fora dos componentes visuais.
- Use `74g33Duegs3ce7H4cbiFUD` como fonte dos layouts de produto e `Z4avDdYoOao08TKmaaXfwO` como fonte dos fundamentos gerais; consulte os nodes aplicáveis antes de criar ou alterar interface.
- Use Manrope e somente os pesos 400, 600 e 700 conforme a escala tipográfica versionada em `context/design.md`.
- Valide dados nas fronteiras (formulários, URL, API e variáveis de ambiente).
- Trate loading, vazio, erro e sucesso como estados explícitos da interface.
- Garanta acessibilidade por semântica HTML, teclado, foco visível, nomes acessíveis e mensagens de erro associadas.
- Não exponha segredos ou dados sensíveis no bundle, logs, URLs ou mensagens de erro.
- Não adicione dependências sem verificar se a plataforma ou uma dependência existente já resolve o caso.
- Preserve mudanças do usuário e mantenha o escopo do diff restrito à tarefa.
- Rode as verificações existentes e não alegue sucesso sem evidência.
- Nunca entregue nem considere pronta uma feature enquanto qualquer etapa de `npm run verify:commit` estiver falhando. Ao encontrar uma falha, corrija-a antes da entrega ou interrompa o trabalho e registre o bloqueio; não declare sucesso classificando a falha como preexistente ou fora do escopo.
- Para qualquer tarefa afetada pelo backend, consulte `MiqueiasGFernandes/reuniva-api` na revisão corrente de `main` antes de planejar ou alterar código. O contrato OpenAPI versionado é a fonte canônica da interface HTTP.
- Não invente nem complete por conveniência endpoints, payloads, schemas, códigos de erro, autenticação, autorização, cookies, estados ou regras de domínio. Se as fontes canônicas forem omissas ou divergirem, registre a lacuna e peça uma decisão quando ela bloquear o trabalho.

## Skills locais

- [`adjust-layout-styles`](skills/adjust-layout-styles/SKILL.md): ajustar layout, responsividade e estilização com estilos locais co-localizados por componente.
- [`implement-reuniva-frontend`](skills/implement-reuniva-frontend/SKILL.md): criar ou alterar funcionalidades Next.js/React.
- [`implement-figma-api-feature`](skills/implement-figma-api-feature/SKILL.md): implementar funcionalidades a partir do protótipo do Figma e do contrato OpenAPI canônico.
- [`review-reuniva-frontend`](skills/review-reuniva-frontend/SKILL.md): revisar alterações, bugs, acessibilidade, desempenho e aderência arquitetural.
- [`add-github-workflows`](skills/add-github-workflows/SKILL.md): criar e adaptar workflows do GitHub Actions e a automação entre `feature/*`, `develop` e `main`.
- [`create-local-skill`](skills/create-local-skill/SKILL.md): criar, atualizar e validar skills específicas deste repositório.

Se nenhuma skill se aplicar, siga o contexto compartilhado e os padrões já presentes no código. O código existente prevalece sobre exemplos genéricos, exceto quando contradizer uma regra explícita deste diretório.
