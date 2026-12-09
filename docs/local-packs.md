# Importação de packs MUGEN

A seleção circular e sua interface não foram modificadas. Durante uma partida,
abra **Packs MUGEN**, selecione o lutador e escolha uma pasta de personagem
já extraída. Escolha o DEF de personagem e clique em **Importar pasta**.
O DEF determina os arquivos SFF v1 (PCX) e AIR; se houver SND, as amostras
WAV são extraídas e podem ser ouvidas e associadas a um evento de combate.
A importação manual SFF + AIR também permanece disponível.

As animações são reproduzidas preservando durações, offsets, loops e flips.
Ações podem ser mapeadas com JSON; se uma ação não estiver completa, usa-se
o idle importado em vez da arte antiga daquele lutador.
O motor atual continua a calcular comandos, dano e colisões; não é um
interpretador CNS/CMD e não aceita SFF v2. Arquivos ficam apenas no navegador
durante a sessão; são perdidos após recarregar a página.

Cenários PNG/JPG/WebP e músicas/efeitos em formatos de áudio compatíveis
com o navegador também podem ser carregados localmente.

Use apenas arquivos cuja licença ou autorização permita a reutilização.
O repositório é público e não inclui packs de terceiros sem permissão.
O elenco padrão permanece disponível enquanto não há substitutos autorizados.

Recursos CC0 incorporados anteriormente: música de batalha, efeitos de espada
e impacto e cenário de floresta; consulte assets/cc0/CREDITS.md.
A pesquisa de personagens está em docs/mugen-character-research.md.

Testes: `node --test tests/local-packs.test.js`.
