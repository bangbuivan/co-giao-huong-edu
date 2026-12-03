import { playAlarm, showToast } from '../utils.js';

/**
 * Classroom Noise Tracker ("Rồng Ngủ - Quản lý tiếng ồn") (/noise-tracker).
 */
export function renderNoiseTrackerPage(container, navigate) {
  let threshold = 55;
  let level = 20;
  let micActive = false;
  let stream = null;
  let rafId = null;
  let lastAlert = 0;

  function stopMic() {
    micActive = false;
    if (rafId) cancelAnimationFrame(rafId);
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
  }

  function updateDragonUI() {
    const awake = level >= threshold;
    const dragonEl = container.querySelector('#dragon-emoji');
    const statusEl = container.querySelector('#dragon-status');
    const barEl = container.querySelector('#noise-bar');
    const valEl = container.querySelector('#noise-val');
    if (!dragonEl) return;

    valEl.textContent = `${Math.round(level)}%`;
    barEl.style.width = `${Math.min(100, Math.round(level))}%`;
    barEl.style.background = awake
      ? 'linear-gradient(90deg, #f59e0b, #ef4444)'
      : 'linear-gradient(90deg, #10b981, #38bdf8)';

    if (awake) {
      dragonEl.textContent = '🐲🔥';
      statusEl.textContent = '⚠️ Lớp hơi ồn rồi! Rồng đã thức giấc!';
      statusEl.style.color = '#dc2626';
      const now = Date.now();
      if (now - lastAlert > 3000) {
        lastAlert = now;
        playAlarm();
      }
    } else {
      dragonEl.textContent = '🐉💤';
      statusEl.textContent = '✨ Lớp học rất ngoan! Rồng đang ngủ say...';
      statusEl.style.color = '#059669';
    }
  }

  container.innerHTML = `
    <div class="workspace-header">
      <div class="container workspace-header-inner">
        <div class="workspace-title">
          <div style="font-size:2.1rem;">🐉</div>
          <div>
            <h1>Rồng Ngủ — Quản Lý Tiếng Ồn Lớp Học</h1>
            <p>Giữ trật tự lớp học nhẹ nhàng: Rồng ngủ khi lớp yên tĩnh, thức giấc khi quá ồn</p>
          </div>
        </div>
        <button class="btn btn-glass" id="nt-back">← Trang chủ</button>
      </div>
    </div>

    <div class="container" style="max-width:740px;">
      <div class="panel" style="text-align:center;padding:34px;">
        <div id="dragon-emoji" style="font-size:5.2rem;transition:transform 0.25s;">🐉💤</div>
        <h2 id="dragon-status" style="margin:10px 0 18px;color:#059669;">✨ Lớp học rất ngoan! Rồng đang ngủ say...</h2>

        <div style="max-width:460px;margin:0 auto 10px;display:flex;justify-content:space-between;font-size:0.86rem;font-weight:700;">
          <span>Mức âm thanh hiện tại: <span id="noise-val">20%</span></span>
          <span>Ngưỡng báo động: <span id="thresh-val">${threshold}%</span></span>
        </div>
        <div style="max-width:460px;height:18px;background:#e2e8f0;border-radius:999px;margin:0 auto 24px;overflow:hidden;position:relative;">
          <div id="noise-bar" style="width:20%;height:100%;transition:width 0.1s linear;background:#10b981;"></div>
        </div>

        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-bottom:24px;">
          <button class="btn btn-primary btn-lg" id="toggle-mic-btn">🎙️ Bật Micro đo trực tiếp</button>
        </div>

        <div style="max-width:460px;margin:0 auto;text-align:left;background:#f8fafc;padding:16px;border-radius:14px;border:1px solid var(--color-border);">
          <div class="form-group">
            <label>Ngưỡng độ ồn đánh thức Rồng: <strong id="thresh-label">${threshold}%</strong></label>
            <input type="range" id="thresh-slider" min="20" max="90" value="${threshold}" style="width:100%;">
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label>Hoặc kéo thanh mô phỏng độ ồn (khi không dùng micro):</label>
            <input type="range" id="sim-slider" min="0" max="100" value="${level}" style="width:100%;">
          </div>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#nt-back').addEventListener('click', () => {
    stopMic();
    navigate('/');
  });

  container.querySelector('#thresh-slider').addEventListener('input', (e) => {
    threshold = Number(e.target.value);
    container.querySelector('#thresh-val').textContent = `${threshold}%`;
    container.querySelector('#thresh-label').textContent = `${threshold}%`;
    updateDragonUI();
  });

  container.querySelector('#sim-slider').addEventListener('input', (e) => {
    if (micActive) return;
    level = Number(e.target.value);
    updateDragonUI();
  });

  const micBtn = container.querySelector('#toggle-mic-btn');
  micBtn.addEventListener('click', async () => {
    if (micActive) {
      stopMic();
      micBtn.textContent = '🎙️ Bật Micro đo trực tiếp';
      showToast('Đã tắt micro');
      return;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      micActive = true;
      micBtn.textContent = '⏹️ Dừng Micro';
      showToast('Đang lắng nghe âm thanh lớp học!', 'success');

      function loop() {
        if (!micActive) return;
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        level = Math.min(100, Math.round((avg / 128) * 100));
        updateDragonUI();
        rafId = requestAnimationFrame(loop);
      }
      loop();
    } catch {
      showToast('Không truy cập được Micro — hãy dùng thanh mô phỏng bên dưới!', 'warning');
    }
  });

  return () => stopMic();
}
