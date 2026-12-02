(() => {
  'use strict';

  const canvas = document.querySelector('#game');
  const ctx = canvas.getContext('2d');
  const $ = (selector) => document.querySelector(selector);
  const sunFaceImage = new Image();
  sunFaceImage.src = 'assets/goat-sun-face.png';
  const ui = {
    menu: $('#menu'), hud: $('#game-hud'), build: $('#build-panel'), race: $('#race-controls'), touch: $('#touch-controls'),
    modeActions: $('#mode-actions'), gameSetup: $('#game-setup'),
    phase: $('#phase-label'), timer: $('#timer-label'), hint: $('#phase-hint'),
    round: $('#round-label'), scores: $('#score-list'), pieces: $('#piece-list'),
    ready: $('#ready-button'), online: $('#online-dialog'), onlineStatus: $('#online-status'),
    result: $('#result-overlay'), resultTitle: $('#result-title'), resultCopy: $('#result-copy'),
    resultPoints: $('#result-points'), connection: $('#connection-label'), toast: $('#toast'),
  };
  const WIDTH = canvas.width;
  const HEIGHT = canvas.height;
  const WORLD_WIDTH = 3500;
  const GRAVITY = 1750;
  const BOMB_FUSE = 2.8;
  const BOMB_BLAST_TIME = 0.42;
  const BOMB_BLAST_RADIUS = 190;
  const BOMB_PLAYER_RADIUS = 120;
  const BUILD_TIME = 20;
  const RACE_TIME = 75;
  const ROUND_LIMIT = 10;
  const TARGET_SCORE = 30;
  const BUILD_GRID = 40;
  const PIECES = [
    { type: 'wood', name: 'Madeira', icon: '▰', w: 145, h: 18 },
    { type: 'spring', name: 'Mola', icon: '⌁', w: 78, h: 25 },
    { type: 'spikes', name: 'Espinhos', icon: '▲', w: 105, h: 25 },
    { type: 'fan', name: 'Ventilador', icon: '✺', w: 76, h: 78 },
    { type: 'cannon', name: 'Canhão', icon: '◉', w: 70, h: 49 },
    { type: 'crumble', name: 'Ponte frágil', icon: '▤', w: 125, h: 18 },
    { type: 'bomb', name: 'Bomba', icon: '✹', w: 48, h: 48 },
  ];
  const COLORS = ['#fff0c8', '#bd8b68', '#8cc3aa', '#d999c1'];
  const ANIMALS = ['Galinha', 'Cavalo', 'Ovelha', 'Guaxinim'];
  const MAPS = {
    harvest: {
      name: 'Campo VB', mechanic: 'Colheitadeira na pista',
      goalX: 3060, goalWidth: 300, theme: ['#f4ad76', '#f4c18b', '#d78768'],
      platforms: [
        { x: 0, y: 622, w: 420, h: 45, type: 'ground' },
        { x: 480, y: 585, w: 205, h: 22, type: 'ground' },
        { x: 510, y: 485, w: 150, h: 18, type: 'wood' },
        { x: 760, y: 550, w: 210, h: 22, type: 'ground' },
        { x: 790, y: 435, w: 170, h: 18, type: 'wood' },
        { x: 1050, y: 592, w: 190, h: 22, type: 'ground' },
        { x: 1055, y: 475, w: 155, h: 18, type: 'wood' },
        { x: 1340, y: 535, w: 205, h: 22, type: 'ground' },
        { x: 1610, y: 595, w: 195, h: 22, type: 'ground' },
        { x: 1640, y: 470, w: 175, h: 18, type: 'wood' },
        { x: 1910, y: 548, w: 210, h: 22, type: 'ground' },
        { x: 2180, y: 600, w: 195, h: 22, type: 'ground' },
        { x: 2200, y: 455, w: 165, h: 18, type: 'wood' },
        { x: 2460, y: 535, w: 210, h: 22, type: 'ground' },
        { x: 2730, y: 592, w: 185, h: 22, type: 'ground' },
        { x: 3060, y: 525, w: 300, h: 35, type: 'goal-ground' },
      ],
      coins: [{ x: 420, y: 515 }, { x: 620, y: 445 }, { x: 900, y: 390 }, { x: 1170, y: 430 }, { x: 1510, y: 480 }, { x: 1770, y: 415 }, { x: 2050, y: 485 }, { x: 2350, y: 405 }, { x: 2640, y: 475 }],
      scenery: 'field',
    },
    boulder: {
      name: "Céu dos Goat's", mechanic: 'Moedas despertam pedras em rotas fixas',
      goalX: 2850, goalWidth: 300, theme: ['#687a83', '#b8a78a', '#8a7563'],
      boulderSpawns: [
        { x: 820, y: 125, vx: -150, vy: 170 },
        { x: 1600, y: 125, vx: -150, vy: 170 },
        { x: 2380, y: 125, vx: -150, vy: 170 },
      ],
      platforms: [
        { x: 0, y: 622, w: 420, h: 45, type: 'ground' },
        { x: 485, y: 580, w: 215, h: 22, type: 'ground' },
        { x: 530, y: 470, w: 155, h: 18, type: 'wood' },
        { x: 790, y: 535, w: 220, h: 22, type: 'ground' },
        { x: 820, y: 425, w: 165, h: 18, type: 'wood' },
        { x: 1100, y: 595, w: 210, h: 22, type: 'ground' },
        { x: 1120, y: 465, w: 175, h: 18, type: 'wood' },
        { x: 1410, y: 535, w: 230, h: 22, type: 'ground' },
        { x: 1450, y: 430, w: 175, h: 18, type: 'wood' },
        { x: 1750, y: 590, w: 220, h: 22, type: 'ground' },
        { x: 2045, y: 535, w: 220, h: 22, type: 'ground' },
        { x: 2070, y: 425, w: 170, h: 18, type: 'wood' },
        { x: 2340, y: 585, w: 210, h: 22, type: 'ground' },
        { x: 2660, y: 535, w: 215, h: 22, type: 'ground' },
        { x: 2850, y: 505, w: 300, h: 35, type: 'goal-ground' },
      ],
      coins: [{ x: 460, y: 500 }, { x: 620, y: 430 }, { x: 905, y: 390 }, { x: 1190, y: 430 }, { x: 1510, y: 390 }, { x: 1840, y: 510 }, { x: 2130, y: 390 }, { x: 2430, y: 500 }, { x: 2740, y: 450 }],
      scenery: 'quarry',
    },
    windmill: {
      name: "Moinho dos Goat's", mechanic: 'Lâminas varrem as plataformas',
      goalX: 3180, goalWidth: 280, theme: ['#92b8bc', '#d7c899', '#758b77'],
      platforms: [
        { x: 0, y: 622, w: 420, h: 45, type: 'ground' },
        { x: 485, y: 580, w: 220, h: 22, type: 'ground' },
        { x: 505, y: 475, w: 175, h: 18, type: 'wood' },
        { x: 800, y: 535, w: 210, h: 22, type: 'ground' },
        { x: 825, y: 420, w: 170, h: 18, type: 'wood' },
        { x: 1100, y: 590, w: 205, h: 22, type: 'ground' },
        { x: 1125, y: 475, w: 175, h: 18, type: 'wood' },
        { x: 1400, y: 540, w: 210, h: 22, type: 'ground' },
        { x: 1430, y: 425, w: 180, h: 18, type: 'wood' },
        { x: 1710, y: 595, w: 215, h: 22, type: 'ground' },
        { x: 2015, y: 545, w: 205, h: 22, type: 'ground' },
        { x: 2030, y: 430, w: 175, h: 18, type: 'wood' },
        { x: 2310, y: 595, w: 220, h: 22, type: 'ground' },
        { x: 2620, y: 535, w: 210, h: 22, type: 'ground' },
        { x: 2900, y: 585, w: 195, h: 22, type: 'ground' },
        { x: 3180, y: 510, w: 280, h: 35, type: 'goal-ground' },
      ],
      coins: [{ x: 420, y: 515 }, { x: 620, y: 430 }, { x: 920, y: 375 }, { x: 1200, y: 430 }, { x: 1515, y: 375 }, { x: 1820, y: 510 }, { x: 2130, y: 380 }, { x: 2440, y: 510 }, { x: 2750, y: 450 }, { x: 3020, y: 500 }],
      windmills: [{ x: 1115, y: 410, radius: 110 }, { x: 2290, y: 420, radius: 110 }],
      scenery: 'windmill',
    },
    sprinkler: {
      name: 'estufaGOAT', mechanic: 'Jatos de água em ciclos',
      goalX: 3000, goalWidth: 290, theme: ['#85b9b0', '#e4cf91', '#748b58'],
      platforms: [
        { x: 0, y: 622, w: 420, h: 45, type: 'ground' },
        { x: 485, y: 585, w: 210, h: 22, type: 'ground' },
        { x: 515, y: 480, w: 160, h: 18, type: 'wood' },
        { x: 785, y: 535, w: 215, h: 22, type: 'ground' },
        { x: 810, y: 420, w: 170, h: 18, type: 'wood' },
        { x: 1080, y: 595, w: 210, h: 22, type: 'ground' },
        { x: 1100, y: 475, w: 175, h: 18, type: 'wood' },
        { x: 1380, y: 540, w: 215, h: 22, type: 'ground' },
        { x: 1410, y: 425, w: 180, h: 18, type: 'wood' },
        { x: 1700, y: 590, w: 210, h: 22, type: 'ground' },
        { x: 1990, y: 535, w: 220, h: 22, type: 'ground' },
        { x: 2010, y: 420, w: 180, h: 18, type: 'wood' },
        { x: 2300, y: 595, w: 210, h: 22, type: 'ground' },
        { x: 2590, y: 540, w: 200, h: 22, type: 'ground' },
        { x: 2820, y: 585, w: 180, h: 22, type: 'ground' },
        { x: 3000, y: 520, w: 290, h: 35, type: 'goal-ground' },
      ],
      coins: [{ x: 420, y: 520 }, { x: 620, y: 435 }, { x: 900, y: 380 }, { x: 1180, y: 430 }, { x: 1500, y: 375 }, { x: 1800, y: 500 }, { x: 2110, y: 380 }, { x: 2400, y: 520 }, { x: 2700, y: 455 }],
      sprinklers: [{ x: 960, y: 610, phase: 0 }, { x: 1760, y: 610, phase: 2.3 }, { x: 2520, y: 610, phase: 4.1 }],
      scenery: 'sprinkler',
    },
  };
  const BOT_PROFILES = {
    easy: { speed: false, jumpLookahead: 82, hazardLookahead: 72, mistakeChance: 0.1, coinGreed: 0.08 },
    normal: { speed: true, jumpLookahead: 145, hazardLookahead: 145, mistakeChance: 0.025, coinGreed: 0.25 },
    hard: { speed: true, jumpLookahead: 205, hazardLookahead: 240, mistakeChance: 0, coinGreed: 0.72 },
  };

  let state = null;
  let selectedRotation = 0;
  let boxOpen = false;
  let difficulty = 'normal';
  let selectedMapId = 'harvest';
  let selectedMode = null;
  let cameraX = 0;
  let cameraFocusX = WIDTH / 2;
  let cameraZoom = 1;
  let lastTime = 0;
  let audioContext = null;
  let soundOn = true;
  let toastTimeout = 0;
  let peerConnection = null;
  let dataChannel = null;
  let roomCode = '';
  let roomConnections = new Map();
  let myPeerId = '';
  let iceGatheringIncomplete = false;
  let disconnectTimer = 0;
  let lastNetworkSend = 0;
  let onlineRole = 'local';
  let ready = false;
  let keys = new Set();
  let pressed = new Set();
  let particles = [];
  let ambientParticles = [];

  function currentMap() {
    return MAPS[state?.mapId || selectedMapId] || MAPS.harvest;
  }

  function updateNetworkPlayers(dt) {
    for (const player of state.players) {
      if (!Number.isFinite(player.networkTargetX) || !Number.isFinite(player.networkTargetY)) continue;
      const prediction = player.dead || player.finished ? 0 : 0.05;
      const targetX = player.networkTargetX + player.vx * prediction;
      const targetY = player.networkTargetY + player.vy * prediction;
      const blend = 1 - Math.exp(-dt * 28);
      player.x += (targetX - player.x) * blend;
      player.y += (targetY - player.y) * blend;
    }
  }

  function windmillBladeHits(px, py, cx, cy, radius, rotation) {
    for (let blade = 0; blade < 4; blade++) {
      const angle = rotation + blade * Math.PI / 2;
      const endX = cx + Math.cos(angle) * radius;
      const endY = cy + Math.sin(angle) * radius;
      if (distanceToSegment(px, py, cx, cy, endX, endY) < 15) return true;
    }
    return false;
  }

  function distanceToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lengthSq = dx * dx + dy * dy;
    const t = lengthSq ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lengthSq)) : 0;
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function makePlayer(id, name, index, bot = false) {
    return {
      id, name, index, bot, x: 78 + index * 36, y: 560, vx: 0, vy: 0, w: 32, h: 48,
      facing: 1, grounded: false, wall: 0, dead: false, finished: false, score: 0,
      coins: 0, kills: 0, sprint: 0, jumpHeld: 0, coyote: 0, invulnerable: 0,
      respawnX: 78 + index * 36, respawnY: 560, deaths: 0, anim: 0, flash: 0,
      botJumpTimer: 0, botJumpCooldown: 0, botWallJumpTimer: 0,
      buildItem: null, buildRevealed: false, buildUsed: false,
      danceTime: 0, danceConfettiTimer: 0,
      input: { left: false, right: false, jump: false, sprint: false },
    };
  }

  function sendNetwork(message) {
    if (dataChannel?.readyState !== 'open') return false;
    if (dataChannel.bufferedAmount > 128 * 1024 && ['state', 'input'].includes(message.kind)) return false;
    try {
      dataChannel.send(JSON.stringify(message));
      return true;
    } catch (error) {
      console.error('Falha ao enviar mensagem de rede:', error);
      setOnlineStatus('Não foi possível enviar os dados da partida.', true);
      return false;
    }
  }

  function resetRoundEntities() {
    const players = state.players;
    for (const player of players) {
      player.x = 78 + player.index * 36;
      player.y = 560;
      player.vx = 0; player.vy = 0; player.dead = false; player.finished = false;
      player.finishTime = null; player.finishOrder = null;
      player.networkTargetX = null; player.networkTargetY = null;
      player.coins = 0; player.kills = 0; player.deaths = 0; player.invulnerable = 0;
      player.coyote = 0; player.jumpHeld = 0; player.grounded = false;
      player.botJumpTimer = 0; player.botJumpCooldown = 0; player.botWallJumpTimer = 0;
      player.buildItem = player.bot ? PIECES[Math.floor(Math.random() * PIECES.length)].type : null;
      player.buildRevealed = false; player.buildUsed = false;
      player.danceTime = 0; player.danceConfettiTimer = 0;
      player.respawnX = player.x; player.respawnY = player.y;
    }
    state.projectiles = [];
    const map = currentMap();
    state.coins = map.coins.map((coin, i) => ({ ...coin, taken: false, phase: i }));
    state.platforms = map.platforms.map((platform) => ({ ...platform }));
    state.boulders = [];
    state.windmillAngle = 0;
    state.sprinklerClock = 0;
    state.harvester = state.mapId === 'harvest'
      ? { x: 960, y: 542, w: 168, h: 70, dir: -1, speed: 185, alerted: false }
      : null;
    state.round = (state.round || 0) + 1;
    state.phase = 'build';
    state.phaseTime = BUILD_TIME;
    state.roundEnded = false;
    state.lastRound = null;
    state.selected = {};
    state.mouseWorld = { x: 520, y: 500 };
    state.readyIds = new Set();
    ready = false;
    selectedRotation = 0;
    addPieceUI();
    hideResult();
    updateUI();
    if (onlineRole === 'local' || onlineRole === 'host') {
      for (const player of players.filter((p) => p.bot)) botBuild(player);
    }
  }
  function showModeSelection() {
    selectedMode = null;
    cameraX = 0;
    cameraFocusX = WIDTH / 2;
    cameraZoom = 1;
    ui.modeActions.classList.remove('hidden');
    ui.gameSetup.classList.add('hidden');
  }
  function selectGameMode(mode) {
    selectedMode = mode;
    ui.modeActions.classList.add('hidden');
    ui.gameSetup.classList.remove('hidden');
    $('#selected-mode-label').textContent = mode === 'bots' ? 'JOGAR CONTRA GOATS' : 'MULT GOAT ONLINE';
    $('#confirm-game-title').textContent = mode === 'bots' ? 'COMEÇAR CORRIDA' : 'CONTINUAR ONLINE';
    $('#confirm-game-note').textContent = mode === 'bots' ? 'Iniciar partida contra os goats' : 'Criar ou entrar em uma sala';
  }
  function startGame(mode, online = false) {
    onlineRole = online ? (mode === 'host' ? 'host' : 'client') : 'local';
    const players = [];
    if (onlineRole === 'client') {
      players.push(makePlayer(myPeerId, 'Você', 0));
    } else {
      players.push(makePlayer(onlineRole === 'host' ? myPeerId : 'local-0', 'Você', 0));
      if (onlineRole === 'local') {
        const botCount = 3;
        for (let i = 1; i <= botCount; i++) {
          players.push(makePlayer(`bot-${i}`, ANIMALS[i], i, true));
        }
      }
    }
    state = {
      mode, mapId: selectedMapId, players, round: 0, phase: 'build', phaseTime: BUILD_TIME,
      platforms: [], blocks: [], projectiles: [], coins: [], particles,
      boulders: [], harvester: null, windmillAngle: 0, sprinklerClock: 0,
      readyIds: new Set(), selected: {}, roundEnded: false, gameOver: false,
      winner: null, finishSequence: 0, raceElapsed: 0, seed: Math.random() * 9999,
    };
    particles = [];
    ui.menu.classList.add('hidden');
    ui.hud.classList.remove('hidden');
    ui.online.classList.add('hidden');
    ui.connection.textContent = online ? `SALA ${roomCode}` : 'JOGO LOCAL';
    resetRoundEntities();
    sound('start');
    canvas.focus();
  }

  function endGame() {
    state.blocks = [];
    state.gameOver = true;
    state.phase = 'results';
    state.winner = [...state.players].sort((a, b) => b.score - a.score)[0];
    showResult(`${state.winner.name} venceu!`, `A corrida acabou — ${state.winner.score} pontos na fazenda.`, true);
    if (onlineRole === 'host') broadcastState();
    state.returnToMenuTimer = setTimeout(returnToMenu, 5000);
  }

  function returnToMenu() {
    if (state?.returnToMenuTimer) clearTimeout(state.returnToMenuTimer);
    closeNetwork();
    state = null;
    ui.hud.classList.add('hidden');
    ui.result.classList.add('hidden');
    ui.menu.classList.remove('hidden');
    showModeSelection();
    ui.online.classList.add('hidden');
    ui.connection.textContent = 'JOGO LOCAL';
  }

  function botBuild(player) {
    const piece = PIECES.find((item) => item.type === player.buildItem);
    if (!piece) return;
    for (let attempt = 0; attempt < 18 && !player.buildUsed; attempt++) {
      const x = 420 + Math.random() * Math.max(100, currentMap().goalX - 850);
      const platform = state.platforms.find((item) => x > item.x + item.w && x < item.x + item.w + 120);
      const y = piece.type === 'spikes'
        ? (platform ? platform.y - 10 : 570)
        : platform ? Math.max(300, platform.y - 85 - Math.random() * 90) : 430 + Math.random() * 130;
      placePiece(piece.type, x, y, player.id, true);
    }
  }

  function randomizeRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    let code = '';
    for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
  }

  function setOnlineStatus(message, error = false) {
    ui.onlineStatus.textContent = message;
    ui.onlineStatus.classList.toggle('error', error);
  }

  function createOnlineRoom() {
    if (peerConnection) {
      setOnlineStatus('Encerre ou saia da sala atual antes de criar outra.', true);
      return;
    }
    if (!window.RTCPeerConnection) {
      setOnlineStatus('Este navegador não oferece suporte a WebRTC.', true);
      return;
    }
    prepareSignalDialog('host');
    roomCode = randomizeRoomCode();
    myPeerId = 'host';
    setOnlineStatus('Gerando convite de conexão...');
    $('#create-room').disabled = true;
    let connection;
    try {
      connection = createPeerConnection();
      dataChannel = connection.createDataChannel('fazenda-frenetica');
      registerDataChannel(dataChannel, true);
    } catch (error) {
      closeNetwork();
      setOnlineStatus(`Não foi possível iniciar a conexão: ${error.message}`, true);
      return;
    }
    connection.createOffer()
      .then((offer) => connection.setLocalDescription(offer))
      .then(() => waitForIceGathering(connection))
      .then(() => {
        if (peerConnection !== connection) return;
        if (!connection.localDescription?.sdp.includes('a=candidate:')) {
          throw new Error('nenhum candidato de rede foi encontrado; verifique a permissão de rede do navegador');
        }
        $('#signal-output').value = serializeDescription(connection.localDescription);
        $('#signal-output-wrap').classList.remove('hidden');
        $('#signal-output-label').textContent = `Convite da sala ${roomCode} — envie ao convidado`;
        $('#signal-action').textContent = 'APLICAR RESPOSTA →';
        setOnlineStatus(iceGatheringIncomplete
          ? 'Convite criado com os candidatos disponíveis. Envie-o ao convidado; conexões em redes diferentes podem exigir que o STUN esteja acessível.'
          : 'Convite pronto. Envie o texto acima ao convidado e cole aqui a resposta que ele devolver.');
      })
      .catch((error) => {
        if (peerConnection !== connection) return;
        setOnlineStatus(`Não foi possível criar o convite: ${error.message}`, true);
        closeNetwork();
      });
  }

  function joinOnlineRoom() {
    const raw = $('#signal-input').value.trim();
    if (!raw) {
      setOnlineStatus('Cole o convite recebido do anfitrião.', true);
      return;
    }
    if (peerConnection) {
      applyHostAnswer(raw);
      return;
    }
    if (!window.RTCPeerConnection) {
      setOnlineStatus('Este navegador não oferece suporte a WebRTC.', true);
      return;
    }
    let offer;
    try {
      offer = JSON.parse(raw);
      if (offer.type !== 'offer' || typeof offer.sdp !== 'string') throw new Error('formato de convite inválido');
    } catch (error) {
      setOnlineStatus(`Convite inválido: ${error.message}. Cole o texto completo enviado pelo anfitrião.`, true);
      return;
    }
    setOnlineStatus('Conectando ao anfitrião e criando resposta...');
    $('#signal-action').disabled = true;
    let connection;
    try {
      connection = createPeerConnection();
    } catch (error) {
      closeNetwork();
      setOnlineStatus(`Não foi possível iniciar a conexão: ${error.message}`, true);
      return;
    }
    myPeerId = 'guest';
    connection.ondatachannel = (event) => {
      dataChannel = event.channel;
      registerDataChannel(dataChannel, false);
    };
    connection.setRemoteDescription(offer)
      .then(() => connection.createAnswer())
      .then((answer) => connection.setLocalDescription(answer))
      .then(() => waitForIceGathering(connection))
      .then(() => {
        if (peerConnection !== connection) return;
        if (!connection.localDescription?.sdp.includes('a=candidate:')) {
          throw new Error('nenhum candidato de rede foi encontrado; verifique a permissão de rede do navegador');
        }
        $('#signal-output').value = serializeDescription(connection.localDescription);
        $('#signal-output-wrap').classList.remove('hidden');
        $('#signal-output-label').textContent = 'Resposta — envie este texto de volta ao anfitrião';
        $('#signal-action').disabled = true;
        $('#signal-action').textContent = 'AGUARDANDO CONEXÃO';
        setOnlineStatus(iceGatheringIncomplete
          ? 'Resposta criada com os candidatos disponíveis. Envie-a ao anfitrião; conexões em redes diferentes podem exigir que o STUN esteja acessível.'
          : 'Resposta pronta. Copie e envie ao anfitrião; a partida começa quando ele a aplicar.');
      })
      .catch((error) => {
        if (peerConnection !== connection) return;
        setOnlineStatus(`Não foi possível usar o convite: ${error.message}`, true);
        closeNetwork();
        $('#signal-action').disabled = false;
      });
  }

  function createPeerConnection() {
    iceGatheringIncomplete = false;
    const connection = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });
    peerConnection = connection;
    connection.addEventListener('connectionstatechange', () => {
      if (peerConnection !== connection) return;
      if (connection.connectionState === 'connected') {
        clearTimeout(disconnectTimer);
        disconnectTimer = 0;
        return;
      }
      if (connection.connectionState === 'failed' || connection.connectionState === 'closed') {
        handleConnectionLoss('Conexão encerrada. Confira os textos de conexão e tente novamente.');
      } else if (connection.connectionState === 'disconnected' && !disconnectTimer) {
        disconnectTimer = setTimeout(() => {
          disconnectTimer = 0;
          if (peerConnection === connection && connection.connectionState === 'disconnected') {
            handleConnectionLoss('A conexão caiu e não se recuperou. Você pode tentar conectar novamente.');
          }
        }, 8000);
      }
    });
    connection.addEventListener('icecandidateerror', (event) => {
      if (peerConnection === connection) {
        console.warn('Erro ao buscar candidato ICE:', event.errorText || event.errorCode);
      }
    });
    return connection;
  }

  function waitForIceGathering(connection) {
    if (connection.iceGatheringState === 'complete') return Promise.resolve();
    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        connection.removeEventListener('icegatheringstatechange', onStateChange);
        iceGatheringIncomplete = true;
        resolve();
      }, 5000);
      function onStateChange() {
        if (connection.iceGatheringState === 'complete') {
          clearTimeout(timeout);
          connection.removeEventListener('icegatheringstatechange', onStateChange);
          resolve();
        }
      }
      connection.addEventListener('icegatheringstatechange', onStateChange);
    });
  }

  function applyHostAnswer(raw) {
    let answer;
    try {
      answer = JSON.parse(raw);
      if (answer.type !== 'answer' || typeof answer.sdp !== 'string') throw new Error('formato de resposta inválido');
    } catch (error) {
      setOnlineStatus(`Resposta inválida: ${error.message}. Cole o texto completo enviado pelo convidado.`, true);
      return;
    }
    setOnlineStatus('Aplicando resposta e conectando à sala...');
    $('#signal-action').disabled = true;
    const connection = peerConnection;
    connection.setRemoteDescription(answer).catch((error) => {
      if (peerConnection !== connection) return;
      setOnlineStatus(`Não foi possível aplicar a resposta: ${error.message}`, true);
      closeNetwork();
      $('#signal-action').disabled = false;
    });
  }

  function serializeDescription(description) {
    return JSON.stringify({ type: description.type, sdp: description.sdp });
  }

  function registerDataChannel(channel, isHost) {
    channel.bufferedAmountLowThreshold = 32 * 1024;
    channel.addEventListener('open', () => {
      if (channel !== dataChannel) return;
      roomConnections.set('guest', channel);
      if (isHost) {
        startGame('host', true);
        const guest = makePlayer('guest', 'Amigo', 1);
        state.players.push(guest);
        sendNetwork({
          kind: 'hello', playerId: 'guest', players: state.players.map(serializePlayer), round: state.round,
        });
        broadcastState();
        setToast('Seu amigo entrou na fazenda!');
      } else {
        startGame('client', true);
        setOnlineStatus('Conectado ao anfitrião!');
      }
    });
    channel.addEventListener('message', (event) => {
      if (channel !== dataChannel) return;
      try {
        handleNetworkMessage(JSON.parse(event.data));
      } catch (error) {
        console.error('Mensagem de rede inválida:', error);
      }
    });
    channel.addEventListener('close', () => {
      if (channel !== dataChannel) return;
      roomConnections.delete('guest');
      handleConnectionLoss('O outro jogador se desconectou. Você pode tentar conectar novamente.');
    });
    channel.addEventListener('error', () => {
      if (channel === dataChannel) setOnlineStatus('A conexão com o outro jogador foi interrompida.', true);
    });
  }

  function handleConnectionLoss(message) {
    clearTimeout(disconnectTimer);
    disconnectTimer = 0;
    const lostRole = onlineRole;
    if (lostRole === 'host' && state) {
      const disconnected = state.players.find((player) => player.id === 'guest');
      if (disconnected) disconnected.dead = true;
      broadcastState();
      closeNetwork();
      setToast(message);
      updateUI();
      return;
    }
    if (lostRole === 'client') {
      closeNetwork();
      state = null;
      ui.hud.classList.add('hidden');
      ui.result.classList.add('hidden');
      ui.menu.classList.remove('hidden');
      ui.connection.textContent = 'JOGO LOCAL';
    } else {
      closeNetwork();
    }
    ui.online.classList.remove('hidden');
    setOnlineStatus(message, true);
  }

  function prepareSignalDialog(role) {
    ui.online.classList.remove('hidden');
    $('#signal-input').value = '';
    $('#signal-output').value = '';
    $('#signal-output-wrap').classList.add('hidden');
    $('#signal-action').disabled = false;
    $('#signal-action').textContent = role === 'host' ? 'APLICAR RESPOSTA →' : 'USAR TEXTO →';
    $('#create-room').disabled = role === 'host';
    if (role === 'guest') $('#create-room').disabled = false;
  }

  function handleNetworkMessage(message) {
    if (!message || typeof message !== 'object' || !state) return;
    if (onlineRole === 'host') {
      const player = state.players.find((p) => p.id === 'guest');
      if (!player) return;
      if (message.kind === 'input' && message.input && state.phase === 'race') {
        player.input = sanitizeInput(message.input);
      } else if (message.kind === 'place' && state.phase === 'build' && !state.readyIds.has(player.id)) {
        if (player.buildRevealed && player.buildItem === message.type) {
          placePiece(message.type, message.x, message.y, player.id, false, message.rotation === Math.PI / 2 ? Math.PI / 2 : 0);
        }
      } else if (message.kind === 'choose-piece' && state.phase === 'build' && !player.buildUsed && !state.readyIds.has(player.id)) {
        const piece = PIECES.find((item) => item.type === message.type);
        if (piece) {
          player.buildItem = piece.type;
          player.buildRevealed = true;
          broadcastState();
        }
      } else if (message.kind === 'ready' && player.buildRevealed) {
        state.readyIds.add(player.id);
      } else if (message.kind === 'emote' && ['wave', 'laugh', 'heart'].includes(message.emote)) {
        broadcast({ kind: 'emote', playerId: player.id, emote: message.emote });
        setToast(`${player.name} mandou ${message.emote === 'wave' ? 'um oi!' : message.emote === 'laugh' ? 'uma risada!' : 'um coração!'}`);
      }
    } else if (onlineRole === 'client') {
      if (message.kind === 'hello') {
        myPeerId = message.playerId;
        mergeRemotePlayers(message.players || []);
        setOnlineStatus('Conectado à partida.');
        $('#connection-label').textContent = 'MULTIPLAYER';
      } else if (message.kind === 'state') {
        applyRemoteState(message.state);
      } else if (message.kind === 'emote') {
        setToast(`${message.emote === 'wave' ? '👋' : message.emote === 'laugh' ? '😄' : '💚'} ${playerName(message.playerId)}`);
      }
    }
  }

  function serializePlayer(p) {
    return {
      id: p.id, name: p.name, index: p.index, bot: p.bot, x: p.x, y: p.y, vx: p.vx, vy: p.vy,
      facing: p.facing, grounded: p.grounded, dead: p.dead, finished: p.finished,
      finishTime: p.finishTime, finishOrder: p.finishOrder,
      score: p.score, coins: p.coins, kills: p.kills, deaths: p.deaths, anim: p.anim,
      buildItem: p.buildItem, buildRevealed: p.buildRevealed, buildUsed: p.buildUsed,
      danceTime: p.danceTime, danceConfettiTimer: p.danceConfettiTimer,
    };
  }

  function serializeState() {
    return {
      mapId: state.mapId, round: state.round, phase: state.phase, phaseTime: state.phaseTime,
      players: state.players.map(serializePlayer),
      platforms: state.platforms.map((p) => ({ ...p })),
      blocks: state.blocks.map((b) => ({ ...b })),
      coins: state.coins.map((c) => ({ x: c.x, y: c.y, taken: c.taken, phase: c.phase })),
      projectiles: state.projectiles.map((p) => ({ ...p })),
      boulders: state.boulders.map((boulder) => ({ ...boulder })),
      harvester: state.harvester ? { ...state.harvester } : null,
      windmillAngle: state.windmillAngle,
      sprinklerClock: state.sprinklerClock,
      readyCount: state.readyIds.size, roundEnded: state.roundEnded,
      gameOver: state.gameOver, winnerId: state.winner?.id || null,
    };
  }

  function mergeRemotePlayers(players) {
    if (!state) return;
    for (const data of players) {
      let p = state.players.find((item) => item.id === data.id);
      if (!p) {
        p = makePlayer(data.id, data.name, data.index);
        state.players.push(p);
      }
      const currentX = p.x;
      const currentY = p.y;
      Object.assign(p, data);
      if (onlineRole === 'client' && Number.isFinite(data.x) && Number.isFinite(data.y)) {
        p.x = currentX;
        p.y = currentY;
        p.networkTargetX = data.x;
        p.networkTargetY = data.y;
      }
    }
  }

  function applyRemoteState(remote) {
    if (!remote || !state || !Array.isArray(remote.players) || !Array.isArray(remote.platforms)) return;
    if (remote.mapId && remote.mapId !== state.mapId) {
      state.mapId = remote.mapId;
      state.round = remote.round - 1;
      resetRoundEntities();
    }
    if (remote.round !== state.round) {
      state.round = remote.round - 1;
      resetRoundEntities();
    }
    state.phase = remote.phase;
    state.phaseTime = remote.phaseTime;
    state.platforms = remote.platforms;
    state.blocks = remote.blocks;
    state.coins = remote.coins;
    state.projectiles = remote.projectiles;
    state.boulders = remote.boulders || [];
    state.harvester = remote.harvester || null;
    state.windmillAngle = remote.windmillAngle || 0;
    state.sprinklerClock = remote.sprinklerClock || 0;
    state.roundEnded = remote.roundEnded;
    state.gameOver = Boolean(remote.gameOver);
    state.winner = remote.winnerId ? state.players.find((player) => player.id === remote.winnerId) || null : null;
    state.remoteReadyCount = remote.readyCount;
    mergeRemotePlayers(remote.players);
    ui.build.classList.toggle('hidden', state.phase !== 'build');
    ui.race.classList.toggle('hidden', state.phase !== 'race');
    ui.touch.classList.toggle('hidden', state.phase !== 'race');
    updateUI();
    if (state.gameOver) {
      if (!state.finalResultShown) {
        state.finalResultShown = true;
        state.winner = state.players.find((player) => player.id === remote.winnerId) || state.winner;
        showResult(`${state.winner?.name || 'Um jogador'} venceu!`, `A corrida acabou — ${state.winner?.score || 0} pontos na fazenda.`, true);
        state.returnToMenuTimer = setTimeout(returnToMenu, 5000);
      }
    } else if (remote.phase === 'results' && ui.result.classList.contains('hidden')) {
      showResult('Rodada concluída!', 'Confira a classificação e prepare-se para a próxima rodada.', false,
        [...state.players].sort((a, b) => b.score - a.score).map((player) => `${player.name}: ${player.score} pts`));
    } else if (remote.phase !== 'results') {
      hideResult();
    }
  }

  function broadcast(message) {
    for (const channel of roomConnections.values()) {
      if (channel.readyState !== 'open') continue;
      if (channel.bufferedAmount > 128 * 1024 && ['state', 'input'].includes(message.kind)) continue;
      try {
        channel.send(JSON.stringify(message));
      } catch (error) {
        console.error('Falha ao enviar mensagem de rede:', error);
        setOnlineStatus('Não foi possível enviar os dados da partida.', true);
      }
    }
  }

  function broadcastState() {
    if (onlineRole === 'host' && state) broadcast({ kind: 'state', state: serializeState() });
  }

  function closeNetwork() {
    clearTimeout(disconnectTimer);
    disconnectTimer = 0;
    if (peerConnection) peerConnection.close();
    peerConnection = null;
    dataChannel = null;
    roomConnections.clear();
    roomCode = ''; myPeerId = '';
    onlineRole = 'local';
    $('#create-room').disabled = false;
  }

  function playerName(id) {
    return state?.players.find((p) => p.id === id)?.name || 'Amigo';
  }

  function sanitizeInput(input) {
    return {
      left: Boolean(input.left), right: Boolean(input.right),
      jump: Boolean(input.jump), sprint: Boolean(input.sprint),
    };
  }

  function addPieceUI() {
    boxOpen = false;
    renderMysteryBox();
  }

  function renderMysteryBox() {
    ui.pieces.replaceChildren();
    ui.pieces.classList.remove('is-open');
    const button = document.createElement('button');
    button.id = 'mystery-box-button';
    button.className = 'piece-button mystery-button';
    button.addEventListener('click', openMysteryBox);
    ui.pieces.append(button);
    updateMysteryBoxUI();
  }

  function renderPieceChoices() {
    ui.pieces.replaceChildren();
    ui.pieces.classList.add('is-open');
    const heading = document.createElement('div');
    heading.className = 'box-open-heading';
    const title = document.createElement('span');
    title.textContent = '📦 CAIXA ABERTA · ESCOLHA UMA PEÇA';
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'FECHAR';
    close.setAttribute('aria-label', 'Fechar a caixa de peças');
    close.addEventListener('click', () => {
      boxOpen = false;
      renderMysteryBox();
    });
    heading.append(title, close);
    ui.pieces.append(heading);
    for (const [index, piece] of PIECES.entries()) {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = `piece-button piece-choice${getLocalPlayer()?.buildItem === piece.type ? ' selected' : ''}`;
      option.setAttribute('aria-label', `${index + 1}: ${piece.name}`);
      option.setAttribute('aria-pressed', String(getLocalPlayer()?.buildItem === piece.type));
      option.innerHTML = `<span>${piece.icon}</span><b>${index + 1}. ${piece.name}</b>`;
      option.addEventListener('click', () => chooseBuildPiece(piece.type));
      ui.pieces.append(option);
    }
  }

  function getLocalPlayer() {
    if (!state) return null;
    return onlineRole === 'client'
      ? state.players.find((player) => player.id === myPeerId)
      : state.players.find((player) => !player.bot) || state.players[0];
  }

  function updateMysteryBoxUI() {
    const button = $('#mystery-box-button');
    const player = getLocalPlayer();
    if (!button || !player) return;
    const piece = PIECES.find((item) => item.type === player.buildItem);
    if (player.buildUsed) {
      button.innerHTML = `<span>✓</span><span class="mystery-copy"><b>${piece?.name || 'Peça'}</b><small>Peça já colocada</small></span>`;
    } else if (player.buildRevealed && piece) {
      button.innerHTML = `<span>${piece.icon}</span><span class="mystery-copy"><b>${piece.name}</b><small>Clique para trocar · depois posicione</small></span>`;
    } else {
      button.innerHTML = '<span>📦</span><span class="mystery-copy"><b>Abrir caixa</b><small>Escolha uma peça para a pista</small></span>';
    }
    button.classList.toggle('is-revealed', player.buildRevealed && !player.buildUsed);
    button.classList.toggle('is-used', player.buildUsed);
    button.disabled = state.phase !== 'build' || player.buildUsed || ready;
  }

  function openMysteryBox() {
    const player = getLocalPlayer();
    if (!player || state.phase !== 'build' || player.buildUsed || ready) return;
    boxOpen = true;
    renderPieceChoices();
    sound('select');
  }

  function chooseBuildPiece(type) {
    const player = getLocalPlayer();
    const piece = PIECES.find((item) => item.type === type);
    if (!player || !piece || state.phase !== 'build' || player.buildUsed || ready) return;
    player.buildItem = piece.type;
    player.buildRevealed = true;
    boxOpen = false;
    if (onlineRole === 'client') sendNetwork({ kind: 'choose-piece', type: piece.type });
    else if (onlineRole === 'host') broadcastState();
    sound('select');
    renderMysteryBox();
    setToast(`Você escolheu: ${piece.name}!`);
  }

  function updateUI() {
    if (!state) return;
    ui.round.textContent = `${String(state.round).padStart(2, '0')} / ${ROUND_LIMIT}`;
    ui.phase.textContent = state.phase === 'build' ? 'MONTAGEM' : 'CORRIDA';
    const secondsLeft = Math.max(0, Math.ceil(state.phaseTime));
    ui.timer.textContent = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`;
    ui.hint.textContent = state.phase === 'build'
      ? `${state.remoteReadyCount ?? state.readyIds.size} de ${state.players.length} prontos · escolha uma peça e clique na pista`
      : 'Atravesse a pista e alcance a bandeira!';
    ui.build.classList.toggle('hidden', state.phase !== 'build');
    ui.race.classList.toggle('hidden', state.phase !== 'race');
    ui.ready.classList.toggle('is-ready', ready);
    ui.ready.innerHTML = ready ? 'AGUARDANDO <span>✓</span>' : 'PRONTO <span>↗</span>';
    updateMysteryBoxUI();
    ui.scores.replaceChildren();
    for (const player of [...state.players].sort((a, b) => b.score - a.score)) {
      const row = document.createElement('div');
      row.className = `score-row${player.index === 0 ? ' you' : ''}`;
      row.innerHTML = `<span>${escapeHtml(player.name)}</span><b>${player.score}</b>`;
      ui.scores.append(row);
    }
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  }

  function placePiece(type, x, y, owner, botPlacement = false, rotation = selectedRotation) {
    if (!state || state.phase !== 'build') return false;
    const piece = PIECES.find((item) => item.type === type);
    if (!piece || !Number.isFinite(x) || !Number.isFinite(y)) return false;
    const player = state.players.find((item) => item.id === owner);
    if (!player || player.buildUsed || player.buildItem !== type) {
      if (!botPlacement) setToast(player?.buildUsed ? 'Você já colocou sua peça nesta rodada.' : 'Abra a caixa e escolha essa peça primeiro.');
      return false;
    }
    if (!botPlacement && !player.buildRevealed) {
      setToast('Abra a caixa e escolha uma peça primeiro.');
      return false;
    }
    const px = snapBuildX(x);
    const py = snapBuildY(y);
    const pieceRotation = botPlacement ? 0 : rotation;
    const rotated = pieceRotation === Math.PI / 2 && ['wood', 'spring', 'spikes', 'crumble'].includes(type);
    const block = {
      type, x: px - piece.w / 2, y: py - piece.h / 2, w: piece.w, h: piece.h,
      owner, angle: pieceRotation,
      visualW: piece.w, visualH: piece.h, active: true, timer: 0, cooldown: 0, hp: type === 'bomb' ? 1 : 0,
    };
    if (rotated) {
      block.x = px - piece.h / 2;
      block.y = py - piece.w / 2;
      block.w = piece.h;
      block.h = piece.w;
    }
    if (type === 'bomb') {
      block.x = px - piece.w / 2;
      block.y = py - piece.h / 2;
      block.fuse = BOMB_FUSE;
    }
    if (type === 'spikes' || type === 'wood' || type === 'spring' || type === 'crumble') {
      const collision = state.platforms.concat(state.blocks).some((item) =>
        item.type !== 'bomb' && rectanglesOverlap(block, item, 8));
      if (collision) {
        if (!botPlacement) setToast('Esse espaço está ocupado!');
        return false;
      }
    }
    state.blocks.push(block);
    player.buildUsed = true;
    if (!botPlacement) {
      state.selected[owner] = type;
      sound(type === 'bomb' ? 'bomb' : 'place');
      spawnParticles(px, py, type === 'spikes' ? '#f07852' : '#d3f36b', 8);
      if (onlineRole === 'host') broadcastState();
    }
    updateMysteryBoxUI();
    return true;
  }

  function rectanglesOverlap(a, b, padding = 0) {
    return a.x < b.x + b.w - padding && a.x + a.w > b.x + padding
      && a.y < b.y + b.h - padding && a.y + a.h > b.y + padding;
  }

  function snapBuildX(x) {
    const maxX = Math.floor((currentMap().goalX - 120) / BUILD_GRID) * BUILD_GRID;
    return Math.max(400, Math.min(maxX, Math.round(x / BUILD_GRID) * BUILD_GRID));
  }

  function snapBuildY(y) {
    const minY = 220;
    const maxY = minY + Math.floor((615 - minY) / BUILD_GRID) * BUILD_GRID;
    return Math.max(minY, Math.min(maxY, minY + Math.round((y - minY) / BUILD_GRID) * BUILD_GRID));
  }

  function toggleReady() {
    if (!state || state.phase !== 'build' || ready) return;
    const player = getLocalPlayer();
    if (!player?.buildRevealed) {
      setToast('Abra a caixa e escolha uma peça antes de ficar pronto.');
      return;
    }
    ready = true;
    if (boxOpen) {
      boxOpen = false;
      renderMysteryBox();
    }
    state.readyIds.add(onlineRole === 'client' ? myPeerId : state.players[0].id);
    if (onlineRole === 'client') {
      sendNetwork({ kind: 'ready' });
    }
    sound('select');
    updateUI();
  }

  function beginRace() {
    if (!state || state.phase !== 'build') return;
    state.phase = 'race';
    state.phaseTime = RACE_TIME;
    state.raceElapsed = 0;
    state.finishSequence = 0;
    state.readyIds.clear();
    ready = false;
    state.players.forEach((player) => {
      player.input = { left: false, right: false, jump: false, sprint: false };
      player.finishTime = null;
      player.finishOrder = null;
    });
    sound('start');
    setToast('Valendo! Corram até a bandeira!');
    updateUI();
  }

  function nextRound() {
    if (!state || state.gameOver) return;
    if (state.round >= ROUND_LIMIT || state.players.some((player) => player.score >= TARGET_SCORE)) {
      endGame();
      return;
    }
    resetRoundEntities();
    if (onlineRole === 'host') broadcastState();
  }

  function finishRound() {
    if (!state || state.roundEnded) return;
    state.roundEnded = true;
    const finishers = state.players.filter((p) => p.finished)
      .sort((a, b) => a.finishTime - b.finishTime || a.finishOrder - b.finishOrder);
    const allReachedSafely = finishers.length === state.players.length && state.players.every((p) => p.kills === 0);
    const rewards = [];
    if (!allReachedSafely) {
      finishers.forEach((player, rank) => {
        const points = 10 + (rank === 0 ? 5 : 0);
        player.score += points;
        rewards.push(`${player.name} +${points}`);
      });
    } else {
      rewards.push('Todos chegaram! Ninguém marcou pontos.');
    }
    for (const player of state.players) {
      const coinPoints = player.coins * 2;
      const trapPoints = player.kills * 4;
      player.score += coinPoints + trapPoints;
      if (coinPoints || trapPoints) rewards.push(`${player.name} +${coinPoints + trapPoints}`);
    }
    state.phase = 'results';
    showResult(allReachedSafely ? 'Que corrida tranquila!' : finishers.length ? `${finishers[0].name} chegou primeiro!` : 'A pista venceu!', allReachedSafely ? 'Se todo mundo chega sem dificuldades, ninguém ganha pontos. Caprichem nas armadilhas!' : 'Moedas valem 2 pontos; uma eliminação causada pela sua armadilha vale 4.', false, rewards);
    sound('win');
    updateUI();
    if (onlineRole === 'host') broadcastState();
    const roundState = state;
    setTimeout(() => {
      if (state !== roundState || onlineRole === 'client' || state.gameOver) return;
      nextRound();
    }, 4500);
  }

  function showResult(title, copy, final, rewards = []) {
    ui.resultTitle.textContent = title;
    ui.resultCopy.textContent = copy;
    ui.resultPoints.replaceChildren();
    for (const reward of rewards) {
      const item = document.createElement('span');
      item.textContent = reward;
      ui.resultPoints.append(item);
    }
    if (final) {
      const back = document.createElement('button');
      back.className = 'ready-button';
      back.textContent = 'VOLTAR AO MENU';
      back.addEventListener('click', returnToMenu);
      ui.resultPoints.append(back);
    }
    ui.result.classList.remove('hidden');
  }

  function hideResult() {
    ui.result.classList.add('hidden');
  }

  function getInput(player) {
    if (onlineRole === 'client') return { left: false, right: false, jump: false, sprint: false };
    const gamepad = getGamepadInput();
    const localInput = {
      left: keys.has('ArrowLeft') || keys.has('KeyA') || gamepad.left,
      right: keys.has('ArrowRight') || keys.has('KeyD') || gamepad.right,
      jump: keys.has('Space') || keys.has('ArrowUp') || keys.has('KeyW') || gamepad.jump,
      sprint: keys.has('ShiftLeft') || keys.has('ShiftRight') || gamepad.sprint,
    };
    return localInput;
  }

  function getGamepadInput() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = [...pads].find(Boolean);
    if (!pad) return { left: false, right: false, jump: false, sprint: false };
    return {
      left: pad.axes[0] < -0.35 || Boolean(pad.buttons[14]?.pressed),
      right: pad.axes[0] > 0.35 || Boolean(pad.buttons[15]?.pressed),
      jump: Boolean(pad.buttons[0]?.pressed || pad.buttons[3]?.pressed),
      sprint: Boolean(pad.buttons[1]?.pressed || pad.buttons[5]?.pressed),
    };
  }

  function sprinklerIsActive(sprinkler, clock) {
    return (clock + sprinkler.phase) % 5.2 < 2;
  }

  function botInput(player, dt) {
    if (player.dead || player.finished || state.phase !== 'race') return { left: false, right: false, jump: false, sprint: false };
    const profile = BOT_PROFILES[difficulty] || BOT_PROFILES.normal;
    player.botJumpCooldown = Math.max(0, player.botJumpCooldown - dt);
    player.botJumpTimer = Math.max(0, player.botJumpTimer - dt);
    player.botWallJumpTimer = Math.max(0, player.botWallJumpTimer - dt);

    const solids = getSolids();
    const feet = player.y + player.h;
    const support = solids
      .filter((platform) => player.x + player.w > platform.x + 4
        && player.x < platform.x + platform.w - 4
        && Math.abs(feet - platform.y) < 16)
      .sort((a, b) => Math.abs(feet - a.y) - Math.abs(feet - b.y))[0];
    const nextPlatform = support && solids
      .filter((platform) => platform !== support
        && platform.x >= support.x + support.w - 20
        && platform.x - (support.x + support.w) < 360
        && platform.y >= support.y - 175
        && platform.y <= support.y + 125)
      .sort((a, b) => a.x - b.x)[0];
    const gapWidth = nextPlatform ? nextPlatform.x - (support.x + support.w) : Infinity;
    const edgeDistance = support ? support.x + support.w - (player.x + player.w) : Infinity;
    const spikeAhead = state.blocks.some((block) => block.active && block.type === 'spikes'
      && block.x + block.w > player.x + player.w
      && block.x - (player.x + player.w) < 145
      && Math.abs(block.y - feet) < 90);
    const coinAhead = state.coins.some((coin) => !coin.taken
      && coin.x > player.x + 12 && coin.x - player.x < 260
      && coin.y < feet + 34 && coin.y > player.y - 150
      && Math.random() < profile.coinGreed);
    const harvesterAhead = state.harvester
      && Math.abs(state.harvester.x + state.harvester.w / 2 - (player.x + player.w / 2)) < profile.hazardLookahead;
    const boulderAhead = state.boulders.some((boulder) => boulder.active
      && Math.abs(boulder.x - (player.x + player.w / 2)) < profile.hazardLookahead + boulder.radius
      && Math.abs(boulder.y - feet) < 110);
    const windmillAhead = (currentMap().windmills || []).some((mill) =>
      Math.abs(mill.x - (player.x + player.w / 2)) < profile.hazardLookahead + mill.radius * 0.45
      && Math.abs(mill.y - (player.y + player.h / 2)) < 115);
    const sprinklerAhead = (currentMap().sprinklers || []).some((sprinkler) =>
      Math.abs(sprinkler.x - player.x) < profile.hazardLookahead
      && sprinklerIsActive(sprinkler, state.sprinklerClock));
    const hazardAhead = harvesterAhead || boulderAhead || windmillAhead || sprinklerAhead;
    const jumpNeeded = Boolean(
      (support && nextPlatform && gapWidth > 22 && edgeDistance < profile.jumpLookahead && edgeDistance > -22)
      || (support && !nextPlatform && edgeDistance < profile.jumpLookahead * 0.65 && edgeDistance > -15)
      || (player.grounded && (spikeAhead || hazardAhead || coinAhead))
    );

    if (player.wall && !player.grounded && player.botJumpCooldown === 0) {
      player.botJumpTimer = 0.36;
      player.botJumpCooldown = 0.42;
      player.botWallJumpTimer = 0.14;
    } else if (jumpNeeded && player.grounded && player.botJumpCooldown === 0) {
      if (Math.random() >= profile.mistakeChance || hazardAhead) {
        player.botJumpTimer = difficulty === 'hard' ? 0.5 : difficulty === 'normal' ? 0.42 : 0.28;
      }
      player.botJumpCooldown = difficulty === 'hard' ? 0.27 : difficulty === 'normal' ? 0.36 : 0.54;
    }

    const hesitation = Math.random() < profile.mistakeChance * 0.08;
    const wallEscape = player.botWallJumpTimer > 0;
    const jumpDirection = player.wall === 1 ? -1 : 1;
    return {
      left: wallEscape && jumpDirection < 0,
      right: !hesitation && (!wallEscape || jumpDirection > 0),
      jump: player.botJumpTimer > 0,
      sprint: profile.speed,
    };
  }

  function update(dt, time) {
    if (!state) return;
    for (const player of state.players) {
      if (!player.finished) continue;
      player.danceTime += dt;
      player.danceConfettiTimer -= dt;
      if (player.danceConfettiTimer <= 0) {
        spawnParticles(player.x + player.w / 2, player.y + 8, ['#ffe17b', '#d3f36b', '#f47d66', '#faf3dc'][Math.floor(Math.random() * 4)], 2);
        player.danceConfettiTimer = 0.22;
      }
    }
    updateParticles(dt);
    if (onlineRole === 'client') {
      updateNetworkPlayers(dt);
      const input = {
        left: keys.has('ArrowLeft') || keys.has('KeyA') || getGamepadInput().left,
        right: keys.has('ArrowRight') || keys.has('KeyD') || getGamepadInput().right,
        jump: keys.has('Space') || keys.has('ArrowUp') || keys.has('KeyW') || getGamepadInput().jump,
        sprint: keys.has('ShiftLeft') || keys.has('ShiftRight') || getGamepadInput().sprint,
      };
      if (time - lastNetworkSend > 40) {
        sendNetwork({ kind: 'input', input });
        lastNetworkSend = time;
      }
      cameraX = updateCamera();
      return;
    }
    if (state.phase === 'build') {
      state.phaseTime = Math.max(0, state.phaseTime - dt);
      const humanPlayers = state.players.filter((player) => !player.bot);
      if (state.phaseTime <= 0 || humanPlayers.every((player) => state.readyIds.has(player.id))) beginRace();
    } else if (state.phase === 'race') {
      state.phaseTime = Math.max(0, state.phaseTime - dt);
      state.raceElapsed += dt;
      updateMapMechanics(dt);
      updateBlocks(dt);
      for (const block of state.blocks) {
        if (block.type === 'crumble') block.stepped = false;
      }
      for (const player of state.players) {
        if (player.dead || player.finished) continue;
        player.input = player.bot ? botInput(player, dt) : getInput(player);
        updatePlayer(player, dt);
      }
      updateCrumblePlatforms(dt);
      updateProjectiles(dt);
      updateCoins();
      const activePlayers = state.players.filter((player) => !player.dead && !player.finished);
      if (!activePlayers.length || state.phaseTime <= 0) finishRound();
    } else if (state.phase === 'results') {
    }
    cameraX = updateCamera();
    updateUI();
    if (onlineRole === 'host' && time - lastNetworkSend > 65) {
      broadcastState();
      lastNetworkSend = time;
    }
    pressed.clear();
  }

  function updateMapMechanics(dt) {
    const map = currentMap();
    if (state.harvester) {
      const vehicle = state.harvester;
      vehicle.x += vehicle.dir * vehicle.speed * dt;
      if (vehicle.x < 330) {
        vehicle.x = 330;
        vehicle.dir = 1;
        vehicle.alerted = false;
      } else if (vehicle.x > map.goalX + 200) {
        vehicle.x = map.goalX + 200;
        vehicle.dir = -1;
        vehicle.alerted = false;
      }
      vehicle.warningCooldown = Math.max(0, (vehicle.warningCooldown || 0) - dt);
      const local = state.players.find((player) => !player.bot);
      if (local && !local.dead && !local.finished
        && Math.abs(local.x - vehicle.x) < 420 && vehicle.warningCooldown === 0) {
        setToast('Cuidado! A colheitadeira está cruzando a pista!');
        vehicle.warningCooldown = 7;
      }
    }
    state.windmillAngle = (state.windmillAngle + dt * 1.65) % (Math.PI * 2);
    state.sprinklerClock += dt;
    for (const boulder of state.boulders) {
      if (!boulder.active) continue;
      boulder.x += boulder.vx * dt;
      boulder.y += boulder.vy * dt;
      boulder.angle += boulder.vx * dt / boulder.radius;
      if (boulder.x + boulder.radius < 0
        || boulder.x - boulder.radius > map.goalX + map.goalWidth
        || boulder.y + boulder.radius < 0
        || boulder.y - boulder.radius > HEIGHT) boulder.active = false;
    }
    state.boulders = state.boulders.filter((boulder) => boulder.active);
  }

  function updatePlayer(player, dt) {
    const input = player.input;
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const maxSpeed = input.sprint ? 420 : 310;
    const accel = player.grounded ? 2500 : 1500;
    if (dir) {
      player.vx += dir * accel * dt;
      player.vx = Math.max(-maxSpeed, Math.min(maxSpeed, player.vx));
      player.facing = dir;
    } else {
      player.vx *= Math.pow(player.grounded ? 0.0007 : 0.2, dt);
      if (Math.abs(player.vx) < 8) player.vx = 0;
    }
    player.sprint = input.sprint ? Math.min(1, player.sprint + dt * 3) : Math.max(0, player.sprint - dt * 4);
    player.anim += dt * (Math.abs(player.vx) > 20 ? 10 + player.sprint * 5 : 2);
    if (player.grounded) player.coyote = 0.11;
    else player.coyote = Math.max(0, player.coyote - dt);
    if (input.jump && !player.jumpHeld && (player.grounded || player.coyote > 0 || player.wall)) {
      if (player.wall && !player.grounded) {
        player.vx = -player.wall * 380;
        player.vy = -640;
        player.facing = -player.wall;
      } else {
        player.vy = -625;
      }
      player.grounded = false;
      player.coyote = 0;
      player.jumpHeld = 0;
      spawnParticles(player.x + player.w / 2, player.y + player.h, '#f4e3b4', 9);
      sound('jump');
    }
    if (input.jump && player.vy < 0) {
      player.jumpHeld += dt;
      if (player.jumpHeld < 0.18) player.vy -= 950 * dt;
    }
    if (!input.jump && player.vy < -120) player.vy *= 0.58;
    player.jumpHeld = input.jump ? player.jumpHeld : 0;

    const wasGrounded = player.grounded;
    const previousX = player.x;
    player.vy = Math.min(1050, player.vy + GRAVITY * dt);
    player.x += player.vx * dt;
    player.wall = 0;
    for (const solid of getSolids()) {
      if (!rectanglesOverlap(player, solid)) continue;
      if (player.vx > 0 && player.x + player.w <= solid.x + player.vx * dt + 4) {
        player.x = solid.x - player.w;
        player.wall = 1;
      } else if (player.vx < 0 && player.x >= solid.x + solid.w + player.vx * dt - 4) {
        player.x = solid.x + solid.w;
        player.wall = -1;
      }
      player.vx = 0;
    }
    player.y += player.vy * dt;
    player.grounded = false;
    for (const solid of getSolids()) {
      if (!rectanglesOverlap(player, solid)) continue;
      if (player.vy > 0 && player.y + player.h - player.vy * dt <= solid.y + 8) {
        const impactVelocity = player.vy;
        player.y = solid.y - player.h;
        player.vy = 0;
        player.grounded = true;
        if (!wasGrounded && impactVelocity > 100) spawnParticles(player.x + player.w / 2, player.y + player.h, '#d6c59c', 5);
        if (solid.type === 'spring') {
          player.vy = -870;
          player.grounded = false;
          sound('spring');
          spawnParticles(player.x + player.w / 2, player.y + player.h, '#d3f36b', 12);
        }
        if (solid.type === 'crumble') solid.stepped = true;
      } else if (player.vy < 0 && player.y >= solid.y + solid.h - 4) {
        player.y = solid.y + solid.h;
        player.vy = 0;
      }
    }
    state.blocks = state.blocks.filter((block) => !block.broken);
    if (player.wall && !player.grounded && player.vy > 150) player.vy = 150;
    for (const block of state.blocks) {
      if (!block.active) continue;
      if (block.type === 'spikes' && rectanglesOverlap(player, { x: block.x + 8, y: block.y + 9, w: block.w - 16, h: block.h - 8 })) {
        killPlayer(player, block.owner);
      } else if (block.type === 'fan'
        && Math.abs(player.x + player.w / 2 - (block.x + block.w / 2)) < 110
        && player.y + player.h >= block.y - 190
        && player.y <= block.y + block.h + 20) {
        player.vy -= 460 * dt;
        player.vx += Math.sign(player.x - block.x) * 55 * dt;
      }
    }
    if (player.dead) return;
    if (state.harvester && rectanglesOverlap(player, state.harvester)) killPlayer(player, null);
    for (const boulder of state.boulders) {
      if (boulder.active && rectanglesOverlap(player, {
        x: boulder.x - boulder.radius, y: boulder.y - boulder.radius,
        w: boulder.radius * 2, h: boulder.radius * 2,
      })) {
        boulder.active = false;
        spawnParticles(boulder.x, boulder.y, '#b88b60', 24);
        killPlayer(player, boulder.owner);
      }
    }
    for (const mill of currentMap().windmills || []) {
      const px = player.x + player.w / 2;
      const py = player.y + player.h / 2;
      if (Math.hypot(px - mill.x, py - mill.y) < mill.radius + 22
        && windmillBladeHits(px, py, mill.x, mill.y, mill.radius, state.windmillAngle)) {
        killPlayer(player, null);
      }
    }
    for (const sprinkler of currentMap().sprinklers || []) {
      if (sprinklerIsActive(sprinkler, state.sprinklerClock)
        && rectanglesOverlap(player, { x: sprinkler.x - 26, y: sprinkler.y - 185, w: 52, h: 185 })) {
        killPlayer(player, null);
        spawnParticles(sprinkler.x, player.y + player.h / 2, '#9de9ed', 14);
      }
    }
    if (player.dead) return;
    if (player.y > HEIGHT + 200) killPlayer(player, null);
    const goalGround = currentMap().platforms.find((platform) => platform.type === 'goal-ground');
    const finishZone = goalGround && {
      x: goalGround.x + goalGround.w - 35,
      y: goalGround.y - 100,
      w: 60,
      h: goalGround.h + 100,
    };
    if (finishZone && rectanglesOverlap(player, finishZone)) {
      player.finished = true;
      const horizontalTravel = player.x - previousX;
      const crossingFraction = horizontalTravel > 0
        ? Math.max(0, Math.min(1, (finishZone.x - (previousX + player.w)) / horizontalTravel))
        : 1;
      player.finishTime = state.raceElapsed - dt + dt * crossingFraction;
      player.finishOrder = ++state.finishSequence;
      player.vx = 0; player.vy = 0;
      player.danceTime = 0;
      player.danceConfettiTimer = 0;
      sound('win');
      spawnParticles(player.x, player.y, '#d3f36b', 18);
      setToast(`${player.name} chegou à bandeira!`);
    }
    player.invulnerable = Math.max(0, player.invulnerable - dt);
    if (player.deaths > 0) player.flash += dt * 10;
  }

  function getSolids() {
    return state.platforms.concat(state.blocks.filter((block) =>
      block.active && ['wood', 'spring', 'crumble'].includes(block.type)));
  }

  function updateCrumblePlatforms(dt) {
    for (const block of state.blocks) {
      if (block.type !== 'crumble' || !block.active) continue;
      block.timer = block.stepped ? (block.timer || 0) + dt : 0;
      if (block.timer > 0.65) {
        block.broken = true;
        spawnParticles(block.x + block.w / 2, block.y, '#c99756', 10);
      }
      block.stepped = false;
    }
    state.blocks = state.blocks.filter((block) => !block.broken);
  }

  function updateBlocks(dt) {
    for (const block of state.blocks) {
      if (block.cooldown > 0) block.cooldown -= dt;
      if (block.type === 'bomb' && block.active) {
        block.fuse -= dt;
        if (block.fuse <= 0) {
          block.active = false;
          block.exploded = true;
          block.explosionTimer = BOMB_BLAST_TIME;
          spawnParticles(block.x + block.w / 2, block.y + block.h / 2, '#ff704c', 25);
          sound('bomb');
          const centerX = block.x + block.w / 2;
          const centerY = block.y + block.h / 2;
          for (const other of state.blocks) {
            if (other === block) continue;
            const distance = Math.hypot(other.x + other.w / 2 - centerX, other.y + other.h / 2 - centerY);
            if (distance >= BOMB_BLAST_RADIUS) continue;
            if (other.type === 'bomb' && other.active) other.fuse = Math.min(other.fuse, 0.12);
            else other.active = false;
          }
          for (const player of state.players) {
            const distance = Math.hypot(player.x + player.w / 2 - centerX, player.y + player.h / 2 - centerY);
            if (!player.dead && !player.finished && distance < BOMB_PLAYER_RADIUS) killPlayer(player, block.owner);
          }
        }
      } else if (block.type === 'bomb' && block.exploded) {
        block.explosionTimer -= dt;
      }
      if (block.type === 'cannon' && block.active && block.cooldown <= 0) {
        block.cooldown = 2.8;
        state.projectiles.push({
          x: block.x + block.w / 2, y: block.y + block.h / 2,
          vx: -320 * Math.cos(block.angle || 0), vy: -320 * Math.sin(block.angle || 0),
          r: 12, owner: block.owner,
        });
        sound('cannon');
      }
    }
    state.blocks = state.blocks.filter((block) =>
      block.active || (block.type === 'bomb' && block.exploded && block.explosionTimer > 0));
  }

  function updateProjectiles(dt) {
    for (const ball of state.projectiles) {
      ball.vy += 430 * dt;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      for (const player of state.players) {
        if (player.dead || player.finished || player.id === ball.owner) continue;
        if (ball.x > player.x && ball.x < player.x + player.w && ball.y > player.y && ball.y < player.y + player.h) {
          killPlayer(player, ball.owner);
          ball.dead = true;
        }
      }
    }
    state.projectiles = state.projectiles.filter((ball) => !ball.dead && ball.x > cameraX - 100 && ball.x < WORLD_WIDTH + 100 && ball.y < HEIGHT + 80);
  }

  function updateCoins() {
    for (const coin of state.coins) {
      if (coin.taken) continue;
      for (const player of state.players) {
        if (!player.dead && !player.finished && rectanglesOverlap(player, { x: coin.x - 12, y: coin.y - 12, w: 24, h: 24 })) {
          coin.taken = true;
          player.coins++;
          sound('coin');
          spawnParticles(coin.x, coin.y, '#ffe27a', 9);
          if (state.mapId === 'boulder') {
            const map = currentMap();
            const spawn = map.boulderSpawns[coin.phase % map.boulderSpawns.length];
            const speedScale = difficulty === 'hard' ? 510 / 435 : 1;
            state.boulders.push({
              ...spawn, vx: spawn.vx * speedScale, vy: spawn.vy * speedScale,
              radius: 39, angle: 0,
              owner: null, active: true,
            });
            setToast('Moeda coletada! Uma pedra desce pela pedreira!');
          }
          break;
        }
      }
    }
  }

  function killPlayer(player, ownerId) {
    if (player.dead || player.finished) return;
    player.dead = true;
    player.deaths++;
    player.vx = 0; player.vy = 0;
    spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#f27859', 20);
    sound('death');
    if (ownerId && ownerId !== player.id) {
      const owner = state.players.find((p) => p.id === ownerId);
      if (owner) owner.kills++;
    }
    setToast(`${player.name} foi eliminado!`);
  }

  function updateCamera() {
    const local = state.players.find((p) => p.id === (onlineRole === 'client' ? myPeerId : state.players[0].id)) || state.players[0];
    let targetZoom = 1;
    let targetFocusX;
    if (local.dead) {
      const focusPlayers = state.players.filter((player) => !player.dead);
      const playersToFocus = focusPlayers.length ? focusPlayers : state.players;
      const left = Math.min(...playersToFocus.map((player) => player.x));
      const right = Math.max(...playersToFocus.map((player) => player.x + player.w));
      const span = Math.max(1, right - left + 120);
      targetZoom = Math.max(0.55, Math.min(0.72, WIDTH * 0.82 / span));
      targetFocusX = (left + right) / 2;
    } else {
      const targetLeft = Math.max(0, Math.min(WORLD_WIDTH - WIDTH, local.x - WIDTH * 0.36));
      targetFocusX = targetLeft + WIDTH / 2;
    }
    cameraZoom += (targetZoom - cameraZoom) * 0.12;
    cameraFocusX += (targetFocusX - cameraFocusX) * 0.12;
    cameraX = cameraFocusX - WIDTH / (2 * cameraZoom);
    return cameraX;
  }

  function spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 25 + Math.random() * 180;
      particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 35, life: .35 + Math.random() * .55, max: .9, size: 2 + Math.random() * 4, color });
    }
  }

  function updateParticles(dt) {
    particles = particles.filter((particle) => {
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 270 * dt;
      particle.vx *= 0.98;
      return particle.life > 0;
    });
    state.particles = particles;
  }

  function setToast(message) {
    ui.toast.textContent = message;
    ui.toast.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => ui.toast.classList.add('hidden'), 1900);
  }

  function sound(type) {
    if (!soundOn) return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audioContext.state === 'suspended') audioContext.resume();
      const now = audioContext.currentTime;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const presets = {
        jump: [440, 680, .12, 'sine'], place: [260, 420, .09, 'triangle'],
        select: [360, 460, .06, 'sine'], spring: [300, 850, .22, 'sine'],
        coin: [680, 1040, .13, 'sine'], death: [220, 80, .28, 'sawtooth'],
        win: [520, 880, .28, 'triangle'], start: [340, 540, .16, 'sine'],
        bomb: [140, 50, .4, 'sawtooth'], cannon: [180, 90, .15, 'square'],
      };
      const [from, to, duration, wave] = presets[type] || presets.select;
      oscillator.type = wave;
      oscillator.frequency.setValueAtTime(from, now);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, to), now + duration);
      gain.gain.setValueAtTime(.0001, now);
      gain.gain.exponentialRampToValueAtTime(.12, now + .015);
      gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
      oscillator.connect(gain); gain.connect(audioContext.destination);
      oscillator.start(now); oscillator.stop(now + duration + .02);
    } catch (error) {
      console.warn('O áudio não pôde ser iniciado:', error);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    ctx.save();
    ctx.translate(WIDTH / 2, 620);
    ctx.scale(cameraZoom, cameraZoom);
    ctx.translate(-WIDTH / 2, -620);
    drawBackground();
    ctx.restore();
    if (state) {
      ctx.save();
      ctx.translate(WIDTH / 2, 620);
      ctx.scale(cameraZoom, cameraZoom);
      ctx.translate(-cameraFocusX, -620);
      drawMapScenery();
      drawPlatforms();
      if (state.phase === 'build') drawBuildGrid();
      drawMapMechanics();
      if (state.harvester) drawHarvester(state.harvester);
      drawCoins();
      drawBlocks();
      drawProjectiles();
      drawPlayers();
      drawParticles();
      if (state.phase === 'build') drawPlacementGhost();
      ctx.restore();
      drawLighting();
    }
  }

  function drawBackground() {
    const theme = currentMap().theme;
    const horizontalOverhang = WIDTH * (1 / cameraZoom - 1) / 2;
    const topOverhang = 620 * (1 / cameraZoom - 1);
    const bottomOverhang = (HEIGHT - 620) * (1 / cameraZoom - 1);
    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, theme[0]); sky.addColorStop(.59, theme[1]); sky.addColorStop(1, theme[2]);
    ctx.fillStyle = sky;
    ctx.fillRect(-horizontalOverhang, -topOverhang, WIDTH + horizontalOverhang * 2, HEIGHT + topOverhang + bottomOverhang);
    const sunX = 930 - cameraX * .08;
    const sunGlow = ctx.createRadialGradient(sunX, 155, 20, sunX, 155, 175);
    sunGlow.addColorStop(0, '#fff0bdcc'); sunGlow.addColorStop(1, '#fff0bd00');
    ctx.fillStyle = sunGlow; ctx.fillRect(sunX - 180, -20, 360, 360);
    ctx.fillStyle = '#ffe4a8'; ctx.beginPath(); ctx.arc(sunX, 155, 55, 0, Math.PI * 2); ctx.fill();
    if (sunFaceImage.complete && sunFaceImage.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath(); ctx.arc(sunX, 155, 55, 0, Math.PI * 2); ctx.clip();
      ctx.globalAlpha = .14;
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(sunFaceImage, sunX - 50, 116, 100, 78);
      ctx.restore();
    }
    drawCloud(165 - cameraX * .18, 140, .9); drawCloud(570 - cameraX * .16, 95, .65);
    drawCloud(1080 - cameraX * .13, 190, .8); drawCloud(1410 - cameraX * .14, 105, 1);
    drawHillLayer(currentMap().scenery === 'quarry' ? '#9a8974' : '#bd8068', 380, 70, .12, 340);
    drawHillLayer(currentMap().scenery === 'quarry' ? '#82877c' : '#81916d', 460, 92, .23, 260);
    if (currentMap().scenery === 'field') drawBarnParallax();
    drawHillLayer(currentMap().scenery === 'quarry' ? '#666f67' : '#53684c', 535, 85, .33, 190);
    ctx.fillStyle = '#405744';
    ctx.fillRect(-horizontalOverhang, 620, WIDTH + horizontalOverhang * 2, (HEIGHT - 620) / cameraZoom);
    for (let i = 0; i < 60; i++) {
      const x = ((i * 83 - cameraX * .5) % (WIDTH + 50) + WIDTH + 50) % (WIDTH + 50);
      ctx.strokeStyle = i % 2 ? '#70815a' : '#91a16b';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, 620); ctx.lineTo(x - 6, 607 + (i % 5) * 2); ctx.stroke();
    }
  }

  function drawCloud(x, y, scale) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.fillStyle = '#fff0d4aa';
    ctx.beginPath(); ctx.arc(0, 9, 21, 0, Math.PI * 2); ctx.arc(24, 0, 29, 0, Math.PI * 2); ctx.arc(51, 10, 20, 0, Math.PI * 2); ctx.fillRect(0, 9, 51, 20); ctx.fill(); ctx.restore();
  }

  function drawHillLayer(color, baseY, amplitude, speed, gap) {
    const horizontalOverhang = WIDTH * (1 / cameraZoom - 1) / 2;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(-horizontalOverhang, HEIGHT);
    for (let x = -gap - horizontalOverhang; x <= WIDTH + gap + horizontalOverhang; x += gap) {
      const px = x - ((cameraX * speed) % gap);
      const y = baseY + Math.sin((x + cameraX * speed) * .003) * amplitude;
      ctx.quadraticCurveTo(px + gap / 2, y - amplitude * .72, px + gap, y);
    }
    ctx.lineTo(WIDTH + horizontalOverhang, HEIGHT); ctx.closePath(); ctx.fill();
  }

  function drawBarnParallax() {
    const x = ((880 - cameraX * .24) % (WIDTH + 400) + WIDTH + 400) % (WIDTH + 400) - 200;
    ctx.fillStyle = '#6f4a40'; ctx.beginPath(); ctx.moveTo(x, 455); ctx.lineTo(x + 78, 397); ctx.lineTo(x + 156, 455); ctx.fill();
    ctx.fillStyle = '#a65448'; ctx.fillRect(x + 13, 455, 130, 105);
    ctx.fillStyle = '#f2c084'; ctx.fillRect(x + 58, 489, 40, 71);
    ctx.strokeStyle = '#ecd0a0'; ctx.lineWidth = 3; ctx.strokeRect(x + 108, 472, 19, 20);
  }

  function drawPlatforms() {
    for (const platform of state.platforms) drawPlatform(platform);
  }

  function drawMapScenery() {
    const scene = currentMap().scenery;
    for (let x = 170; x < currentMap().goalX; x += 310) {
      if (scene === 'quarry') {
        ctx.fillStyle = '#77766b';
        ctx.beginPath(); ctx.moveTo(x, 620); ctx.lineTo(x + 24, 570); ctx.lineTo(x + 57, 620); ctx.fill();
        ctx.fillStyle = '#a59a80';
        ctx.beginPath(); ctx.moveTo(x + 43, 620); ctx.lineTo(x + 70, 586); ctx.lineTo(x + 92, 620); ctx.fill();
      } else {
        ctx.fillStyle = scene === 'sprinkler' ? '#6d8250' : '#84945a';
        for (let row = 0; row < 3; row++) {
          ctx.beginPath();
          ctx.ellipse(x + row * 24, 611 - (row % 2) * 5, 28, 8, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (scene === 'field' && x % 620 < 310) drawHayBale(x + 130, 585);
    }
    if (scene === 'field') {
      for (let x = 95; x < currentMap().goalX + 220; x += 240) drawCropRow(x, 584);
      drawFieldRoad(currentMap().goalX + 400);
      drawTractorRouteSign(210, 542);
    }
    if (scene === 'sprinkler') {
      for (const sprinkler of currentMap().sprinklers) {
        ctx.fillStyle = '#76543b'; ctx.fillRect(sprinkler.x - 4, sprinkler.y - 20, 8, 25);
        ctx.strokeStyle = '#c9dfb1'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(sprinkler.x - 20, sprinkler.y - 19); ctx.lineTo(sprinkler.x + 20, sprinkler.y - 19); ctx.stroke();
        ctx.fillStyle = '#b2d8d1'; ctx.beginPath(); ctx.arc(sprinkler.x, sprinkler.y - 19, 7, 0, Math.PI * 2); ctx.fill();
      }
    }
    for (let x = 120; x < currentMap().goalX; x += 540) {
      if (x % 3 === 0) drawFenceSegment(x, 607);
    }
  }

  function drawCropRow(x, baseY) {
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const plantX = x + i * 19;
      const height = 25 + (i % 3) * 5;
      const topY = baseY - height;
      ctx.strokeStyle = i % 2 ? '#778d45' : '#899b50';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(plantX, baseY); ctx.lineTo(plantX + (i % 2 ? 2 : -2), topY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(plantX, baseY - 12); ctx.quadraticCurveTo(plantX - 10, baseY - 22, plantX - 12, baseY - 17); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(plantX, baseY - 16); ctx.quadraticCurveTo(plantX + 10, baseY - 27, plantX + 12, baseY - 21); ctx.stroke();
      ctx.fillStyle = '#d6bd69';
      ctx.beginPath(); ctx.ellipse(plantX + 1, topY + 9, 3, 7, -.1, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawFieldRoad(endX) {
    ctx.fillStyle = '#75543a'; ctx.fillRect(0, 580, endX, 44);
    ctx.fillStyle = '#b28a52'; ctx.fillRect(0, 580, endX, 4);
    ctx.fillStyle = '#4d3b2c'; ctx.fillRect(0, 588, endX, 3); ctx.fillRect(0, 612, endX, 3);
    ctx.fillStyle = '#d5b568';
    for (let x = 34; x < endX; x += 108) ctx.fillRect(x, 600, 46, 3);
    ctx.fillStyle = '#49382b'; ctx.fillRect(0, 620, endX, 4);
  }

  function drawTractorRouteSign(x, y) {
    ctx.save();
    ctx.fillStyle = '#775337'; ctx.fillRect(x + 13, y + 20, 6, 39); ctx.fillRect(x + 111, y + 20, 6, 39);
    ctx.fillStyle = '#dfc181'; ctx.fillRect(x, y, 130, 25);
    ctx.strokeStyle = '#745538'; ctx.lineWidth = 2; ctx.strokeRect(x, y, 130, 25);
    ctx.fillStyle = '#51402d'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('ROTA DO TRATOR', x + 65, y + 13);
    ctx.restore();
  }

  function drawFenceSegment(x, y) {
    ctx.strokeStyle = '#bea278'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, y - 28); ctx.lineTo(x + 104, y - 28); ctx.moveTo(x, y - 10); ctx.lineTo(x + 104, y - 10); ctx.stroke();
    ctx.fillStyle = '#d1b288';
    for (const postX of [x + 7, x + 51, x + 97]) ctx.fillRect(postX - 4, y - 40, 8, 48);
  }

  function drawHayBale(x, y) {
    ctx.fillStyle = '#9b7542'; roundedRect(x, y - 25, 50, 26, 5); ctx.fill();
    ctx.fillStyle = '#d4ac63'; roundedRect(x + 3, y - 30, 47, 26, 5); ctx.fill();
    ctx.strokeStyle = '#f0d087'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 16, y - 27); ctx.lineTo(x + 16, y - 5); ctx.moveTo(x + 38, y - 27); ctx.lineTo(x + 38, y - 5); ctx.stroke();
  }

  function drawMapMechanics() {
    if (state.mapId === 'boulder') {
      for (const boulder of state.boulders) drawBoulder(boulder);
    }
    for (const mill of currentMap().windmills || []) drawWindmill(mill, state.windmillAngle);
    if (currentMap().scenery === 'sprinkler') {
      for (const sprinkler of currentMap().sprinklers) drawSprinkler(sprinkler, state.sprinklerClock);
    }
  }

  function drawHarvester(vehicle) {
    const facing = vehicle.dir;
    ctx.save(); ctx.translate(vehicle.x + vehicle.w / 2, vehicle.y + vehicle.h / 2); ctx.scale(facing, 1);
    ctx.fillStyle = '#29392d55'; ctx.beginPath(); ctx.ellipse(0, 36, 100, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#354533';
    for (const wheelX of [-52, 48]) {
      ctx.beginPath(); ctx.arc(wheelX, 24, wheelX === -52 ? 23 : 17, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#aeb18b'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(wheelX, 24, wheelX === -52 ? 13 : 9, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#86a342'; roundedRect(-78, -21, 137, 48, 9); ctx.fill();
    ctx.fillStyle = '#c6d266'; roundedRect(-69, -29, 68, 13, 5); ctx.fill();
    ctx.fillStyle = '#5c7740'; ctx.fillRect(-18, -62, 64, 42);
    ctx.fillStyle = '#c3e1c2'; ctx.fillRect(-10, -55, 45, 28);
    ctx.fillStyle = '#f3d16f'; ctx.fillRect(48, -12, 10, 10);
    ctx.fillStyle = '#c34e3d'; ctx.fillRect(-92, 10, 34, 17);
    ctx.strokeStyle = '#e6bb60'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-92, 25); ctx.lineTo(-115, 39); ctx.stroke();
    ctx.strokeStyle = '#e6be65'; ctx.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      const bladeX = -109 - (i % 2) * 6;
      ctx.beginPath(); ctx.moveTo(bladeX, 28 + i * 2); ctx.lineTo(bladeX - 7, 43 + i * 2); ctx.stroke();
    }
    ctx.restore();
    if (vehicle.warningCooldown > 5.2) {
      ctx.fillStyle = '#fff2a1'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('!', vehicle.x + vehicle.w / 2, vehicle.y - 12);
    }
  }

  function drawBoulder(boulder) {
    ctx.save(); ctx.translate(boulder.x, boulder.y); ctx.rotate(boulder.angle);
    ctx.fillStyle = '#6b5648'; ctx.strokeStyle = '#c6a37a'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-boulder.radius * .92, -boulder.radius * .1);
    ctx.lineTo(-boulder.radius * .72, -boulder.radius * .72);
    ctx.lineTo(-boulder.radius * .08, -boulder.radius);
    ctx.lineTo(boulder.radius * .63, -boulder.radius * .67);
    ctx.lineTo(boulder.radius, boulder.radius * .05);
    ctx.lineTo(boulder.radius * .58, boulder.radius * .78);
    ctx.lineTo(-boulder.radius * .18, boulder.radius * .95);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#a88a6d';
    ctx.beginPath(); ctx.arc(-12, -9, 9, 0, Math.PI * 2); ctx.arc(13, 12, 8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#fff0bd'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('!', boulder.x, boulder.y - boulder.radius - 9);
  }

  function drawWindmill(mill, rotation) {
    ctx.fillStyle = '#655344'; ctx.beginPath(); ctx.moveTo(mill.x - 32, 620); ctx.lineTo(mill.x - 18, mill.y); ctx.lineTo(mill.x + 18, mill.y); ctx.lineTo(mill.x + 32, 620); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#82634c'; ctx.beginPath(); ctx.arc(mill.x, mill.y, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f2dfb6'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const angle = rotation + i * Math.PI / 2;
      ctx.beginPath(); ctx.moveTo(mill.x, mill.y);
      ctx.lineTo(mill.x + Math.cos(angle) * mill.radius, mill.y + Math.sin(angle) * mill.radius);
      ctx.stroke();
      ctx.fillStyle = '#b8724e';
      ctx.beginPath(); ctx.arc(mill.x + Math.cos(angle) * mill.radius, mill.y + Math.sin(angle) * mill.radius, 8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.lineCap = 'butt';
    ctx.fillStyle = '#f9e6a3'; ctx.beginPath(); ctx.arc(mill.x, mill.y, 7, 0, Math.PI * 2); ctx.fill();
  }

  function drawSprinkler(sprinkler, clock) {
    if (!sprinklerIsActive(sprinkler, clock)) return;
    ctx.save(); ctx.strokeStyle = '#b9f1f0aa'; ctx.lineWidth = 5;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sprinkler.x, sprinkler.y - 20);
      ctx.quadraticCurveTo(sprinkler.x + side * 26, sprinkler.y - 65, sprinkler.x + side * 18, sprinkler.y - 130);
      ctx.quadraticCurveTo(sprinkler.x + side * 9, sprinkler.y - 164, sprinkler.x, sprinkler.y - 184);
      ctx.stroke();
    }
    ctx.fillStyle = '#e3ffff';
    for (let i = 0; i < 9; i++) {
      const t = (performance.now() / 120 + i * 29) % 120;
      ctx.beginPath(); ctx.arc(sprinkler.x + Math.sin(i * 6.1) * (8 + t * .12), sprinkler.y - 28 - t, 2 + (i % 2), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawBuildGrid() {
    const startX = Math.floor(Math.max(360, cameraX) / BUILD_GRID) * BUILD_GRID;
    const endX = Math.min(currentMap().goalX + 300, cameraX + WIDTH);
    ctx.save();
    ctx.lineWidth = 1;
    for (let x = startX; x <= endX; x += BUILD_GRID) {
      ctx.strokeStyle = Math.round(x / BUILD_GRID) % 5 === 0 ? '#f5f2d344' : '#f5f2d31c';
      ctx.beginPath(); ctx.moveTo(x, 220); ctx.lineTo(x, 620); ctx.stroke();
    }
    for (let y = 220; y <= 620; y += BUILD_GRID) {
      ctx.strokeStyle = Math.round(y / BUILD_GRID) % 5 === 0 ? '#f5f2d344' : '#f5f2d31c';
      ctx.beginPath(); ctx.moveTo(startX, y); ctx.lineTo(endX, y); ctx.stroke();
    }
    ctx.restore();
  }

  function drawPlatform(platform) {
    const { x, y, w, h } = platform;
    if (y > 610 || platform.type === 'ground') {
      ctx.fillStyle = '#55704e'; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#84915a'; ctx.fillRect(x, y, w, 9);
      ctx.fillStyle = '#435a46';
      for (let i = 12; i < w; i += 28) ctx.fillRect(x + i, y + 17 + ((i * 7) % 17), 3, 5);
    } else if (platform.type === 'goal-ground') {
      ctx.fillStyle = '#705442'; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#a28b64'; ctx.fillRect(x, y, w, 10);
    } else {
      ctx.fillStyle = '#654c3a'; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#c99a5c'; ctx.fillRect(x, y, w, 7);
      ctx.strokeStyle = '#e3b877'; ctx.globalAlpha = .58;
      for (let i = 10; i < w; i += 30) {
        ctx.beginPath(); ctx.moveTo(x + i, y + 9); ctx.lineTo(x + i + 13, y + h - 3); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    if (platform.type === 'goal-ground') drawFlag(x + w - 35, y);
  }

  function drawFlag(x, y) {
    ctx.strokeStyle = '#f5edd7'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 104); ctx.stroke();
    ctx.fillStyle = '#d8f16e'; ctx.beginPath(); ctx.moveTo(x + 2, y - 100); ctx.lineTo(x + 60, y - 85); ctx.lineTo(x + 2, y - 69); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#283b2e'; ctx.font = 'bold 12px sans-serif'; ctx.fillText('FIM', x + 12, y - 83);
  }

  function drawCoins() {
    const time = performance.now() / 400;
    for (const coin of state.coins) {
      if (coin.taken) continue;
      const squish = .78 + Math.abs(Math.sin(time + coin.phase)) * .22;
      ctx.save(); ctx.translate(coin.x, coin.y); ctx.scale(squish, 1);
      ctx.fillStyle = '#ffe18a'; ctx.shadowColor = '#ffe77b'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0; ctx.strokeStyle = '#d39b43'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#fff4bd'; ctx.fillRect(-2, -6, 3, 12); ctx.restore();
    }
  }

  function drawBlocks() {
    for (const block of state.blocks) {
      if (!block.active && block.type !== 'bomb') continue;
      const { type } = block;
      const visualW = block.visualW || block.w;
      const visualH = block.visualH || block.h;
      ctx.save();
      ctx.translate(block.x + block.w / 2, block.y + block.h / 2);
      ctx.rotate(block.angle || 0);
      const x = -visualW / 2, y = -visualH / 2, w = visualW, h = visualH;
      if (type === 'wood' || type === 'crumble') {
        ctx.fillStyle = type === 'wood' ? '#855d3f' : '#a66f47'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = type === 'wood' ? '#d0a162' : '#e1ad62'; ctx.fillRect(x, y, w, 6);
        ctx.strokeStyle = '#f0d09199'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 18, y + 7); ctx.lineTo(x + 37, y + h - 2); ctx.moveTo(x + w - 40, y + 7); ctx.lineTo(x + w - 17, y + h - 2); ctx.stroke();
        if (type === 'crumble' && block.timer > 0) { ctx.strokeStyle = '#36271f'; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2 - 7, y + h); ctx.stroke(); }
      } else if (type === 'spring') {
        ctx.fillStyle = '#5c513b'; ctx.fillRect(x + 5, y + h - 8, w - 10, 8);
        ctx.strokeStyle = '#b7e65b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 10, y + h - 8); ctx.lineTo(x + 18, y + 9); ctx.lineTo(x + 26, y + h - 8); ctx.lineTo(x + 34, y + 9); ctx.lineTo(x + 42, y + h - 8); ctx.stroke();
        ctx.fillStyle = '#dcf88b'; ctx.fillRect(x + 3, y, w - 6, 7);
      } else if (type === 'spikes') {
        const n = Math.floor(w / 18); ctx.fillStyle = '#f06e52'; ctx.strokeStyle = '#ffd2a1'; ctx.lineWidth = 1.5;
        for (let i = 0; i < n; i++) {
          const sx = x + i * w / n; ctx.beginPath(); ctx.moveTo(sx, y + h); ctx.lineTo(sx + w / n / 2, y + 2); ctx.lineTo(sx + w / n, y + h); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      } else if (type === 'fan') {
        ctx.fillStyle = '#354e4a'; roundedRect(x + 9, y + 31, w - 18, 44, 9); ctx.fill();
        ctx.fillStyle = '#89b6a4'; ctx.fillRect(x + 15, y + 67, w - 30, 7);
        ctx.save(); ctx.translate(x + w / 2, y + 28); ctx.rotate(performance.now() / 160);
        ctx.fillStyle = '#d2e7ca';
        for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); roundedRect(0, -6, 27, 12, 6); ctx.fill(); }
        ctx.fillStyle = '#758b77'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      } else if (type === 'cannon') {
        ctx.fillStyle = '#48574e'; ctx.beginPath(); ctx.arc(x + 29, y + 26, 22, Math.PI, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#344038'; roundedRect(x + 7, y + 18, 55, 18, 8); ctx.fill();
        ctx.fillStyle = '#93a487'; ctx.beginPath(); ctx.arc(x + 29, y + 26, 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e7dcbe'; ctx.fillRect(x - 5, y + 21, 29, 10);
      } else if (type === 'bomb') {
        if (block.exploded) {
          const progress = 1 - block.explosionTimer / BOMB_BLAST_TIME;
          const radius = 18 + BOMB_BLAST_RADIUS * progress;
          ctx.globalAlpha = Math.max(0, 1 - progress);
          ctx.fillStyle = '#ff704c88';
          ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 5 * (1 - progress) + 1;
          ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.stroke();
          ctx.globalAlpha = 1;
        } else {
          ctx.fillStyle = '#363b33'; ctx.shadowColor = '#ff714e'; ctx.shadowBlur = block.fuse < 1 ? 18 : 0;
          ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2 + 3, 19, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#d6c9a6'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + 26, y + 10); ctx.quadraticCurveTo(x + 36, y - 3, x + 40, y + 4); ctx.stroke();
          ctx.fillStyle = '#ffb364'; ctx.beginPath(); ctx.arc(x + 40, y + 2, 4 + Math.sin(performance.now() / 80) * 2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff2d6'; ctx.font = 'bold 12px "DM Mono", monospace'; ctx.textAlign = 'center';
          ctx.fillText(String(Math.max(1, Math.ceil(block.fuse))), 0, -25);
        }
      }
      ctx.restore();
    }
  }

  function roundedRect(x, y, w, h, r) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  }

  function drawProjectiles() {
    for (const ball of state.projectiles) {
      ctx.fillStyle = '#f7eed8'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 9;
      ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = '#cd5145'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r - 3, .7, 2.7); ctx.stroke();
    }
  }

  function drawPlayers() {
    for (const player of state.players) {
      if (player.dead) {
        ctx.globalAlpha = .34 + Math.abs(Math.sin(player.flash)) * .25;
      }
      if (player.finished) ctx.globalAlpha = .78;
      drawPlayer(player);
      ctx.globalAlpha = 1;
    }
  }

  function drawPlayer(player) {
    const x = player.x, y = player.y;
    const dancing = player.finished;
    const dance = player.danceTime || 0;
    const run = player.grounded ? Math.sin(player.anim) : 0;
    const bob = dancing ? Math.abs(Math.sin(dance * 10)) * 8
      : player.grounded ? Math.abs(Math.sin(player.anim)) * (Math.abs(player.vx) > 30 ? 2 : 1) : 0;
    const color = COLORS[player.index % COLORS.length];
    ctx.save();
    ctx.translate(x + player.w / 2, y + player.h / 2 + bob);
    ctx.rotate(dancing ? Math.sin(dance * 8) * .17 : !player.grounded ? -player.facing * .07 : 0);
    ctx.scale(player.facing * (dancing ? 1 + Math.sin(dance * 8) * .1 : 1), 1);
    ctx.fillStyle = '#27332b55'; ctx.beginPath(); ctx.ellipse(0, 25, 19, 5, 0, 0, Math.PI * 2); ctx.fill();
    if (player.index % 4 === 0) {
      ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(0, 0, 15, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f6f0dc'; ctx.beginPath(); ctx.ellipse(7, -7, 8, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#a64c3c'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#e65f4c'; ctx.beginPath(); ctx.arc(-1, -22, 5, 0, Math.PI * 2); ctx.arc(4, -24, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#dd9346'; ctx.beginPath(); ctx.moveTo(13, -7); ctx.lineTo(22, -4); ctx.lineTo(13, -1); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(9, -9, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#26332c'; ctx.beginPath(); ctx.arc(10, -9, 1.7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f7e7c2'; ctx.beginPath(); ctx.ellipse(-4, 4, 7, 11, -.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff2d6'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-3, 5, 2, 7); ctx.stroke();
    } else if (player.index % 4 === 1) {
      ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(-1, 4, 16, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(5, -12, 12, 14, .2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#49382f'; ctx.beginPath(); ctx.moveTo(0, -23); ctx.quadraticCurveTo(-15, -16, -12, 1); ctx.quadraticCurveTo(-20, 14, -16, 21); ctx.quadraticCurveTo(-5, 13, -4, 5); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(10, -15, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#26332c'; ctx.beginPath(); ctx.arc(11, -15, 1.7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f3ded0'; ctx.beginPath(); ctx.ellipse(13, -7, 6, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#513c32'; ctx.fillRect(-8, 14 + run * 3, 6, 10); ctx.fillRect(5, 14 - run * 3, 6, 10);
      ctx.strokeStyle = '#c9aa8d'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-9, -17); ctx.lineTo(-14, -25); ctx.moveTo(-5, -19); ctx.lineTo(-7, -28); ctx.stroke();
    } else if (player.index % 4 === 2) {
      ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(0, 1, 16, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f5e8d3'; ctx.beginPath(); ctx.ellipse(7, -11, 9, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#b88172'; ctx.beginPath(); ctx.ellipse(11, -20, 7, 11, .45, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(-1, -20, 7, 11, -.45, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#28332a'; ctx.beginPath(); ctx.arc(10, -13, 1.7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f1ded3'; ctx.beginPath(); ctx.ellipse(0, 7, 8, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f6e8d2';
      for (let i = 0; i < 7; i++) {
        const angle = -Math.PI * .85 + i * Math.PI * .27;
        ctx.beginPath(); ctx.arc(Math.cos(angle) * 13, Math.sin(angle) * 15 - 1, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#d9aaa0'; ctx.beginPath(); ctx.arc(13, -3, 2, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(0, 1, 16, 19, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#58614f'; ctx.beginPath(); ctx.arc(-8, -15, 7, 0, Math.PI * 2); ctx.arc(9, -15, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e5d7c2'; ctx.beginPath(); ctx.ellipse(6, -8, 10, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#27352c'; ctx.beginPath(); ctx.arc(11, -11, 2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3a3b33'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-10, -16); ctx.quadraticCurveTo(0, -21, 14, -15); ctx.stroke();
      ctx.fillStyle = '#4d493d'; ctx.beginPath(); ctx.ellipse(11, -5, 3, 2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e4dfd0'; ctx.fillRect(-11, 12, 5, 10); ctx.fillRect(5, 12, 5, 10);
    }
    ctx.fillStyle = '#f4d36b'; ctx.beginPath();
    ctx.moveTo(-8, 10); ctx.lineTo(0, 15 + Math.sin(player.anim) * 1.5); ctx.lineTo(8, 10);
    ctx.lineTo(4, 16); ctx.lineTo(2, 23); ctx.lineTo(-2, 23); ctx.lineTo(-4, 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#544336'; ctx.fillRect(-10 + run * 2, 17, 7, 7); ctx.fillRect(4 - run * 2, 17, 7, 7);
    if (dancing) {
      ctx.strokeStyle = '#d4f16c'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 26 + Math.sin(dance * 9) * 3, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#f6f0dc'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-12, -5); ctx.lineTo(-23 - Math.sin(dance * 9) * 3, -15);
      ctx.moveTo(12, -5); ctx.lineTo(23 + Math.sin(dance * 9) * 3, -15);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#26332d'; ctx.font = 'bold 11px "DM Sans", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(player.name, x + player.w / 2, y - 9);
    if (dancing) {
      ctx.font = 'bold 16px sans-serif'; ctx.fillStyle = '#f8e98f';
      ctx.fillText(Math.sin(dance * 7) > 0 ? '♪' : '♫', x + player.w / 2 + Math.sin(dance * 8) * 22, y - 34 - bob * .25);
    }
    if (player.wall && !player.grounded && player.vy > 0) {
      ctx.fillStyle = '#f7d789'; ctx.font = '12px sans-serif'; ctx.fillText('↕', x + player.w / 2 + 14, y + 23);
    }
  }

  function drawParticles() {
    for (const particle of particles) {
      ctx.globalAlpha = Math.max(0, particle.life / particle.max);
      ctx.fillStyle = particle.color;
      ctx.beginPath(); ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawPlacementGhost() {
    if (state.phase !== 'build' || !state.mouseWorld || ready) return;
    const player = getLocalPlayer();
    if (!player?.buildRevealed || player.buildUsed) return;
    const piece = PIECES.find((item) => item.type === player.buildItem);
    if (!piece) return;
    const x = snapBuildX(state.mouseWorld.x);
    const y = snapBuildY(state.mouseWorld.y);
    const rotated = selectedRotation === Math.PI / 2 && ['wood', 'spring', 'spikes', 'crumble'].includes(piece.type);
    const w = rotated ? piece.h : piece.w, h = rotated ? piece.w : piece.h;
    ctx.globalAlpha = .55; ctx.strokeStyle = '#d3f36b'; ctx.setLineDash([6, 5]);
    ctx.strokeRect(x - w / 2, y - h / 2, w, h); ctx.setLineDash([]);
    ctx.fillStyle = '#e6f4bd'; ctx.font = '11px "DM Mono", monospace'; ctx.textAlign = 'center';
    ctx.fillText(`${piece.name} · Enter/clique para colocar`, x, y - h / 2 - 9); ctx.globalAlpha = 1;
  }

  function drawLighting() {
    const gradient = ctx.createRadialGradient(WIDTH * .52, HEIGHT * .47, 150, WIDTH * .52, HEIGHT * .47, 740);
    gradient.addColorStop(0, '#ffedca00'); gradient.addColorStop(1, '#27312744');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }

  function frame(time) {
    const dt = Math.min(.035, (time - lastTime) / 1000 || 0);
    lastTime = time;
    update(dt, time);
    draw();
    requestAnimationFrame(frame);
  }

  function pointFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    const screenX = (event.clientX - rect.left) * WIDTH / rect.width;
    const screenY = (event.clientY - rect.top) * HEIGHT / rect.height;
    return {
      x: cameraFocusX + (screenX - WIDTH / 2) / cameraZoom,
      y: 620 + (screenY - 620) / cameraZoom,
    };
  }

  function handleBuildClick(event) {
    if (!state || state.phase !== 'build' || ready) return;
    const point = pointFromEvent(event);
    state.mouseWorld = point;
    placeSelectedPieceAt(point.x, point.y);
  }

  function placeSelectedPieceAt(x, y) {
    if (!state || state.phase !== 'build' || ready) return;
    const player = getLocalPlayer();
    if (!player || player.buildUsed) {
      setToast('Você já colocou sua peça nesta rodada.');
      return;
    }
    if (!player.buildRevealed) {
      setToast('Abra a caixa e escolha uma peça primeiro.');
      return;
    }
    const piece = PIECES.find((item) => item.type === player.buildItem);
    if (!piece) {
      setToast('Não foi possível carregar a peça escolhida.');
      return;
    }
    if (onlineRole === 'client') {
      sendNetwork({ kind: 'place', type: piece.type, x, y, rotation: selectedRotation });
      return;
    }
    placePiece(piece.type, x, y, player.id);
  }

  function handleKeyDown(event) {
    const gameKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyA', 'KeyD', 'KeyW', 'KeyS', 'ShiftLeft', 'ShiftRight'];
    if (gameKeys.includes(event.code)) event.preventDefault();
    if (!keys.has(event.code)) pressed.add(event.code);
    keys.add(event.code);
    if (!state) {
      if (event.code === 'Enter' && !ui.online.classList.contains('hidden')) createOnlineRoom();
      return;
    }
    if (state.phase === 'build' && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.code)) {
      const cursor = state.mouseWorld || { x: 520, y: 500 };
      const horizontal = event.code === 'ArrowLeft' ? -BUILD_GRID : event.code === 'ArrowRight' ? BUILD_GRID : 0;
      const vertical = event.code === 'ArrowUp' ? -BUILD_GRID : event.code === 'ArrowDown' ? BUILD_GRID : 0;
      state.mouseWorld = { x: snapBuildX(cursor.x + horizontal), y: snapBuildY(cursor.y + vertical) };
      return;
    }
    if (state.phase === 'build' && boxOpen && /^[1-7]$/.test(event.key)) {
      chooseBuildPiece(PIECES[Number(event.key) - 1].type);
      return;
    }
    if (state.phase === 'build' && event.code === 'Enter' && state.mouseWorld) {
      placeSelectedPieceAt(state.mouseWorld.x, state.mouseWorld.y);
      return;
    }
    if (state.phase === 'build' && event.code === 'KeyR') {
      selectedRotation = selectedRotation ? 0 : Math.PI / 2;
      setToast(`Peça girada ${selectedRotation ? '90°' : '0°'}`);
    }
    if (state.phase === 'race' && event.code.startsWith('Digit') && Number(event.code.slice(5)) >= 1 && Number(event.code.slice(5)) <= 3) {
      const emotes = ['wave', 'laugh', 'heart'];
      const emote = emotes[Number(event.code.slice(5)) - 1];
      if (onlineRole === 'client') {
        sendNetwork({ kind: 'emote', emote });
      } else setToast(`${emote === 'wave' ? '👋' : emote === 'laugh' ? '😄' : '💚'} ${state.players[0].name}`);
    }
  }

  function handleKeyUp(event) {
    keys.delete(event.code);
  }

  $('#bots-button').addEventListener('click', () => selectGameMode('bots'));
  $('#online-button').addEventListener('click', () => selectGameMode('online'));
  $('#back-to-modes').addEventListener('click', showModeSelection);
  $('#confirm-game').addEventListener('click', () => {
    if (selectedMode === 'bots') {
      startGame('bots');
    } else if (selectedMode === 'online') {
      ui.online.classList.remove('hidden');
      if (!peerConnection) setOnlineStatus('');
    }
  });
  $('#dialog-close').addEventListener('click', () => ui.online.classList.add('hidden'));
  ui.online.addEventListener('click', (event) => {
    if (event.target === ui.online) ui.online.classList.add('hidden');
  });
  $('#create-room').addEventListener('click', createOnlineRoom);
  $('#signal-action').addEventListener('click', joinOnlineRoom);
  $('#copy-signal').addEventListener('click', async () => {
    const output = $('#signal-output');
    try {
      await navigator.clipboard.writeText(output.value);
      setOnlineStatus('Texto copiado. Envie-o ao outro jogador.');
    } catch (error) {
      output.focus();
      output.select();
      setOnlineStatus('Não foi possível copiar automaticamente; selecione e copie o texto manualmente.', true);
    }
  });
  ui.ready.addEventListener('click', toggleReady);
  $('#leave-button').addEventListener('click', () => {
    closeNetwork();
    state = null;
    ui.hud.classList.add('hidden');
    ui.result.classList.add('hidden');
    ui.menu.classList.remove('hidden');
    showModeSelection();
    ui.connection.textContent = 'JOGO LOCAL';
  });
  $('#sound-toggle').addEventListener('click', (event) => {
    soundOn = !soundOn;
    event.currentTarget.innerHTML = soundOn ? '♫ <span>SOM</span>' : '♪ <span>MUDO</span>';
    if (soundOn) sound('select');
  });
  $('#difficulty').addEventListener('click', (event) => {
    if (!event.target.matches('button[data-level]')) return;
    difficulty = event.target.dataset.level;
    $('#difficulty').querySelectorAll('button').forEach((button) => button.classList.toggle('selected', button === event.target));
  });
  $('#map-grid').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-map]');
    if (!button || !MAPS[button.dataset.map]) return;
    selectedMapId = button.dataset.map;
    $('#map-grid').querySelectorAll('button[data-map]').forEach((choice) => {
      const selected = choice === button;
      choice.classList.toggle('selected', selected);
      choice.setAttribute('aria-pressed', String(selected));
    });
    $('#selected-map-description').textContent = MAPS[selectedMapId].mechanic;
    setToast(`Mapa selecionado: ${MAPS[selectedMapId].name}`);
  });
  canvas.addEventListener('pointermove', (event) => { if (state) state.mouseWorld = pointFromEvent(event); });
  canvas.addEventListener('pointerdown', handleBuildClick);
  const touchKeys = { left: 'ArrowLeft', right: 'ArrowRight', jump: 'Space', sprint: 'ShiftLeft' };
  $('#touch-controls').querySelectorAll('button[data-touch]').forEach((button) => {
    const code = touchKeys[button.dataset.touch];
    const release = () => keys.delete(code);
    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      keys.add(code);
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);
  });
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', () => { keys.clear(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) keys.clear(); });
  window.addEventListener('gamepadconnected', () => setToast('Controle conectado!'));
  window.addEventListener('gamepaddisconnected', () => setToast('Controle desconectado.'));

  addPieceUI();
  requestAnimationFrame(frame);
})();
