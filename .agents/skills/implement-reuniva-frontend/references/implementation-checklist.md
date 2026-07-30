# Checklist de implementação

Use somente os itens relevantes à mudança.

## Dados e servidor

- Contrato aplicável consultado na revisão corrente de `MiqueiasGFernandes/reuniva-api`, com ref, SHA e arquivos registrados.
- Paths, métodos, payloads, schemas, security schemes, cookies e erros correspondem ao OpenAPI; nenhuma lacuna foi preenchida por invenção.
- Testes HTTP/de integração do backend foram conferidos quando o OpenAPI não determinava todo o comportamento.
- Entrada externa validada antes do uso.
- Autenticação e autorização aplicadas no servidor.
- Erros externos traduzidos para estados seguros e úteis.
- Política de cache/revalidação compatível com a atualidade do dado.
- Requisições independentes paralelizadas; sem chamada do servidor ao próprio Route Handler.
- Fixtures e mocks reproduzem exemplos contratuais e não criam uma API paralela.

## React e Next.js

- Componentes seguem Atomic Design e possuem nível de composição e responsabilidade claros.
- Regras de negócio e comportamento estão segregados em hooks customizados; componentes visuais recebem dados e callbacks.
- Server Component por padrão; `"use client"` no menor limite.
- Props serializáveis cruzando o limite servidor/cliente.
- Sem efeito para estado derivável durante renderização.
- Keys estáveis e estado não duplicado.
- Rotas possuem metadata e boundaries relevantes.
- Navegação, imagem e fonte usam primitivas do Next.js quando aplicável.

## Experiência

- Estados loading, vazio, erro, sucesso e desabilitado cobertos quando aplicáveis.
- Formulário preserva entrada, exibe erro associado e impede submissão duplicada.
- Fluxo funciona com teclado, foco visível, zoom e viewport estreita.
- Texto, nome acessível, contraste e anúncio de feedback estão adequados.
- URLs representam estado compartilhável quando fizer sentido.

## Entrega

- Testes focam comportamento observável e riscos da mudança.
- Tipos, lint, testes e build aplicáveis passam.
- Bundle cliente não recebeu dependência ou código servidor indevido.
- Diff não contém segredo, log temporário, código morto ou mudança alheia.
