import { DEFAULT_STUDENTS } from './data.js';
import { downloadTextFile, escapeHtml, loadStorage, saveStorage, showToast } from './utils.js';

const PREFIX = 'cgh_lb_';

export const GAME_LABELS = {
  'wheel-quiz': '🎡 Vòng Quay - Đua Vịt',
  'tug-of-war': '🪢 Kéo Co Kiến Thức',
  'flip-puzzle': '🧩 Lật Mảnh Ghép',
  flashcard: '🃏 Thẻ Lật Flashcard',
  crossword: '🔤 Giải Ô Chữ',
  'hand-slash': '✋ Chém Hoa Quả',
  'zombie-defense': '🚂 Chặn Zombie & Đoàn Tàu',
  'interactive-video': '🎬 Video Tương Tác',
  'interactive-image': '🖼️ Ảnh Tương Tác',
  'paper-mode': '📄 Chế Độ Giấy',
  'student-join': '🎮 Tham Gia Mã PIN'
};

export function getLeaderboard(gameId) {
  const list = loadStorage(`${PREFIX}${gameId}`, []);
  return [...list].sort((a, b) => b.score - a.score || b.updatedAt - a.updatedAt);
}

export function addLeaderboardScore(gameId, name, delta, mode = 'add') {
  const cleanName = (name || '').trim() || 'Học sinh';
  const list = loadStorage(`${PREFIX}${gameId}`, []);
  const idx = list.findIndex((r) => r.name.toLowerCase() === cleanName.toLowerCase());
  const now = Date.now();
  if (idx >= 0) {
    list[idx].score = mode === 'best' ? Math.max(list[idx].score, delta) : Math.max(0, list[idx].score + delta);
    list[idx].plays = (list[idx].plays || 1) + 1;
    list[idx].updatedAt = now;
  } else {
    list.push({ name: cleanName, score: Math.max(0, delta), plays: 1, updatedAt: now });
  }
  saveStorage(`${PREFIX}${gameId}`, list);
  window.dispatchEvent(new CustomEvent('cgh:leaderboard-updated', { detail: { gameId } }));
  return getLeaderboard(gameId);
}

export function clearLeaderboard(gameId) {
  saveStorage(`${PREFIX}${gameId}`, []);
  window.dispatchEvent(new CustomEvent('cgh:leaderboard-updated', { detail: { gameId } }));
}

export function getGlobalLeaderboard() {
  const totals = new Map();
  Object.keys(GAME_LABELS).forEach((gid) => {
    getLeaderboard(gid).forEach((row) => {
      const key = row.name.toLowerCase();
      const prev = totals.get(key) || { name: row.name, score: 0, games: 0 };
      prev.score += row.score;
      prev.games += 1;
      totals.set(key, prev);
    });
  });
  return Array.from(totals.values()).sort((a, b) => b.score - a.score);
}

/**
 * Mounts a live Scoreboard & Leaderboard panel for a specific game.
 * Returns a cleanup function that removes the update listener.
 */
