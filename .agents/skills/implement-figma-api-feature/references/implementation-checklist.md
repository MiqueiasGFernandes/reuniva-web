# Checklist Figma + API

Use somente os itens relevantes à funcionalidade.

## Evidências

- URL, arquivo e nodes relevantes do Figma registrados.
- Contexto estruturado e capturas dos estados relevantes inspecionados.
- Ref, SHA e arquivos consultados em `MiqueiasGFernandes/reuniva-api` registrados.
- Requisitos visuais e operações da API mapeados; divergências não foram preenchidas por suposição.

## Design e arquitetura

- Atomic Design aplicado com responsabilidades claras e sem abstrações vazias.
- Componentes visuais são apresentacionais; regras e comportamento estão em hooks customizados.
- I/O permanece em serviços ou Server Actions; código exclusivo do servidor não entrou no bundle cliente.
- Tokens, componentes e assets existentes ou do Figma foram reutilizados quando adequados.
- Layout, tipografia, espaçamento, cores, estados e viewports relevantes correspondem ao protótipo.

## Contrato e comportamento

- Paths, métodos, DTOs, autenticação, cookies, respostas e erros correspondem ao OpenAPI.
- Entradas e respostas externas são validadas nas fronteiras.
- Loading, vazio, erro, sucesso e submissão repetida possuem comportamento coerente.
- Mocks e fixtures reproduzem o contrato canônico e não inventam uma API paralela.

## Qualidade

- HTML semântico, nomes acessíveis, teclado, foco, contraste, zoom e responsividade foram verificados.
- Testes cobrem regras, hooks, integração e interações conforme o risco.
- Testes focados, tipos, lint e build aplicáveis passam.
- Comparação visual foi feita com a implementação renderizada, não apenas por leitura do código.
- Diff não contém segredos, logs temporários, código morto ou alterações alheias.
