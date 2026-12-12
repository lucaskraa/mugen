# Jump Mugen • revisão 13

Base auditada em 12/12/2026, main a417ae5. O HTML de produção correspondia ao pacote montado por web-first.yml. Os outros workflows de publicação não escutam pushes normais para main. A versão é montada com merge-expansion.py e os fontes de motion. Os arquivos Flash originais ficam fora da distribuição web.

## Inventário

- fighter1–4.7z contêm 61, 62, 79 e 64 entradas SWF. kakashi_dms e kakashi_ng se repetem nos lotes 2 e 3 com mesmo tamanho e CRC. Os 264 nomes únicos cobrem as 308 entradas de fighter.xml. A diferença inclui múltiplos startFrame. O arquivo separado de assistências não entra nessa conta.
- source-audit.json registra hash, tamanho, FPS e contagem de tags de nível superior. Reproduza com audit-swf.py sobre os SWFs extraídos. Onze streams CWS não chegam ao fim do zlib apesar de fornecerem o comprimento declarado. O analisador não achou a tag final de muzan.swf. Investigar antes de converter. As contagens não comprovam sprites ou scripts funcionais.
- Leitura de launch.swf e effect.swf encontrou respectivamente 8 e 30 sons, com 71 DefineSprite no segundo. Verificação de CRC dos seis ZIPs de mapas, rostos, fontes, sons, fz e configuração sem falhas.
- 25 lutadores disponíveis, 746 registros de ação e 59 arenas. Nenhum novo lutador liberado. Asta e os outros candidatos ainda precisam de atlas, eventos, caixas, áudio e validação individual.

## Alterações e validação

- Removida a margem invisível de cinco pixels do ataque. Marcadores SWF têm prioridade. Na ausência deles a região frontal de cada camada é testada separadamente. A caixa vulnerável usa a largura da pose neutra, com limite. Essas caixas são aproximações retangulares e podem incluir pixels transparentes. Azul indica vulnerabilidade, amarelo indica empurrão e vermelho indica golpe. As janelas sem dados aparecem como traços no treino.
- A simulação roda a 60 Hz. Pausas no impacto de 1 a 3 passos, defesa de 140 ms e cancelamento de sequência a partir de 150 ms com confirmação de 50 ms são adaptações. Os tempos originais de exibição não foram reamostrados. O passo manual avança 1/60 de segundo. As quatro dificuldades ajustam os intervalos de decisão, guarda e resposta da CPU.
- O carregamento só expõe os dois lutadores depois de preparar o primeiro plano. Isso corrige a perda do comando inicial observada com Tanjiro em Ichiraku Ramen.
- review.cjs percorre 25.253 tempos de quadro nos atlas, verifica limites, 96 ataques nas sequências, variantes próximas, ausência de dano distante e recuperação aérea. A inspeção é programática e não valida a fidelidade visual de cada quadro.
- controls.cjs cobre áudio local, filtro, edição, persistência, guarda, passo, dois toques simultâneos, cancelamento e geometria em sete resoluções. Chromium com emulação de toque. Android físico e controle externo pendentes.
- tournament.cjs cobre chaves de 4/8/16/32, sorteio, retomada e seis nocautes em uma chave de quatro até o campeão. Melhor de cinco testada na configuração. O torneio usa dois jogadores no teclado. As posições de controle são salvas por resolução. As músicas locais só duram a sessão.
- smoke.cjs testa os 25 em combate, dois lados do teclado, dash, golpe, especial, super, sons, mapas, pausa e revanche. A publicação depende da aprovação dos testes.

## Limitações abertas

- Chopper ainda tem 113/433 tempos nos supers neutro e superior e 180/237 no inferior. Deidara tem 234/290 no inferior e a continuação aérea por script está ausente. O neutro de Byakuya usa a variante superior.
- Byakuya, Goku, Ichigo, Naruto e Aizen têm registro transform sem mapeamento completo de destino, comandos, voz e retorno. O rótulo isolado não habilita um botão. Nenhuma transformação, assistência ou invocação nova foi liberada.
- Ainda faltam entidades independentes para projéteis controlados por ActionScript, animações aninhadas de cenários, análise visual dos efeitos originais, seleção circular, equipes, sobrevivência e campanha. Não há medição sustentada de 60 FPS em Android.
- As faixas inclusas são alternativas do projeto. Não foram incorporadas músicas comerciais de anime.

### Ajuste de aproximação

No ensaio adicional de 1.350 ataques contra Chopper, Goku e Crocodile, nos dois sentidos, a separação fixa de 45 unidades deixava 22 golpes fora de alcance. A nova meia largura da caixa de empurrão é o menor valor entre 22,5 e 25% da altura renderizada. A regra é aplicada também à aproximação da CPU, ao passo do combo e à visualização do treino. Com as caixas encostadas, houve 1.346 acertos e quatro golpes altos sem contato. O especial inferior e o super superior de Ichigo passam acima de Chopper dos dois lados. Todos os golpes devolveram o controle. Essa regra é uma adaptação web.