export function mountLeaderboardPanel(mountEl, gameId, options = {}) {
  if (!mountEl) return () => {};
  const title = options.title || '🏆 Bảng Điểm & Bảng Xếp Hạng';
  const defaultPlayerKey = `cgh_player_${gameId}`;

  function render() {
    const entries = getLeaderboard(gameId);
    const students = loadStorage('cgh_students', DEFAULT_STUDENTS);
    const activePlayer = loadStorage(defaultPlayerKey, students[0] || 'Học sinh 1');

    mountEl.innerHTML = `
      <div class="panel lb-panel">
        <div class="lb-header">
          <div>
            <h3 style="margin:0;font-size:1.1rem;">${escapeHtml(title)}</h3>
            <div style="font-size:0.82rem;color:var(--color-text-muted);">${escapeHtml(GAME_LABELS[gameId] || '')}</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="btn btn-sm btn-outline" id="lb-export-${gameId}" title="Xuất CSV">⬇ CSV</button>
            <button class="btn btn-sm btn-outline" id="lb-clear-${gameId}" title="Làm mới bảng điểm">🔄 Xóa</button>
          </div>
        </div>

        <form class="lb-quick-add" id="lb-form-${gameId}">
          <input class="form-control" id="lb-name-${gameId}" list="lb-students-list-${gameId}" value="${escapeHtml(activePlayer)}" placeholder="Tên học sinh / đội..." required>
          <datalist id="lb-students-list-${gameId}">
            ${students.map((s) => `<option value="${escapeHtml(s)}"></option>`).join('')}
          </datalist>
          <input type="number" class="form-control" id="lb-pts-${gameId}" value="10" min="1" max="500" style="width:82px;">
          <button type="submit" class="btn btn-primary btn-sm">+ Cộng</button>
        </form>

        <div class="lb-list">
          ${
            entries.length === 0
              ? `<div class="lb-empty">Chưa có điểm nào được ghi nhận. Hãy chơi hoặc cộng điểm cho học sinh/đội!</div>`
              : entries
                  .map((row, idx) => {
                    const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
                    return `
                    <div class="lb-row ${idx < 3 ? `lb-top-${idx + 1}` : ''}">
                      <div class="lb-rank">${medal}</div>
                      <div class="lb-info">
                        <div class="lb-name">${escapeHtml(row.name)}</div>
                        <div class="lb-meta">${row.plays || 1} lượt ghi điểm</div>
                      </div>
                      <div class="lb-actions">
                        <span class="lb-score">${row.score}đ</span>
                        <button class="btn btn-sm btn-outline lb-step-btn" data-name="${escapeHtml(row.name)}" data-delta="5" title="Cộng 5đ">+5</button>
                        <button class="btn btn-sm btn-outline lb-step-btn" data-name="${escapeHtml(row.name)}" data-delta="-5" title="Trừ 5đ">-5</button>
                      </div>
                    </div>
                  `;
                  })
                  .join('')
          }
        </div>
      </div>
    `;

    const nameInput = mountEl.querySelector(`#lb-name-${gameId}`);
    nameInput?.addEventListener('change', () => {
      saveStorage(defaultPlayerKey, nameInput.value.trim());
    });

    mountEl.querySelector(`#lb-form-${gameId}`)?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = nameInput.value.trim();
      const pts = Number(mountEl.querySelector(`#lb-pts-${gameId}`).value) || 10;
      saveStorage(defaultPlayerKey, name);
      addLeaderboardScore(gameId, name, pts);
      showToast(`Đã cộng +${pts}đ cho ${name}!`, 'success');
    });

    mountEl.querySelectorAll('.lb-step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const delta = Number(btn.dataset.delta);
        addLeaderboardScore(gameId, btn.dataset.name, delta);
      });
    });

    mountEl.querySelector(`#lb-clear-${gameId}`)?.addEventListener('click', () => {
      clearLeaderboard(gameId);
      showToast('Đã làm mới bảng xếp hạng trò chơi này');
    });

    mountEl.querySelector(`#lb-export-${gameId}`)?.addEventListener('click', () => {
      if (!entries.length) {
        showToast('Bảng điểm đang trống!', 'warning');
        return;
      }
      const csv = ['Hang,Ten,Diem,Luot']
        .concat(entries.map((r, i) => `${i + 1},"${r.name.replace(/"/g, '""')}",${r.score},${r.plays || 1}`))
        .join('\n');
      downloadTextFile(`bang-diem-${gameId}.csv`, '\uFEFF' + csv, 'text/csv;charset=utf-8');
      showToast('Đã tải bảng điểm CSV!', 'success');
    });
  }

  const onUpdate = (e) => {
    if (!e.detail || e.detail.gameId === gameId) render();
  };
  window.addEventListener('cgh:leaderboard-updated', onUpdate);
  render();
  return () => window.removeEventListener('cgh:leaderboard-updated', onUpdate);
}
