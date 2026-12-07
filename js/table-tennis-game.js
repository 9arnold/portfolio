(() => {
  'use strict';
  const canvas = document.getElementById('tt-game');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  const W = canvas.width, H = canvas.height;
  const paddle = { w: 12, h: 82, leftX: 30, rightX: W - 42 };
  const ball = { x: W / 2, y: H / 2, r: 7, vx: 0, vy: 0 };
  const score = { player: 0, computer: 0 };
  const keys = new Set();
  const player = { y: H / 2, targetY: H / 2 };
  const cpu = { y: H / 2 };
  const startButton = document.getElementById('start-game');
  const pauseButton = document.getElementById('pause-game');
  const resetButton = document.getElementById('reset-game');
  const overlay = document.getElementById('game-overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayCopy = document.getElementById('overlay-copy');
  const status = document.getElementById('game-status');
  const playerScore = document.getElementById('player-score');
  const computerScore = document.getElementById('computer-score');

  let state = 'ready'; // ready, playing, paused, over
  let serveTimer = 0;
  let lastTime = 0;
  let frame = 0;
  let raf = 0;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const setStatus = (message) => { status.textContent = message; };
  const syncScore = () => {
    playerScore.textContent = String(score.player);
    computerScore.textContent = String(score.computer);
  };
  const showOverlay = (title, copy, buttonText) => {
    overlayTitle.textContent = title;
    overlayCopy.textContent = copy;
    startButton.textContent = buttonText;
    overlay.classList.remove('is-hidden');
  };
  const hideOverlay = () => overlay.classList.add('is-hidden');

  function serve(direction) {
    ball.x = W / 2;
    ball.y = H / 2;
    ball.vx = direction * 285;
    ball.vy = (Math.random() * 150) - 75;
    serveTimer = .65;
  }

  function resetPositions() {
    player.y = player.targetY = H / 2;
    cpu.y = H / 2;
    ball.x = W / 2;
    ball.y = H / 2;
    ball.vx = ball.vy = 0;
  }

  function drawTable() {
    ctx.fillStyle = '#0d2730';
    ctx.fillRect(0, 0, W, H);
    // Court edge and subtle inner lane.
    ctx.strokeStyle = 'rgba(238,242,232,.72)';
    ctx.lineWidth = 3;
    ctx.strokeRect(12, 12, W - 24, H - 24);
    ctx.strokeStyle = 'rgba(238,242,232,.14)';
    ctx.lineWidth = 1;
    ctx.strokeRect(20, 20, W - 40, H - 40);
    // Net.
    ctx.setLineDash([7, 8]);
    ctx.strokeStyle = 'rgba(238,242,232,.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2, 12);
    ctx.lineTo(W / 2, H - 12);
    ctx.stroke();
    ctx.setLineDash([]);
    // Centre mark.
    ctx.fillStyle = 'rgba(230,161,139,.24)';
    ctx.fillRect(W / 2 - 2, 12, 4, H - 24);
  }

  function draw() {
    drawTable();
    // Small paddle shadows create depth without image assets.
    ctx.fillStyle = '#e6a18b';
    ctx.fillRect(paddle.leftX, player.y - paddle.h / 2 + 3, paddle.w, paddle.h);
    ctx.fillStyle = '#e7c99b';
    ctx.fillRect(paddle.rightX, cpu.y - paddle.h / 2 + 3, paddle.w, paddle.h);
    // Ball glow and ball.
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r + 5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(242,238,229,.12)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fillStyle = '#f7f0df';
    ctx.fill();
    // Subtle serve indicator.
    if (state === 'ready') {
      ctx.fillStyle = 'rgba(242,238,229,.5)';
      ctx.font = '500 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('YOUR SIDE', 95, H - 28);
      ctx.fillText('CPU SIDE', W - 95, H - 28);
    }
  }

  function startLoop() {
    if (!raf) {
      lastTime = 0;
      raf = requestAnimationFrame(loop);
    }
  }

  function stopLoop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function finishPoint(winner) {
    score[winner] += 1;
    syncScore();
    if (score[winner] >= 7) {
      state = 'over';
      stopLoop();
      pauseButton.disabled = true;
      const playerWon = winner === 'player';
      showOverlay(playerWon ? 'You win the rally!' : 'Point to the computer.', playerWon ? 'Seven points. Nicely played.' : 'The computer reached seven first. Fancy a rematch?', 'Play again ↗');
      setStatus(playerWon ? 'Match won. Great rally.' : 'Match over. Try another game.');
      draw();
      return;
    }
    resetPositions();
    serve(winner === 'player' ? 1 : -1);
    setStatus(winner === 'player' ? 'Point for you. Next serve coming.' : 'Computer scores. Get ready.');
    draw();
  }

  function update(dt) {
    if (keys.has('ArrowUp') || keys.has('w') || keys.has('W')) player.targetY -= 430 * dt;
    if (keys.has('ArrowDown') || keys.has('s') || keys.has('S')) player.targetY += 430 * dt;
    player.targetY = clamp(player.targetY, paddle.h / 2 + 12, H - paddle.h / 2 - 12);
    player.y += (player.targetY - player.y) * Math.min(1, dt * 16);

    // A deliberately beatable opponent: it tracks the ball, but moves more slowly.
    const cpuTarget = ball.vx > 0 ? ball.y : H / 2 + (ball.y - H / 2) * .22;
    const cpuDiff = clamp(cpuTarget - cpu.y, -220 * dt, 220 * dt);
    cpu.y = clamp(cpu.y + cpuDiff, paddle.h / 2 + 12, H - paddle.h / 2 - 12);

    if (serveTimer > 0) {
      serveTimer -= dt;
      return;
    }

    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    if (ball.y - ball.r < 13 && ball.vy < 0) {
      ball.y = 13 + ball.r;
      ball.vy *= -1;
    } else if (ball.y + ball.r > H - 13 && ball.vy > 0) {
      ball.y = H - 13 - ball.r;
      ball.vy *= -1;
    }

    // Player paddle (left).
    if (ball.vx < 0 && ball.x - ball.r <= paddle.leftX + paddle.w &&
        ball.x + ball.r >= paddle.leftX &&
        ball.y >= player.y - paddle.h / 2 - ball.r &&
        ball.y <= player.y + paddle.h / 2 + ball.r) {
      ball.x = paddle.leftX + paddle.w + ball.r;
      const impact = (ball.y - player.y) / (paddle.h / 2);
      ball.vx = Math.min(485, Math.abs(ball.vx) * 1.045);
      ball.vy = clamp(impact * 285 + ball.vy * .23, -390, 390);
    }

    // Computer paddle (right).
    if (ball.vx > 0 && ball.x + ball.r >= paddle.rightX &&
        ball.x - ball.r <= paddle.rightX + paddle.w &&
        ball.y >= cpu.y - paddle.h / 2 - ball.r &&
        ball.y <= cpu.y + paddle.h / 2 + ball.r) {
      ball.x = paddle.rightX - ball.r;
      const impact = (ball.y - cpu.y) / (paddle.h / 2);
      ball.vx = -Math.min(485, Math.abs(ball.vx) * 1.035);
      ball.vy = clamp(impact * 250 + ball.vy * .2, -360, 360);
    }

    if (ball.x + ball.r < 0) finishPoint('computer');
    else if (ball.x - ball.r > W) finishPoint('player');
  }

  function loop(timestamp) {
    raf = 0;
    if (state !== 'playing') return;
    const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, .032) : 0;
    lastTime = timestamp;
    update(dt);
    draw();
    if (state === 'playing') raf = requestAnimationFrame(loop);
  }

  function beginGame() {
    if (state === 'over') {
      score.player = 0;
      score.computer = 0;
      syncScore();
    }
    resetPositions();
    state = 'playing';
    pauseButton.disabled = false;
    pauseButton.textContent = 'Pause';
    serve(1);
    setStatus('Rally on. Keep your eye on the ball.');
    hideOverlay();
    startLoop();
  }

  function pauseGame() {
    if (state === 'playing') {
      state = 'paused';
      stopLoop();
      pauseButton.textContent = 'Resume';
      showOverlay('Take a breather.', 'The rally is paused. Resume when you are ready.', 'Resume ↗');
      setStatus('Game paused.');
      draw();
    } else if (state === 'paused') {
      state = 'playing';
      pauseButton.textContent = 'Pause';
      hideOverlay();
      setStatus('Back to the rally.');
      startLoop();
    }
  }

  function resetGame() {
    stopLoop();
    score.player = 0;
    score.computer = 0;
    syncScore();
    resetPositions();
    state = 'ready';
    pauseButton.disabled = true;
    pauseButton.textContent = 'Pause';
    showOverlay('Ready to rally?', 'Move with ↑ / ↓ or W / S. On mobile, drag on the table to move your paddle.', 'Start game ↗');
    setStatus('Score reset. Waiting for the first serve.');
    draw();
  }

  startButton.addEventListener('click', () => {
    if (state === 'paused') pauseGame();
    else beginGame();
  });
  pauseButton.addEventListener('click', pauseGame);
  resetButton.addEventListener('click', resetGame);

  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'w', 'W', 's', 'S'].includes(event.key)) {
      keys.add(event.key);
      if (event.key.startsWith('Arrow')) event.preventDefault();
    }
  }, { passive: false });
  window.addEventListener('keyup', (event) => keys.delete(event.key));
  window.addEventListener('blur', () => keys.clear());

  function movePaddleFromPointer(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleY = H / rect.height;
    player.targetY = clamp((event.clientY - rect.top) * scaleY, paddle.h / 2 + 12, H - paddle.h / 2 - 12);
  }
  canvas.addEventListener('pointerdown', (event) => {
    canvas.setPointerCapture?.(event.pointerId);
    movePaddleFromPointer(event);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'mouse' || event.buttons > 0) movePaddleFromPointer(event);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state === 'playing') pauseGame();
  });

  resetPositions();
  syncScore();
  draw();
})();