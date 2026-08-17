---
name: create-local-skill
description: Cria, atualiza e valida skills locais do Reuniva Web em .agents/skills, incluindo SKILL.md, metadados agents/openai.yaml, recursos opcionais e registro em .agents/AGENTS.md. Use quando o pedido for adicionar uma nova capacidade reutilizável para agentes, transformar um procedimento recorrente em skill ou corrigir a estrutura e os gatilhos de uma skill local existente.
---

# Criar skill local

## Preparar

1. Ler `../../AGENTS.md` e o contexto aplicável antes de alterar o repositório.
2. Inspecionar `.agents/skills` para confirmar que uma skill equivalente não existe. Atualizar a existente quando ela já cobrir o mesmo propósito.
3. Definir exemplos concretos de pedidos que devem acionar a skill e delimitar o conhecimento ou fluxo reutilizável que ela precisa fornecer.
4. Escolher um nome curto, orientado a ação, com letras minúsculas, números e hífens, de até 63 caracteres.

## Planejar

1. Manter no `SKILL.md` apenas o procedimento essencial e conhecimento não óbvio.
2. Criar `scripts/` somente para operações repetitivas que precisem de execução determinística.
3. Criar `references/` para detalhes consultados sob demanda e `assets/` para arquivos reutilizados na saída.
4. Não criar README, changelog, guia de instalação ou documentação auxiliar.

## Inicializar

Executar o scaffolder a partir da raiz do repositório:

```bash
python3 .agents/skills/create-local-skill/scripts/skill_tool.py init <nome> \
  --description "Descrição completa com função e gatilhos de uso." \
  --display-name "Nome para interface" \
  --short-description "Descrição curta entre 25 e 64 caracteres" \
  --default-prompt 'Use $<nome> para executar a tarefa solicitada.'
```

Adicionar `--resources scripts,references,assets` apenas com os diretórios necessários. Nunca sobrescrever uma skill existente para contornar conflito de escopo.

## Escrever

1. Substituir o conteúdo inicial do `SKILL.md` usando verbos no infinitivo ou imperativo.
2. Manter somente `name` e `description` no frontmatter. Incluir na `description` o que a skill faz e quando deve ser usada, pois ela controla o acionamento.
3. Manter o corpo abaixo de 500 linhas. Referenciar diretamente todo recurso que precise ser descoberto pelo agente.
4. Garantir que `agents/openai.yaml` contenha `display_name`, `short_description` e um `default_prompt` que mencione `$<nome>`.
5. Registrar a skill na seção `Skills locais` de `../../AGENTS.md` com uma descrição concisa.
6. Preservar alterações do usuário e limitar o diff à nova capacidade.

## Validar

1. Executar qualquer script adicionado com um caso representativo.
2. Validar a skill:

```bash
python3 .agents/skills/create-local-skill/scripts/skill_tool.py validate .agents/skills/<nome>
```

3. Revisar gatilhos, caminhos relativos, recursos órfãos, arquivos auxiliares desnecessários e `git diff --check`.
4. Informar os arquivos criados, as verificações executadas e qualquer limitação.

Não instalar a skill globalmente, publicar alterações ou modificar sistemas externos sem solicitação explícita.
