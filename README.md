# Fazenda GOAT

Jogo de plataforma 2D para navegador, feito com Canvas, CSS e JavaScript puro.

## Arquivos

```text
index.html
styles.css
game.js
assets/goat-sun-face.png
README.md
```

## Como jogar

1. Abra um terminal nesta pasta e execute `python -m http.server 8000`.
2. Acesse `http://localhost:8000` no navegador.
3. Escolha **Jogar contra goats** ou **Mult Goat Online**. Em seguida, escolha o mapa e a dificuldade; no modo online, continue para criar ou entrar em uma sala.

O jogo não carrega bibliotecas, fontes, scripts ou outros arquivos de terceiros: Canvas, interface, áudio e física usam APIs nativas do navegador. O jogo local funciona sem internet. Para uma partida online entre duas pessoas, ambos abrem a página e usam **Mult Goat Online**:

1. O anfitrião seleciona **Criar sala**, copia o convite e o envia ao amigo por um canal à sua escolha.
2. O convidado cola o convite no campo e seleciona **Usar texto**. Em seguida, copia a resposta gerada e a envia de volta.
3. O anfitrião cola a resposta e seleciona **Aplicar resposta**. A partida começa quando a conexão direta é estabelecida.

Esse processo troca a sinalização manualmente: não há servidor de salas nem biblioteca de rede. O jogo usa `RTCPeerConnection` e um servidor STUN público para ajudar os navegadores a se conectarem; por isso, o modo online requer internet, e algumas redes restritivas podem impedir a conexão. WebRTC exige HTTPS ou `localhost`. Mantenham as páginas abertas durante a partida.

## Controles

- **Corrida:** A/D ou setas para mover, Espaço/W/↑ para pular (segure para pular mais alto), Shift para correr. Os bots usam a mesma física e os mesmos movimentos, incluindo corrida, saltos variáveis e pulo na parede.
- **Celular:** use os controles de toque exibidos durante a corrida; na montagem, toque na caixa misteriosa e na pista para colocar a peça.
- **Construção:** cada jogador abre a caixa misteriosa e escolhe uma das peças disponíveis por rodada. Use as setas para mover o marcador, `Enter` para posicionar e `R` para girar; também é possível clicar na grade.
- **Controle:** analógico ou direcional para mover, A/✕ ou Y/△ para pular, B/○ ou RB/R1 para correr.
- **Emotes online:** `1` oi, `2` risada, `3` coração.

## Mapas e goats

Antes de começar, escolha uma das quatro pistas:

- **Campo VB:** colheitadeira que cruza a pista.
- **Céu dos Goat's:** cada moeda coletada desperta uma pedra que desce de um ponto fixo do alto, seguindo uma rota constante.
- **Moinho dos Goat's:** lâminas giratórias atravessam o percurso.
- **estufaGOAT:** irrigadores disparam jatos de água em ciclos.

Cada mapa tem plataformas, moedas e uma linha de chegada em posições próprias. No modo local, escolha também a dificuldade: **Beta** (fácil) reduz a pressão dos saltos e perigos; **Goatizinho** (médio) equilibra a corrida; **Vitor Benicio** (difícil) reage mais cedo às lacunas e armadilhas e busca mais moedas.

Construa pontes, molas e armadilhas. Ao cruzar a linha de chegada, os personagens comemoram dançando. Chegar ao objetivo vale 10 pontos, o primeiro ganha mais 5, moedas valem 2 e eliminações causadas pelas suas armadilhas valem 4. Se todos cruzarem sem serem eliminados, a chegada não dá pontos. A partida termina ao alcançar 30 pontos ou depois de dez rodadas.
