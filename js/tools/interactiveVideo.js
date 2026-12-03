import { addLeaderboardScore, mountLeaderboardPanel } from '../leaderboard.js';
import { escapeHtml, launchConfetti, loadStorage, playCorrect, playFanfare, playWrong, showToast } from '../utils.js';

/**
 * Interactive Video Lesson Tool (/interactive-video):
 * Plays a canvas-animated educational mini-lesson (or custom HTML5 video file)
 * and automatically pauses at timestamp checkpoints to pop up quiz questions.
 */
export function renderInteractiveVideoPage(container, navigate) {
  let checkpoints = [
    { time: 4, q: 'Quá trình cây xanh dùng ánh sáng để tạo chất hữu cơ gọi là gì?', options: ['Hô hấp', 'Quang hợp', 'Thoát hơi nước', 'Nảy mầm'], answer: 1, triggered: false },
    { time: 9, q: 'Bộ phận nào của cây hấp thụ nước và muối khoáng từ đất?', options: ['Lá cây', 'Hoa', 'Rễ cây', 'Quả'], answer: 2, triggered: false },
    { time: 14, q: 'Khí nào cây xanh nhả ra trong quá trình quang hợp ban ngày?', options: ['Khí Oxi (O₂)', 'Khí Cacbonic', 'Khí Nitơ', 'Khí Metan'], answer: 0, triggered: false }
  ];

  let duration = 18;
  let currentTime = 0;
  let playing = false;
  let score = 0;
  let customVideoUrl = null;
  let timerId = null;
  let activeCheckpoint = null;

  container.innerHTML = `<div id="iv-stage"></div><div class="container" id="iv-lb-mount"></div>`;
  const stage = container.querySelector('#iv-stage');
  const cleanupLb = mountLeaderboardPanel(container.querySelector('#iv-lb-mount'), 'interactive-video');

  function stopLoop() {
    playing = false;
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function render() {
    const pct = Math.min(100, (currentTime / duration) * 100);
    stage.innerHTML = `
      <div class="workspace-header">
        <div class="container workspace-header-inner">
          <div class="workspace-title">
            <div style="font-size:2.1rem;">🎬</div>
            <div>
              <h1>Video Tương Tác</h1>
              <p>Video bài giảng tự động dừng tại mốc thời gian để học sinh trả lời câu hỏi</p>
            </div>
          </div>
          <button class="btn btn-glass" id="iv-back">← Trang chủ</button>
        </div>
      </div>

      <div class="container two-col">
        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
            <strong>📽️ Bài giảng mẫu: Chu trình Quang hợp &amp; Dinh dưỡng thực vật</strong>
            <span class="badge badge-live">Điểm: ${score} • ${checkpoints.filter(c => c.triggered).length}/${checkpoints.length} mốc</span>
          </div>

          <div style="position:relative;border-radius:16px;overflow:hidden;background:#0f172a;aspect-ratio:16/9;">
            ${
              customVideoUrl
                ? `<video id="iv-html-video" src="${customVideoUrl}" style="width:100%;height:100%;object-fit:contain;"></video>`
                : `<canvas id="iv-canvas" width="640" height="360" style="width:100%;height:100%;display:block;"></canvas>`
            }
            <div id="iv-quiz-overlay" style="display:${activeCheckpoint ? 'flex' : 'none'};position:absolute;inset:0;background:rgba(15,23,42,0.88);backdrop-filter:blur(4px);padding:20px;align-items:center;justify-content:center;">
              ${
                activeCheckpoint
                  ? `
                <div style="background:#fff;border-radius:16px;padding:20px;max-width:500px;width:100%;color:var(--color-text-primary);">
                  <div class="badge badge-ai" style="margin-bottom:8px;">⏸️ Câu hỏi tại mốc ${activeCheckpoint.time}s</div>
                  <h3 style="margin:0 0 14px;font-size:1.08rem;">${escapeHtml(activeCheckpoint.q)}</h3>
                  <div style="display:grid;gap:8px;" id="iv-opts">
                    ${activeCheckpoint.options
                      .map((o, i) => `<button class="quiz-opt" data-i="${i}">${String.fromCharCode(65 + i)}. ${escapeHtml(o)}</button>`)
                      .join('')}
                  </div>
                </div>
              `
                  : ''
              }
            </div>
          </div>

          <div style="margin-top:14px;">
            <div style="position:relative;height:14px;background:#e2e8f0;border-radius:999px;overflow:visible;margin-bottom:12px;cursor:pointer;" id="iv-timeline">
              <div style="width:${pct}%;height:100%;background:var(--color-primary-gradient);border-radius:999px;"></div>
              ${checkpoints
                .map(
                  (c) => `
                <div title="Mốc ${c.time}s" style="position:absolute;left:${(c.time / duration) * 100}%;top:-3px;width:12px;height:20px;border-radius:4px;background:${c.triggered ? '#10b981' : '#f59e0b'};transform:translateX(-50%);border:2px solid #fff;"></div>
              `
                )
                .join('')}
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
              <div style="display:flex;gap:8px;">
                <button class="btn btn-primary" id="iv-play">${playing ? '⏸️ Tạm dừng' : '▶️ Phát video'}</button>
                <button class="btn btn-outline" id="iv-reset">🔄 Xem lại từ đầu</button>
              </div>
              <span style="font-weight:700;color:var(--color-text-secondary);">${Math.floor(currentTime)}s / ${Math.floor(duration)}s</span>
            </div>
          </div>
        </div>

        <div class="panel">
          <h3 style="margin-top:0;">⚙️ Tùy chỉnh Video &amp; Mốc câu hỏi</h3>
          <div class="form-group">
            <label>Tải video MP4 từ máy tính (tùy chọn)</label>
            <input type="file" accept="video/*" class="form-control" id="iv-file">
          </div>

          <h4>➕ Thêm mốc câu hỏi mới</h4>
          <form id="iv-add-cp">
            <div class="form-group">
              <label>Thời điểm dừng (giây)</label>
              <input type="number" class="form-control" id="cp-time" min="1" max="600" value="6" required>
            </div>
            <div class="form-group">
              <label>Câu hỏi</label>
              <input class="form-control" id="cp-q" required placeholder="VD: Lá cây có màu xanh nhờ chất gì?">
            </div>
            <div class="form-group">
              <label>4 đáp án (ngăn cách bởi |)</label>
              <input class="form-control" id="cp-opts" required placeholder="Diệp lục | Tinh bột | Xenlulozơ | Nước">
            </div>
            <div class="form-group">
              <label>Đáp án đúng</label>
              <select class="form-control" id="cp-ans">
                <option value="0">Đáp án A</option>
                <option value="1">Đáp án B</option>
                <option value="2">Đáp án C</option>
                <option value="3">Đáp án D</option>
              </select>
            </div>
            <button type="submit" class="btn btn-accent" style="width:100%;">➕ Thêm mốc tương tác</button>
          </form>
        </div>
      </div>
    `;

    drawScene();

    container.querySelector('#iv-back').addEventListener('click', () => {
      stopLoop();
      navigate('/');
    });

    container.querySelector('#iv-play').addEventListener('click', () => {
      if (activeCheckpoint) return;
      if (playing) {
        stopLoop();
        container.querySelector('#iv-html-video')?.pause();
        render();
      } else {
        if (currentTime >= duration) currentTime = 0;
        playing = true;
        container.querySelector('#iv-html-video')?.play();
        startLoop();
        render();
      }
    });

    container.querySelector('#iv-reset').addEventListener('click', () => {
      stopLoop();
      currentTime = 0;
      score = 0;
      activeCheckpoint = null;
      checkpoints.forEach((c) => (c.triggered = false));
      const vid = container.querySelector('#iv-html-video');
      if (vid) {
        vid.currentTime = 0;
        vid.pause();
      }
      render();
    });

    container.querySelector('#iv-file').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      stopLoop();
      customVideoUrl = URL.createObjectURL(file);
      currentTime = 0;
      checkpoints.forEach((c) => (c.triggered = false));
      render();
      const vid = container.querySelector('#iv-html-video');
      vid?.addEventListener('loadedmetadata', () => {
        duration = Math.max(5, Math.round(vid.duration));
        render();
      });
    });

    container.querySelector('#iv-add-cp').addEventListener('submit', (e) => {
      e.preventDefault();
      const time = Number(container.querySelector('#cp-time').value);
      const q = container.querySelector('#cp-q').value.trim();
      const opts = container.querySelector('#cp-opts').value.split('|').map((s) => s.trim()).filter(Boolean);
      const ans = Number(container.querySelector('#cp-ans').value);
      while (opts.length < 4) opts.push('Đáp án khác');
      checkpoints.push({ time, q, options: opts.slice(0, 4), answer: ans, triggered: false });
      checkpoints.sort((a, b) => a.time - b.time);
      showToast(`Đã thêm câu hỏi ở mốc ${time}s!`, 'success');
      render();
    });

    if (activeCheckpoint) {
      let locked = false;
      container.querySelectorAll('#iv-opts .quiz-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (locked) return;
          locked = true;
          const idx = Number(btn.dataset.i);
          if (idx === activeCheckpoint.answer) {
            btn.classList.add('correct');
            score += 10;
            playCorrect();
            const player = loadStorage('cgh_player_interactive-video', 'Học sinh 1');
            addLeaderboardScore('interactive-video', player, 10);
            showToast(`Chính xác! +10đ cho ${player}`, 'success');
          } else {
            btn.classList.add('wrong');
            container.querySelector(`#iv-opts .quiz-opt[data-i="${activeCheckpoint.answer}"]`)?.classList.add('correct');
            playWrong();
            showToast('Chưa đúng, chú ý nghe lại đoạn vừa rồi nhé!', 'warning');
          }
          setTimeout(() => {
            activeCheckpoint = null;
            playing = true;
            container.querySelector('#iv-html-video')?.play();
            startLoop();
            render();
          }, 950);
        });
      });
    }
  }

  function startLoop() {
    if (timerId) clearInterval(timerId);
    timerId = setInterval(() => {
      const vid = container.querySelector('#iv-html-video');
      if (vid) {
        currentTime = vid.currentTime;
      } else {
        currentTime += 0.25;
      }

      const hit = checkpoints.find((c) => !c.triggered && currentTime >= c.time);
      if (hit) {
        hit.triggered = true;
        activeCheckpoint = hit;
        stopLoop();
        vid?.pause();
        render();
        return;
      }

      if (currentTime >= duration) {
        stopLoop();
        playFanfare();
        launchConfetti();
        showToast(`Hoàn thành video bài giảng! Tổng điểm: ${score}`, 'success');
        render();
        return;
      }

      drawScene();
      const timelineFill = container.querySelector('#iv-timeline > div');
      if (timelineFill) timelineFill.style.width = `${Math.min(100, (currentTime / duration) * 100)}%`;
    }, 250);
  }

  function drawScene() {
    const canvas = container.querySelector('#iv-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const t = currentTime;
    const grad = ctx.createLinearGradient(0, 0, 0, 360);
    grad.addColorStop(0, '#38bdf8');
    grad.addColorStop(0.7, '#bae6fd');
    grad.addColorStop(0.7, '#22c55e');
    grad.addColorStop(1, '#15803d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 640, 360);

    // Sun
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(95, 75, 36 + Math.sin(t * 2) * 3, 0, Math.PI * 2);
    ctx.fill();

    // Sun rays to plant
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(130, 95);
    ctx.lineTo(280, 185);
    ctx.stroke();

    // Plant stem & leaves growing with time
    const grow = Math.min(1, 0.35 + (t / duration) * 0.65);
    ctx.strokeStyle = '#166534';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(320, 270);
    ctx.lineTo(320, 270 - 110 * grow);
    ctx.stroke();

    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.ellipse(290, 220, 34 * grow, 16 * grow, -0.4, 0, Math.PI * 2);
    ctx.ellipse(350, 200, 34 * grow, 16 * grow, 0.4, 0, Math.PI * 2);
    ctx.fill();

    // Captions
    ctx.fillStyle = 'rgba(15,23,42,0.72)';
    ctx.fillRect(20, 295, 600, 48);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px "Be Vietnam Pro", sans-serif';
    const caption =
      t < 5
        ? '1. Ánh sáng Mặt Trời cung cấp năng lượng cho lá cây quang hợp.'
        : t < 10
          ? '2. Rễ cây hút nước và muối khoáng nuôi thân, lá phát triển.'
          : '3. Cây xanh hấp thụ CO₂ và nhả khí Oxi (O₂) làm sạch không khí.';
    ctx.fillText(caption, 36, 325);
  }

  render();
  return () => {
    stopLoop();
    cleanupLb();
  };
}
