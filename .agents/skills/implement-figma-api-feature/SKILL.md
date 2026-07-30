---
name: implement-figma-api-feature
description: Implementa funcionalidades do frontend Reuniva a partir de um protótipo ou node do Figma e do contrato OpenAPI canônico do backend MiqueiasGFernandes/reuniva-api. Use quando o pedido fornecer ou referenciar um link do Figma e exigir criar ou alterar páginas, componentes, fluxos, formulários, estados de interface, integração HTTP, Server Actions e testes fiéis ao design e à API.
---

# Implementar feature do Figma e da API

## Preparar

1. Ler `../../AGENTS.md`, todo o contexto por ele exigido e [references/implementation-checklist.md](references/implementation-checklist.md).
2. Inspecionar estrutura, dependências, componentes, tokens, estilos e testes existentes antes de definir o plano.
3. Confirmar que o pedido identifica o arquivo ou node do Figma. Se estiver ausente ou inacessível, solicitar o link ou acesso antes de implementar a interface.
4. Consultar o protótipo com as ferramentas do Figma. Obter contexto do design e captura visual dos nodes relevantes; inspecionar também estados, variantes, componentes, propriedades, tokens e assets disponíveis.
5. Consultar `MiqueiasGFernandes/reuniva-api` pela integração do GitHub, usando a ref indicada pelo usuário ou a revisão corrente de `main`. Ler primeiro `docs/openapi/openapi.yaml` e depois testes ou implementação somente quando o contrato não bastar.
6. Registrar URL e nodes do Figma, ref e SHA do backend e arquivos contratuais consultados.

Não implementar por memória, por uma captura isolada quando o node estiver disponível, nem por inferência de endpoints. Se Figma, OpenAPI e critérios de aceite divergirem em algo observável, registrar a divergência e pedir uma decisão quando ela alterar comportamento.

## Mapear antes de codificar

1. Relacionar cada estado do protótipo aos dados, ações, respostas e erros documentados na API.
2. Separar requisitos visuais, comportamento confirmado, regra de domínio e lacunas.
3. Identificar os níveis de Atomic Design necessários: átomos, moléculas, organismos, templates e páginas. Criar somente níveis justificados pelo uso real.
4. Definir hooks customizados para regras de negócio, validações e comportamento de interface. Manter componentes visuais apresentacionais, recebendo dados e callbacks.
5. Manter transporte em serviços do servidor e mutações em Server Actions quando adequadas. Manter regras puras em funções testáveis chamadas pelos hooks; não levar segredos ou módulos exclusivos do servidor ao cliente.
6. Planejar loading, vazio, erro, sucesso, disabled, responsividade e acessibilidade demonstrados ou necessários ao fluxo.

## Implementar

1. Reutilizar tokens, assets e componentes existentes ou fornecidos pelo Figma antes de criar equivalentes.
2. Implementar o menor fluxo vertical completo, preservando React Server Components e limitando `"use client"` ao menor subtree interativo.
3. Derivar métodos, paths, DTOs, schemas, autenticação, cookies, respostas e erros exclusivamente do contrato consultado.
4. Validar entradas e respostas nas fronteiras. Mapear DTOs para modelos de tela quando suas responsabilidades divergirem.
5. Reproduzir layout, hierarquia, tipografia, espaçamento, cores, assets, estados e comportamento responsivo do protótipo sem sacrificar HTML semântico ou acessibilidade.
6. Adicionar testes na menor camada que prove regras, hooks, integração e comportamento público da interface.

Não adicionar dependência, abstração compartilhada ou estado global apenas para antecipar reutilização.

## Verificar

1. Executar testes focados, tipos, lint e build aplicáveis.
2. Comparar a implementação renderizada com os nodes do Figma nos viewports relevantes. Corrigir diferenças observáveis de composição, medidas, tipografia, cores, estados e responsividade.
3. Conferir novamente as integrações contra o OpenAPI e garantir que mocks e fixtures não criem contrato paralelo.
4. Revisar acessibilidade, limites servidor/cliente, hidratação, cache, segredos, logs e alterações fora do escopo.
5. Informar arquivos alterados, verificações executadas, URL/nodes do Figma, ref/SHA e arquivos do backend usados como evidência, além de divergências ou riscos restantes.

Não declarar fidelidade visual nem compatibilidade com a API sem evidência das duas verificações.
