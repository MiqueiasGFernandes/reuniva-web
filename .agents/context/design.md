# Design e Figma

## Fontes canônicas

- Layouts e componentes de produto: arquivo Figma `74g33Duegs3ce7H4cbiFUD`.
- Fundamentos e convenções gerais de design: arquivo Figma `Z4avDdYoOao08TKmaaXfwO`.
- Para qualquer criação ou alteração de interface, consultar o node de produto aplicável e os fundamentos relacionados antes de escrever código.
- Quando houver divergência tipográfica, os fundamentos gerais em `Z4avDdYoOao08TKmaaXfwO` prevalecem sobre valores locais de um layout.

## Procedimento obrigatório

1. Listar páginas e nodes do arquivo quando o pedido não informar um `node-id`; selecionar somente um node identificado pelo nome e contexto, nunca adivinhar IDs.
2. Obter `get_design_context` do node alvo antes da implementação e usar screenshot e metadados como evidência complementar.
3. Reproduzir componentes, conteúdo, hierarquia, tipografia, cores, espaçamentos, raios, sombras, assets, estados e dimensões responsivas documentadas.
4. Baixar e versionar assets exportados pelo Figma; não depender de URLs temporárias nem redesenhar ícones manualmente.
5. Adaptar o código de referência à stack e aos padrões deste repositório, incluindo Atomic Design, CSS Modules, acessibilidade e hooks customizados.
6. Comparar a implementação renderizada com o node nos viewports relevantes antes de declarar fidelidade visual.

## Autoridade e lacunas

O Figma define apresentação e interação visual; o OpenAPI canônico define dados, autenticação e comportamento de domínio. Não inferir endpoints ou regras a partir da interface. Se o Figma representar uma ação sem suporte contratual ou divergir dos critérios de aceite, registrar a lacuna e não inventar comportamento.

## Evidência atual

- Tela de login: node `10:2`, “Login / Desktop — Identidade Expandida V2”, 1440 × 1024.
- Tipografia geral: arquivo `Z4avDdYoOao08TKmaaXfwO`, node `26:2`, “05 — Tipografia”.

## Convenções tipográficas

- Família única: Manrope variável.
- Pesos autorizados: 400 para leitura, 600 para interface e 700 para hierarquia. Não usar 300, 500 ou 800 no produto.
- Display LG: 52 px / 62 px, peso 700, tracking -1 px; uso em hero e campanhas.
- Heading LG: 36 px / 44 px, peso 700, tracking -0,5 px; uso em títulos de tela.
- Heading MD: 24 px / 32 px, peso 700, tracking -0,25 px.
- Heading SM: 16 px / 24 px, peso 600.
- Body LG: 18 px / 30 px, peso 400.
- Body MD: 16 px / 26 px, peso 400; padrão para leitura e formulários.
- Body SM: 14 px / 22 px, peso 400.
- UI: 14 px / 20 px, peso 600; uso em labels e ações.
- Caption SM: 13 px / 20 px, peso 600, tracking 3%.
- Label SM: 12 px / 16 px, peso 600, tracking 4%.
- Exceções documentadas em componentes específicos podem complementar a escala, mas não introduzir famílias ou pesos novos.

## Movimento e estados interativos

- Usar `300ms` com a curva `cubic-bezier(0.4, 0, 0.2, 1)` como padrão para transições de hover, foco e seleção em controles interativos.
- Aplicar a transição por padrão a `button`, `[role="button"]`, `input`, `select` e `textarea`; estilos locais podem restringir as propriedades quando o componente exigir.
- Animar somente propriedades visuais diretamente afetadas pelo estado, como `background-color`, `border-color`, `box-shadow`, `color`, `opacity`, `outline-color`, `transform` e `accent-color`.
- Reutilizar os tokens globais `--motion-duration-interactive` e `--motion-easing-standard` e zerar a duração quando `prefers-reduced-motion: reduce` estiver ativo.
