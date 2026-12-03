import { DEFAULT_TUG_QUESTIONS } from '../data.js';
import { addLeaderboardScore, mountLeaderboardPanel } from '../leaderboard.js';
import { escapeHtml, launchConfetti, loadStorage, playCorrect, playFanfare, playWrong, showToast } from '../utils.js';

const FRUITS = ['🍎', '🍊', '🍉', '🍇'];

/**
 * Arcade Fruit Slash Quiz game (/hand-slash-quiz):
 * Drag/swipe or click flying fruit answers A/B/C/D on canvas with slice trail!
 */
export function renderHandSlashPage(container, navigate) {
  let qIdx = 0;
  let score = 0;
  let lives = 3;
  let rafId = null;
  let running = true;
  let targets = [];
  let trail = [];
  let particles = [];
  let pointerDown = false;
  let roundLocked = false;

  container.innerHTML = `<div id="hs-stage"></div><div class="container" id="hs-lb-mount"></div>`;
  const stage = container.querySelector('#hs-stage');
  const cleanupLb = mountLeaderboardPanel(container.querySelector('#hs-lb-mount'), 'hand-slash');

  function spawnTargets() {
    const q = DEFAULT_TUG_QUESTIONS[qIdx % DEFAULT_TUG_QUESTIONS.length];
    targets = q.options.map((opt, i) => ({
      idx: i,
      label: `${String.fromCharCode(65 + i)}. ${opt}`,
      fruit: FRUITS[i % FRUITS.length],
      x: 110 + i * 140,
      y: 340 + (i % 2) * 30,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -(4.1 + Math.random() * 0.9),
      r: 42,
      sliced: false
    }));
    roundLocked = false;
  }

  function cleanup() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    cleanupLb();
  }

  function render() {
    const q = DEFAULT_TUG_QUESTIONS[qIdx % DEFAULT_TUG_QUESTIONS.length];
    const finished = lives <= 0 || qIdx >= DEFAULT_TUG_QUESTIONS.length;

    stage.innerHTML = `
      <div class="workspace-header">
        <div class="container workspace-header-inner">
          <div class="workspace-title">
            <div style="font-size:2.1rem;">✋</div>
            <div>
              <h1>Chém Hoa Quả — Bắt Đáp Án</h1>
              <p>Lướt chuột hoặc chạm chém vào trái cây mang đáp án đúng trước khi rơi xuống!</p>
            </div>
          </div>
          <button class="btn btn-glass" id="hs-back">← Trang chủ</button>
        </div>
      </div>

      <div class="container" style="max-width:860px;">
        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
            <span class="badge badge-live">Câu ${Math.min(qIdx + 1, DEFAULT_TUG_QUESTIONS.length)}/${DEFAULT_TUG_QUESTIONS.length} • Điểm: ${score}</span>
            <div style="font-weight:800;font-size:1.1rem;">Mạng: ${'❤️'.repeat(Math.max(0, lives)) || '💔'}</div>
          </div>

          ${
            finished
              ? `
                <div style="text-align:center;padding:34px 16px;">
                  <div style="font-size:3.5rem;">🍉🏆</div>
                  <h2>${lives > 0 ? 'Xuất sắc! Đã hoàn thành tất cả thử thách!' : 'Hết lượt rồi!'}</h2>
                  <p style="font-size:1.1rem;color:var(--color-text-secondary);">Tổng điểm của bạn: <strong>${score}</strong></p>
                  <button class="btn btn-primary btn-lg" id="hs-restart">🔄 Chơi lại ngay</button>
                </div>
              `
              : `
                <div style="background:#eef2ff;padding:12px 16px;border-radius:12px;font-weight:700;font-size:1.12rem;margin-bottom:12px;text-align:center;">
                  ${escapeHtml(q.q)}
                </div>
                <canvas id="hs-canvas" width="680" height="390" style="width:100%;height:auto;border-radius:16px;background:radial-gradient(circle at center,#1e293b,#0f172a);cursor:crosshair;touch-action:none;"></canvas>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-top:10px;">
                  ${q.options
                    .map(
                      (o, i) => `
                    <div style="background:#f8fafc;border:1px solid var(--color-border);border-radius:10px;padding:8px 10px;font-size:0.86rem;font-weight:600;">
                      ${FRUITS[i]} <strong>${String.fromCharCode(65 + i)}:</strong> ${escapeHtml(o)}
                    </div>
                  `
                    )
                    .join('')}
                </div>
              `
          }
        </div>
      </div>
    `;

    container.querySelector('#hs-back').addEventListener('click', () => {
      cleanup();
      navigate('/');
    });

    if (finished) {
      container.querySelector('#hs-restart').addEventListener('click', () => {
        qIdx = 0;
        score = 0;
        lives = 3;
        spawnTargets();
        render();
      });
      return;
    }

    const canvas = container.querySelector('#hs-canvas');
    const ctx = canvas.getContext('2d');

    function getCanvasPos(ev) {
      const rect = canvas.getBoundingClientRect();
      const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
      const clientY = ev.touches ? ev.touches[0].clientY : ev.clientY;
      return {
        x: ((clientX - rect.left) / rect.width) * canvas.width,
        y: ((clientY - rect.top) / rect.height) * canvas.height
      };
    }

    function sliceCheck(pt) {
      if (roundLocked) return;
      trail.push({ x: pt.x, y: pt.y, life: 1 });
      targets.forEach((t) => {
        if (t.sliced) return;
        const dist = Math.hypot(pt.x - t.x, pt.y - t.y);
        if (dist <= t.r + 10) {
          t.sliced = true;
          roundLocked = true;
          for (let k = 0; k < 14; k++) {
            particles.push({
              x: t.x,
              y: t.y,
              vx: (Math.random() - 0.5) * 8,
              vy: (Math.random() - 0.5) * 8,
              color: t.idx === q.answer ? '#10b981' : '#ef4444',
              life: 1
            });
          }
          if (t.idx === q.answer) {
            score += 20;
            playCorrect();
            const player = loadStorage('cgh_player_hand-slash', 'Học sinh 1');
            addLeaderboardScore('hand-slash', player, 20);
            showToast(`Chém trúng ${String.fromCharCode(65 + t.idx)}! +20đ cho ${player} 🍉`, 'success');
          } else {
            lives--;
            playWrong();
            showToast(`Sai rồi! Đáp án đúng là ${String.fromCharCode(65 + q.answer)}`, 'warning');
          }
          setTimeout(() => {
            qIdx++;
            if (lives <= 0 || qIdx >= DEFAULT_TUG_QUESTIONS.length) {
              if (lives > 0) {
                playFanfare();
                launchConfetti();
              }
            } else {
              spawnTargets();
            }
            render();
          }, 800);
        }
      });
    }

    canvas.addEventListener('pointerdown', (e) => {
      pointerDown = true;
      sliceCheck(getCanvasPos(e));
    });
    canvas.addEventListener('pointermove', (e) => {
      if (pointerDown) sliceCheck(getCanvasPos(e));
    });
    window.addEventListener('pointerup', () => {
      pointerDown = false;
    });

    function loop() {
      if (!running || !container.contains(canvas)) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      targets.forEach((t) => {
        if (t.sliced) return;
        t.x += t.vx;
        t.y += t.vy;
        t.vy += 0.055; // gentle gravity
        if (t.x < t.r || t.x > canvas.width - t.r) t.vx *= -1;
        if (t.y > canvas.height + 40 && !roundLocked) {
          t.y = canvas.height + 20;
          t.vy = -5.2;
        }

        ctx.beginPath();
        ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#fbbf24';
        ctx.stroke();

        ctx.font = '34px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(t.fruit, t.x, t.y - 6);

        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px "Be Vietnam Pro", sans-serif';
        ctx.fillText(String.fromCharCode(65 + t.idx), t.x, t.y + 24);
      });

      // Trail
      trail = trail.filter((p) => (p.life -= 0.09) > 0);
      if (trail.length > 1) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(trail[0].x, trail[0].y);
        for (let i = 1; i < trail.length; i++) ctx.lineTo(trail[i].x, trail[i].y);
        ctx.stroke();
      }

      // Particles
      particles = particles.filter((p) => (p.life -= 0.04) > 0);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      rafId = requestAnimationFrame(loop);
    }

    if (rafId) cancelAnimationFrame(rafId);
    loop();
  }

  spawnTargets();
  render();
  return cleanup;
}
