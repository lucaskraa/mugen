# Jump Mugen • Arcade 14

A primeira meta reúne 40 lutadores distintos e 59 arenas. As seis formas selecionáveis usam os próprios atlas e listas de ações. Elas ficam fora da contagem de lutadores e dos sorteios de torneio.

## Comandos

Em pé, sem atacar, no chão e fora de bloqueio ou recuperação, use **T** no P1, **7** no P2 ou **Forma** no painel de toque do P1. Tomar um golpe interrompe a transição. A mudança vale até o fim do round. O seletor de forma aparece junto aos retratos antes de uma partida comum.

| Lutador | Forma | Transição no combate |
|---|---|---|
| Goku | Super Saiyajin | 141 quadros |
| Byakuya | Senbonzakura Kageyoshi | 11 quadros, sem evento sonoro identificado |
| Ichigo | Tensa Zangetsu | 150 quadros |
| Naruto | Modo Sábio sem capa | 120 quadros |
| Aizen | Hōgyoku | 37 quadros |
| Vegeta | Super Saiyajin | Somente na seleção |

Entraram Asta, Bakugo, Ay, Bad (Metal Bat), Camus, Chiyo, Choji, Cooler, Dabi, Cell Perfeito, Barba Negra, Genos, Dio, Yusuke e Gon. Bruno, Danzo, Jotaro e Hiei ficaram em revisão por problemas de alcance, camadas ou ações curtas.

## O que foi verificado

- A conversão lê a lista de exibição dos SWFs, matrizes, símbolos aninhados, eventos StartSound, nomes de ações e áreas de ataque. O catálogo usa o arquivo e o startFrame de fighter.xml. O lote desta revisão reconverte seis bases e inclui seis formas e quinze lutadores novos. Os outros dezenove mantêm pacotes anteriores.
- Goku solta três disparos independentes do símbolo 197 nos quadros 6, 18 e 28. A animação de impacto começa na colisão. O feixe do super usa as camadas do lutador. Para especiais e supers com marcadores nos novos pacotes, a colisão é limitada pelas camadas desenhadas naquele instante.
- A continuação do super neutro de Byakuya tem 122 quadros. Removemos a máscara verde do Bankai, movemos a aura de Ay para trás do corpo e mantivemos a última pose válida de Asta durante a recuperação que continha sprites de Naruto. A derrota de Gon termina antes da longa faixa vazia e dos sprites de teste.
- O teste de navegador [arcade14.cjs](arcade14.cjs) usa os controles normais. Confere a troca de forma, posição, direção, vida e energia e exige um ataque com dano após cada troca. A luta local contra Ace vai até o nocaute com comandos de P1 e P2 parado. [review.cjs](review.cjs) complementa a partida com testes controlados nas duas direções, contra alvos de três tamanhos, incluindo erros esperados por altura ou alcance. [controls.cjs](controls.cjs) exercita multitoque e cancelamento em Chromium com emulação móvel. Sem Android físico.
- Capturas da execução local em [celular](evidence14/goku-start.png), [após a transformação](evidence14/goku_ssj.png), [disparos](evidence14/volley.png), [feixe](evidence14/beam.png), [Super Saiyajin](evidence14/ssj.png) e [fim da luta](evidence14/win.png).

## Limites técnicos

A conversão não executa a máquina virtual ActionScript. Ainda faltam chamadas dinâmicas de áudio, invocações, Stands autônomos e projéteis dirigidos por scripts. Velocidades, recuo, custo, regras de ativação e dano são adaptações web. O combo do Naruto em Modo Sábio usa o lançamento do terceiro golpe para alcançar o clone no quarto. As caixas são retangulares e ainda há ataques sem marcadores que usam limites das imagens. A revisão visual usou amostras de sequências. Ela não certifica cada quadro de cada luta. Não foi medida a taxa de quadros em aparelho físico.

Continuam parciais os supers de Chopper (113/433 e 180/237) e o super para baixo de Deidara Edo (234/290). Há trechos com sprites de teste, repetições de fundo e comandos sem imagem. Não adicionamos esses trechos como golpes. A trilha web e a importação local continuam disponíveis. Não foram incluídas músicas de anime externas.

## Reprodução

O Pages usa pacotes pré-convertidos em arcade14, com verificação SHA-256 em merge14.py. Para reexportar em uma pasta de trabalho separada com Python, Pillow e NumPy, coloque os SWFs em swfs e os recursos fighter.xml, effect.swf e face.zip em orig. Aponte CONVERTER para a pasta converter deste repositório.

```sh
set -e
mkdir -p out packs
export PYTHONPATH="$CONVERTER"
python -c 'from pack import base,forms,add; from export import export; [export(i) for i in base+forms+add]'
python "$CONVERTER/fx.py"
python "$CONVERTER/pack.py"
python "$CONVERTER/split.py"
```

Revise os índices de sprites de clean antes de substituir os pacotes se a ordem de exportação mudar. Os testes de combate rodam antes do deploy em web-first.yml.

## Revisão de máscaras e golpes aéreos

A captura de [Ichigo em Bankai](evidence14/ichigo_bankai.png) foi refeita após a correção do recorte das faixas de sprites. O conversor passou a interpretar janelas retangulares de clipDepth em quatro linhas do elenco. Um teste rejeita a faixa inteira em poses comuns do Bankai. A recuperação dessa forma termina depois da primeira sequência de 20 quadros. A continuação alternativa está preservada na galeria. Os especiais aéreos de Ichigo em Bankai, Byakuya em Bankai e Chiyo agora juntam as seções consecutivas das respectivas timelines (35, 30 e 19 quadros).

Testes locais complementares com entradas de teclado confirmaram a interrupção da transformação de Goku por dano e o Bankai do segundo jogador. Foram concluídas lutas contra a CPU com Asta contra Bakugo, Genos contra Dio e Gon contra Ay. Esses confrontos não medem o equilíbrio de todo o elenco.
