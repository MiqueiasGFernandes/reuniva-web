# Contexto do produto

## Confirmado

- Produto: Reuniva.
- Repositório: aplicação web frontend.
- Plataforma: Next.js + React, com TypeScript como padrão de implementação.
- Backend canônico: `MiqueiasGFernandes/reuniva-api`; detalhes e protocolo de consulta estão em [`backend-api.md`](backend-api.md).
- Design canônico: arquivo Figma `74g33Duegs3ce7H4cbiFUD`; detalhes e protocolo de consulta estão em [`design.md`](design.md).
- Escopo atualmente documentado pelo backend: gestão de igrejas, com cadastro inicial de igreja e fluxos de identidade, sessão e autorização já contratados no OpenAPI.

## Ainda não definido

Não presuma sem uma especificação, código ou decisão explícita:

- público-alvo, personas e proposta de valor;
- jornadas de frontend e regras de produto que não estejam documentadas pelo backend;
- integrações e origens de dados além de `MiqueiasGFernandes/reuniva-api`;
- idiomas e requisitos de SEO não documentados no Figma;
- analytics, observabilidade, hospedagem e metas de desempenho;
- bibliotecas de UI, formulários, validação, estado, testes ou cliente HTTP.

Quando uma lacuna bloquear uma decisão irreversível ou alterar comportamento de negócio, apresente-a ao usuário. Para decisões locais e reversíveis, escolha a alternativa mais simples compatível com Next.js, registre a suposição na entrega e evite criar abstrações prematuras.

## Fonte de verdade

Use, em ordem:

1. contrato OpenAPI do backend para a interface HTTP;
2. especificações e critérios de aceite versionados;
3. testes automatizados relevantes;
4. implementação vigente nos respectivos repositórios;
5. modelos de domínio e contexto versionado;
6. suposições explicitamente declaradas.

Mantenha este arquivo atualizado quando o produto ganhar definições estáveis. Não copie detalhes que já tenham uma fonte canônica no repositório; prefira criar um link para ela.
