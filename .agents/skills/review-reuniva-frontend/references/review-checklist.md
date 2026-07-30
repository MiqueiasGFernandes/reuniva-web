# Checklist de revisão

## Correção

- Integrações foram comparadas com a revisão aplicável de `MiqueiasGFernandes/reuniva-api`; ref, SHA e arquivos consultados estão registrados.
- Paths, métodos, payloads, respostas, schemas e erros não ampliam nem contradizem o OpenAPI.
- Critérios de aceite e regras existentes são preservados.
- Loading, vazio, erro, sucesso, repetição e concorrência têm comportamento coerente.
- Datas, moeda, locale, timezone, paginação e parâmetros de URL não perdem informação.
- Efeitos possuem cleanup e não capturam estado obsoleto.

## Limites e segurança

- Bearer tokens, refresh cookies, CORS e credenciais seguem os security schemes e comportamentos documentados pelo backend.
- Código cliente não importa módulo servidor nem segredo.
- Entrada, resposta externa e variável de ambiente são validadas na fronteira.
- Autorização ocorre no servidor; a UI não é a barreira de segurança.
- Cache não mistura usuários nem mantém dado sensível ou obsoleto indevidamente.
- HTML não confiável, redirects e URLs não permitem injeção ou destino inseguro.

## React e desempenho

- Componentes seguem Atomic Design, com responsabilidades coerentes ao nível de composição.
- Regras de negócio e comportamento estão em hooks customizados, não misturados à renderização dos componentes visuais.
- `"use client"` não amplia hidratação sem necessidade.
- Renderização não causa loop, waterfall, fetch duplicado ou bundle excessivo.
- Estado tem fonte única; memoização não mascara modelagem incorreta.
- Imagens, fontes, listas e Suspense evitam bloqueio e layout shift evitáveis.

## Acessibilidade e UX

- Estrutura semântica, rótulos, teclado, foco e mensagens funcionam.
- Erros são associados aos campos e feedback assíncrono é perceptível.
- Contraste, redução de movimento, zoom e responsividade não bloqueiam a tarefa.
- A interface não depende apenas de cor, hover ou precisão motora.

## Testes e manutenção

- Testes falham diante da regressão que pretendem cobrir.
- Mocks não removem justamente a integração sob risco.
- Novas abstrações e dependências têm uso real e custo justificado.
- Não há suppressions, logs, flags temporárias ou código morto sem explicação.
