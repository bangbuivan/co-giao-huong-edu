import { GAME_LABELS, getGlobalLeaderboard, mountLeaderboardPanel } from '../leaderboard.js';
import { escapeHtml } from '../utils.js';

/**
 * Unified Scoreboard & Leaderboard overview page (/bang-xep-hang).
 */
export function renderLeaderboardPage(container, navigate) {
  const gameIds = Object.keys(GAME_LABELS);
  let activeGame = gameIds[0];
  let unmountPanel = null;

  container.innerHTML = `
    <div class="workspace-header">
      <div class="container workspace-header-inner">
        <div class="workspace-title">
          <div style="font-size:2.1rem;">🏆</div>
          <div>
            <h1>Bảng Điểm &amp; Bảng Xếp Hạng Lớp Học</h1>
            <p>Theo dõi điểm thi đua của từng trò chơi và bảng tổng sắp toàn lớp</p>
          </div>
        </div>
        <button class="btn btn-glass" id="lbp-back">← Trang chủ</button>
      </div>
    </div>

    <div class="container two-col">
      <div>
        <div class="panel" style="margin-bottom:20px;">
          <h3 style="margin-top:0;">🎯 Chọn trò chơi để xem bảng điểm</h3>
          <div class="filter-tabs" id="lbp-game-tabs">
            ${gameIds
              .map(
                (gid, idx) => `
              <button class="filter-tab ${idx === 0 ? 'active' : ''}" data-gid="${gid}">${escapeHtml(GAME_LABELS[gid])}</button>
            `
              )
              .join('')}
          </div>
        </div>
        <div id="lbp-game-mount"></div>
      </div>

      <div class="panel">
        <h3 style="margin-top:0;">👑 Bảng Xếp Hạng Tổng (Tất cả trò chơi)</h3>
        <div id="lbp-global-list"></div>
      </div>
    </div>
  `;

  function renderGlobal() {
    const listEl = container.querySelector('#lbp-global-list');
    const global = getGlobalLeaderboard();
    if (!global.length) {
      listEl.innerHTML = `<div class="lb-empty">Chưa có điểm tổng hợp. Khi học sinh ghi điểm ở bất kỳ trò chơi nào, bảng tổng sắp sẽ tự cập nhật tại đây.</div>`;
      return;
    }
    listEl.innerHTML = `
      <div class="lb-list">
        ${global
          .map((row, idx) => {
            const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
            return `
            <div class="lb-row ${idx < 3 ? `lb-top-${idx + 1}` : ''}">
              <div class="lb-rank">${medal}</div>
              <div class="lb-info">
                <div class="lb-name">${escapeHtml(row.name)}</div>
                <div class="lb-meta">Tham gia ${row.games} trò chơi</div>
              </div>
              <span class="lb-score">${row.score}đ</span>
            </div>
          `;
          })
          .join('')}
      </div>
    `;
  }

  function mountSelected() {
    if (typeof unmountPanel === 'function') unmountPanel();
    unmountPanel = mountLeaderboardPanel(container.querySelector('#lbp-game-mount'), activeGame);
    renderGlobal();
  }

  const onGlobalUpdate = () => renderGlobal();
  window.addEventListener('cgh:leaderboard-updated', onGlobalUpdate);

  container.querySelector('#lbp-back').addEventListener('click', () => navigate('/'));
  container.querySelectorAll('#lbp-game-tabs .filter-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('#lbp-game-tabs .filter-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeGame = btn.dataset.gid;
      mountSelected();
    });
  });

  mountSelected();

  return () => {
    window.removeEventListener('cgh:leaderboard-updated', onGlobalUpdate);
    if (typeof unmountPanel === 'function') unmountPanel();
  };
}
