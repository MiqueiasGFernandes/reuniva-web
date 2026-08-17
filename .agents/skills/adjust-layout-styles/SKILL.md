---
name: adjust-layout-styles
description: Ajusta layout e estilização do frontend Reuniva com CSS Modules, responsividade, acessibilidade, fidelidade visual e cobertura por testes unitários e E2E. Use ao alterar dimensões, espaçamentos, alinhamento, cores, tipografia, imagens, estados visuais, breakpoints ou a organização dos estilos de páginas e componentes React/Next.js, incluindo regressões visuais e responsivas que precisem de testes automatizados.
---

# Ajustar layout e estilos

## Preparar

1. Ler `../../AGENTS.md` e somente os contextos indicados que forem relevantes.
2. Inspecionar o componente, seus estilos, seus consumidores e os tokens globais antes de editar.
3. Consultar o node aplicável do Figma conforme `../../context/design.md` quando a mudança depender de uma decisão visual não fornecida explicitamente pelo usuário.
4. Delimitar o menor ajuste que atende ao pedido e preservar comportamento, conteúdo e estrutura não relacionados.

## Organizar estilos

Aplicar esta regra obrigatória a todo estilo local:

- Manter cada arquivo de estilização local dentro do diretório do próprio componente que ele estiliza.
- Criar um diretório próprio para o componente quando ele precisar de estilo local e ainda estiver como arquivo avulso.
- Usar, por exemplo, `Brand/Brand.tsx` e `Brand/Brand.module.css`.
- Não colocar estilos exclusivos de um componente em diretórios pais, folhas compartilhadas de página ou arquivos pertencentes a outro componente.
- Compartilhar somente tokens, resets, utilitários genuinamente globais ou estilos comprovadamente reutilizados; manter esses casos em locais globais já definidos pela arquitetura.
- Preferir CSS Modules para escopo local e conservar nomes de classes orientados à função visual.

Ao encontrar estilos locais preexistentes fora do diretório do componente diretamente afetado, co-localizá-los quando isso puder ser feito com um diff seguro e restrito. Não promover uma reorganização ampla de componentes fora do escopo do pedido.

## Ajustar a interface

1. Reutilizar tokens existentes para cores, tipografia, espaçamentos, raios e sombras; não duplicar valores sem necessidade.
2. Preservar a hierarquia visual e evitar medidas rígidas quando o conteúdo ou o viewport puder variar.
3. Usar Grid para relações bidimensionais e Flexbox para fluxos unidimensionais, escolhendo a solução mais simples.
4. Definir dimensões intrínsecas para mídia e preservar proporções para evitar distorção e layout shift.
5. Tratar overflow, quebra de texto, zoom e viewports estreitos sem esconder conteúdo essencial.
6. Manter contraste, foco visível, ordem de leitura e estados interativos perceptíveis sem depender somente de cor.
7. Respeitar `prefers-reduced-motion` ao adicionar movimento e evitar animação sem função clara.
8. Evitar `!important`, seletores frágeis, especificidade excessiva e estilos inline estáticos.
9. Não adicionar dependências nem criar abstrações de estilo para um único uso.

## Cobrir com testes

1. Adicionar ou atualizar testes unitários ou de componente para toda alteração, cobrindo o comportamento público afetado, a semântica acessível, os estados visuais condicionais e as classes relevantes quando elas representarem contrato observável.
2. Adicionar ou atualizar ao menos um cenário E2E para toda alteração, exercitando a página ou jornada afetada em viewport representativo e verificando o resultado perceptível ao usuário.
3. Para mudanças responsivas, cobrir no E2E os viewports em que o comportamento diverge e verificar overflow horizontal, conteúdo essencial visível e controles utilizáveis.
4. Para regressões, escrever primeiro um teste que falhe com o comportamento anterior sempre que viável.
5. Evitar snapshots extensos, comparação pixel a pixel e asserções de valores internos de CSS sem valor de produto. Preferir texto, papéis acessíveis, visibilidade, foco, dimensões relativas, ausência de overflow e conclusão da interação.
6. Reutilizar a infraestrutura Vitest e Cypress existente. Não instalar ferramenta de teste visual ou atualizar snapshots por conveniência sem solicitação explícita.

## Verificar

1. Comparar visualmente o resultado nos viewports relevantes e conferir ausência de regressões ao redor do componente.
2. Testar responsividade, zoom, conteúdo longo, teclado e estados interativos aplicáveis.
3. Executar primeiro os testes unitários ou de componente focados e o cenário Cypress alterado.
4. Executar `npm test` e `npm run e2e:ci`, além dos scripts existentes de tipos e lint; executar build quando a mudança afetar estrutura, rota, renderização ou configuração.
5. Se o ambiente impedir a execução E2E, manter o teste implementado, registrar a causa concreta e não declarar a alteração totalmente verificada.
6. Revisar o diff para confirmar co-localização dos estilos, escopo restrito, ausência de código morto e uso consistente dos tokens.
7. Informar arquivos alterados, testes unitários e E2E adicionados ou atualizados, validações executadas e qualquer diferença visual que dependa de decisão ainda não documentada.
