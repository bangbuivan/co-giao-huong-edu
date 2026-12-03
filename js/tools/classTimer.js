import { launchConfetti, playAlarm, playTick, showToast } from '../utils.js';

/**
 * Classroom Countdown Timer with 4 visual themes (/class-timer).
 */
export function renderClassTimerPage(container, navigate) {
  let totalSeconds = 120;
  let remaining = 120;
  let running = false;
  let intervalId = null;
  let theme = 'classic'; // classic | bomb | rocket | hourglass

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function stopTimer() {
    running = false;
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  function renderVisual() {
    const pct = totalSeconds > 0 ? (remaining / totalSeconds) * 100 : 0;
    const elapsedPct = 100 - pct;
    if (theme === 'bomb') {
      return `
        <div style="text-align:center;">
          <div style="font-size:4.2rem;transform:scale(${remaining <= 5 && running ? 1.15 : 1});transition:transform 0.2s;">
            ${remaining === 0 ? '💥' : '💣'}
          </div>
          <div style="max-width:340px;margin:12px auto;height:14px;border-radius:999px;background:#fee2e2;overflow:hidden;">
            <div style="width:${pct}%;height:100%;background:linear-gradient(90deg,#ef4444,#f59e0b);transition:width 0.3s;"></div>
          </div>
          <div style="font-size:4rem;font-weight:800;color:${remaining <= 10 ? '#dc2626' : '#1e293b'};">${formatTime(remaining)}</div>
        </div>
      `;
    }
    if (theme === 'rocket') {
      return `
        <div style="text-align:center;">
          <div style="height:110px;display:flex;align-items:flex-end;justify-content:center;position:relative;">
            <div style="font-size:3.5rem;transform:translateY(-${Math.round(elapsedPct * 0.65)}px);transition:transform 0.4s;">🚀</div>
          </div>
          <div style="font-size:4rem;font-weight:800;color:var(--color-primary-dark);">${formatTime(remaining)}</div>
          <div style="font-size:0.9rem;color:var(--color-text-muted);">${remaining === 0 ? 'Đã phóng tên lửa!' : 'Đếm ngược chuẩn bị phóng...'}</div>
        </div>
      `;
    }
    if (theme === 'hourglass') {
      return `
        <div style="text-align:center;">
          <div style="font-size:4rem;display:inline-block;transform:rotate(${running ? (remaining % 2 === 0 ? 0 : 12) : 0}deg);transition:transform 0.3s;">⏳</div>
          <div style="font-size:4rem;font-weight:800;color:#d97706;">${formatTime(remaining)}</div>
          <div style="max-width:320px;margin:10px auto;height:10px;background:#fef3c7;border-radius:999px;overflow:hidden;">
            <div style="width:${elapsedPct}%;height:100%;background:#f59e0b;transition:width 0.3s;"></div>
          </div>
        </div>
      `;
    }
    return `
      <div style="text-align:center;">
        <div style="font-size:clamp(3.4rem,8vw,5.4rem);font-weight:800;letter-spacing:3px;background:var(--color-primary-gradient);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">
          ${formatTime(remaining)}
        </div>
        <div style="max-width:400px;margin:12px auto 0;height:12px;background:#e2e8f0;border-radius:999px;overflow:hidden;">
          <div style="width:${pct}%;height:100%;background:var(--color-primary-gradient);transition:width 0.3s;"></div>
        </div>
      </div>
    `;
  }

  function render() {
    container.innerHTML = `
      <div class="workspace-header">
        <div class="container workspace-header-inner">
          <div class="workspace-title">
            <div style="font-size:2.1rem;">⏱️</div>
            <div>
              <h1>Đồng Hồ Đếm Ngược Lớp Học</h1>
              <p>Quản lý thời gian thảo luận nhóm, làm bài tập với 4 giao diện sinh động</p>
            </div>
          </div>
          <button class="btn btn-glass" id="ct-back">← Trang chủ</button>
        </div>
      </div>

      <div class="container" style="max-width:860px;">
        <div class="panel" id="timer-panel" style="padding:30px;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:24px;">
            <button class="filter-tab ${theme === 'classic' ? 'active' : ''}" data-theme="classic">⏱️ Cổ điển</button>
            <button class="filter-tab ${theme === 'bomb' ? 'active' : ''}" data-theme="bomb">💣 Bom hẹn giờ</button>
            <button class="filter-tab ${theme === 'rocket' ? 'active' : ''}" data-theme="rocket">🚀 Tên lửa</button>
            <button class="filter-tab ${theme === 'hourglass' ? 'active' : ''}" data-theme="hourglass">⏳ Đồng hồ cát</button>
          </div>

          <div id="timer-visual" style="padding:20px 0 28px;">
            ${renderVisual()}
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-bottom:22px;">
            <button class="btn btn-primary btn-lg" id="ct-toggle">${running ? '⏸️ Tạm dừng' : '▶️ Bắt đầu'}</button>
            <button class="btn btn-outline btn-lg" id="ct-reset">🔄 Đặt lại</button>
            <button class="btn btn-outline btn-lg" id="ct-fullscreen">⛶ Toàn màn hình</button>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;padding-top:16px;border-top:1px solid var(--color-border);">
            <button class="btn btn-sm btn-outline preset-btn" data-sec="30">30 giây</button>
            <button class="btn btn-sm btn-outline preset-btn" data-sec="60">1 phút</button>
            <button class="btn btn-sm btn-outline preset-btn" data-sec="120">2 phút</button>
            <button class="btn btn-sm btn-outline preset-btn" data-sec="300">5 phút</button>
            <button class="btn btn-sm btn-outline preset-btn" data-sec="600">10 phút</button>
            <div style="display:flex;gap:6px;align-items:center;">
              <input type="number" id="custom-min" min="1" max="120" value="3" class="form-control" style="width:74px;padding:6px 8px;">
              <button class="btn btn-sm btn-accent" id="set-custom-min">Đặt phút</button>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#ct-back').addEventListener('click', () => {
      stopTimer();
      navigate('/');
    });

    container.querySelectorAll('[data-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        theme = btn.dataset.theme;
        render();
      });
    });

    container.querySelector('#ct-toggle').addEventListener('click', () => {
      if (running) {
        stopTimer();
        render();
        return;
      }
      if (remaining <= 0) remaining = totalSeconds;
      running = true;
      render();
      intervalId = setInterval(() => {
        if (remaining > 0) {
          remaining--;
          if (remaining <= 5 && remaining > 0) playTick();
          const vis = container.querySelector('#timer-visual');
          if (vis) vis.innerHTML = renderVisual();
        }
        if (remaining === 0) {
          stopTimer();
          playAlarm();
          launchConfetti();
          showToast('⏰ Hết giờ rồi!', 'warning');
          render();
        }
      }, 1000);
    });

    container.querySelector('#ct-reset').addEventListener('click', () => {
      stopTimer();
      remaining = totalSeconds;
      render();
    });

    container.querySelector('#ct-fullscreen').addEventListener('click', () => {
      const panel = container.querySelector('#timer-panel');
      if (!document.fullscreenElement) {
        panel.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.();
      }
    });

    container.querySelectorAll('.preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopTimer();
        totalSeconds = Number(btn.dataset.sec);
        remaining = totalSeconds;
        render();
      });
    });

    container.querySelector('#set-custom-min').addEventListener('click', () => {
      const mins = Math.max(1, Math.min(120, Number(container.querySelector('#custom-min').value) || 1));
      stopTimer();
      totalSeconds = mins * 60;
      remaining = totalSeconds;
      render();
    });
  }

  render();
  return () => stopTimer();
}
