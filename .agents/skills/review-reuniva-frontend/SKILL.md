---
name: review-reuniva-frontend
description: Revisa alterações e implementações do frontend Reuniva em Next.js e TypeScript, inclusive aderência ao contrato do backend MiqueiasGFernandes/reuniva-api, quanto a bugs, regressões, arquitetura, segurança, acessibilidade, desempenho e testes. Use em pedidos de code review, auditoria técnica, investigação de qualidade ou validação antes de merge.
---

# Revisar frontend Reuniva

## Obter evidência

1. Ler `../../AGENTS.md`, o contexto relevante e [`references/review-checklist.md`](references/review-checklist.md).
2. Identificar o escopo por diff, arquivos indicados ou branch base. Preservar mudanças não relacionadas.
3. Ler o código em contexto, incluindo chamadores, tipos, contratos, configuração e testes.
4. Quando o diff tocar API, autenticação, autorização ou domínio, consultar via MCP do GitHub `MiqueiasGFernandes/reuniva-api` na ref aplicável, começando pelo OpenAPI corrente e conferindo testes/implementação quando necessário. Registrar ref, SHA e arquivos consultados.
5. Executar verificações focadas quando forem seguras e úteis. Não alterar código em um pedido somente de revisão.

## Avaliar

Priorizar comportamento incorreto e risco concreto. Rastrear o fluxo completo entre entrada, servidor, hooks customizados, estado, renderização e interação. Verificar especialmente a aderência dos componentes ao Atomic Design, a segregação das regras de negócio em hooks, limites servidor/cliente, validação, autorização, cache, concorrência, acessibilidade e estados de falha.

Não reportar preferência estética como defeito. Não presumir requisito ausente. Quando algo depender de contexto não disponível, registrar como pergunta ou risco condicional, não como constatação.

Considerar defeito qualquer divergência observável entre a integração e o contrato canônico. Não recomendar endpoints, campos, códigos de erro ou regras que não existam nas fontes do backend.

## Relatar

Ordenar achados por severidade. Para cada achado:

- indicar arquivo e linha;
- descrever o comportamento observável e o cenário que o dispara;
- explicar o impacto;
- sugerir a menor direção de correção, sem reescrever a solução inteira.

Depois dos achados, listar dúvidas e riscos residuais. Se não houver achados, dizer explicitamente e mencionar lacunas de validação, como testes não executados. Manter resumo curto; os achados são o resultado principal.
