# Jump Mugen para navegador

A publicação em Pages usa o fluxo web-first.yml. Os pacotes first, quality e expansion são etapas anteriores. O código em motion e o script merge-expansion.py montam a versão atual com os arquivos de akaza e arcade. O carregador na raiz do repositório é legado e só lê o primeiro pacote.

## Edição Arcade

- 25 lutadores, 59 cenários e 746 ações cadastradas. Variações podem compartilhar a mesma sequência. Entradas aparecem contra a CPU e o primeiro comando inicia a luta imediatamente.
- Tanjiro, Zoro, Kakashi, Killua e Rukia usam recortes em camadas, posições e áudio dos arquivos fornecidos. O especial neutro do Gaara combina os dois trechos disponíveis. O visor de animações oferece pausa, avanço e reprodução a 1×, 0,5× e 0,25×.
- A trilha Neon foi composta para esta versão web. Clássica mantém as duas músicas da edição anterior. A reprodução começa após interação e a preferência fica salva no navegador.
- O movimento do dash dura 200 ms. Sem outro comando, a animação termina na cadência original. Ataques normais podem encadear após 180 ms e pelo menos 75 ms depois do contato. Em caso de erro, a próxima tentativa pode entrar após 300 ms.

## Limites da conversão

A simulação usa passos de 1/60 s e as poses usam o tempo da fonte. Dano, janelas de combo e colisões sem marcadores são adaptações. Os scripts do Flash, projéteis independentes e cenários animados ainda têm lacunas. Quadros curtos de desaparecimento recebem uma silhueta translúcida apenas na renderização. A lista de animações inclui poses únicas e ações de demonstração.

Os golpes 4 e 5 do Chopper exibiam outro personagem. A cadeia usa os três primeiros. O ataque aéreo e os supers conservam os trechos identificados. O super aéreo do Deidara usa os 31 quadros visíveis antes do trecho vazio que depende de script. O super neutro do Byakuya recorre à variação para cima. Consulte conversion-audit.json no site publicado para os detalhes.

## Validação

O pacote arcade é um ZIP dividido em partes numeradas, conferido por SHA-256. A montagem copia os recursos, combina os índices e grava roster.json e roster.js. O teste review.cjs decodifica os atlas, desenha os quadros e verifica golpes direcionais, combate aéreo, distância, combos e dash para cada lutador. O teste smoke.cjs exercita o navegador com controles reais, áudio, seleção, galeria, arenas e telas de diferentes tamanhos. O fluxo publica após a aprovação dos testes.
