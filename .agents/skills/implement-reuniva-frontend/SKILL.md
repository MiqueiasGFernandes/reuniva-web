---
name: implement-reuniva-frontend
description: Implementa e altera funcionalidades do frontend Reuniva com Next.js, React e TypeScript, incluindo rotas, páginas, componentes, formulários, consumo do backend MiqueiasGFernandes/reuniva-api, Server Actions, estados de interface e testes. Use ao criar uma feature, corrigir um bug com mudança de código, integrar dados ou evoluir comportamento e UI neste repositório.
---

# Implementar frontend Reuniva

## Preparar

1. Ler `../../AGENTS.md` e os arquivos de contexto que ele direcionar, incluindo `../../context/backend-api.md` quando a tarefa tocar API, autenticação, autorização ou domínio.
2. Inspecionar manifesto, lockfile, configuração, estrutura e testes existentes antes de escolher bibliotecas ou padrões.
3. Localizar a especificação e os critérios de aceite. Separar fatos de suposições e não inventar regra de negócio.
4. Para tarefas afetadas pelo backend, consultar via MCP do GitHub a revisão corrente de `main` em `MiqueiasGFernandes/reuniva-api`; ler o trecho aplicável de `docs/openapi/openapi.yaml` e, se necessário, testes e implementação correspondentes.
5. Anotar ref, SHA e arquivos consultados. Se houver ausência ou divergência contratual que altere comportamento, não preencher a lacuna por inferência.
6. Ler [`references/implementation-checklist.md`](references/implementation-checklist.md).

## Implementar

1. Delimitar o menor fluxo vertical que entrega o comportamento.
2. Modelar tipos, estados e validação das fronteiras antes de conectar a UI.
3. Estruturar componentes com Atomic Design e mantê-los apresentacionais; segregar regras de negócio e comportamento em hooks customizados, mantendo I/O em serviços ou Server Actions e criando o menor limite cliente possível.
4. Implementar estados de carregamento, vazio, erro e sucesso que realmente se apliquem.
5. Construir acessibilidade e responsividade durante a implementação.
6. Adicionar testes na camada mais baixa capaz de provar o comportamento e uma regressão para bugs quando viável.

Não adicionar uma biblioteca, abstração compartilhada ou store global apenas para antecipar uso futuro. Não substituir convenções existentes sem necessidade demonstrável.

## Verificar

1. Executar primeiro os testes focados.
2. Executar scripts existentes de tipos, lint e testes; executar build para mudanças estruturais, de rota, renderização ou configuração.
3. Revisar o diff em busca de código acidental, segredos, logs, hidratação desnecessária e alterações fora do escopo.
4. Informar arquivos alterados, decisões, verificações executadas e qualquer risco ou lacuna não resolvida.
5. Quando houver dependência do backend, informar também repositório, ref, SHA e arquivos usados como evidência contratual.

Se o projeto ainda não tiver ferramentas de teste ou lint, não inventar comandos nem declarar que passaram. Registrar a ausência e configurar ferramentas somente quando isso fizer parte do pedido ou for indispensável à entrega.
