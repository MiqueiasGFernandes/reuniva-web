---
name: add-github-workflows
description: Cria, adapta e revisa workflows do GitHub Actions para o Reuniva Web, incluindo validação de branches feature, gates de qualidade, build e abertura automática de pull requests entre feature, develop e main. Use ao adicionar ou alterar arquivos em .github/workflows, automatizar o fluxo de branches ou alinhar a CI deste frontend à lógica do repositório MiqueiasGFernandes/reuniva-api.
---

# Adicionar workflows GitHub

## Preparar

1. Ler `../../AGENTS.md` e `../../context/engineering.md`.
2. Inspecionar `package.json`, o lockfile, arquivos de runtime e os workflows existentes. Usar somente comandos e versões sustentados pelo repositório.
3. Quando o pedido mencionar alinhamento com o backend, consultar via GitHub a revisão corrente de `main` em `MiqueiasGFernandes/reuniva-api` e ler os arquivos aplicáveis de `.github/workflows/`. Registrar ref, SHA e arquivos consultados.
4. Separar a lógica reutilizável dos detalhes da stack. Preservar eventos, filtros de branch, dependências entre jobs, permissões mínimas, concorrência e prevenção de PR duplicado; adaptar instalação, build e testes ao frontend.

## Implementar

1. Manter workflows em `.github/workflows/` com nomes e jobs explícitos.
2. Fixar actions de terceiros por SHA completo e anotar a versão correspondente.
3. Configurar `permissions` no menor escopo: `contents: read` por padrão e `pull-requests: write` apenas no job que cria PR.
4. Configurar `concurrency` e `cancel-in-progress` quando execuções obsoletas puderem ser descartadas.
5. Instalar dependências com `npm ci` e cache baseado no lockfile. Não alterar dependências nem gerar um lockfile dentro da CI.
6. Executar os gates já definidos pelo projeto. Não inventar cobertura, publicação, secrets, ambientes ou imagens de container ausentes.
7. Condicionar a criação automática de PR ao sucesso de todos os jobs obrigatórios e verificar antes se já existe PR aberto com a mesma origem e destino.
8. Manter valores derivados do contexto do GitHub em `env` e citar variáveis no shell.

## Verificar

1. Validar sintaxe e estrutura com `actionlint` quando disponível; caso contrário, usar um parser YAML compatível e revisão estrutural.
2. Executar localmente os comandos invocados pelos workflows, na medida em que o ambiente permitir.
3. Revisar permissões, expressões `if`, eventos, branches, `needs`, timeouts e SHAs das actions.
4. Revisar o diff e informar arquivos alterados, comandos executados e limitações. Quando houver comparação com o backend, informar também ref, SHA e arquivos usados como referência.

Não publicar, criar branches ou modificar configurações do repositório remoto sem solicitação explícita.
