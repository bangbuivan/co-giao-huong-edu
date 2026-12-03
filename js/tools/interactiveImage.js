import { addLeaderboardScore, mountLeaderboardPanel } from '../leaderboard.js';
import { escapeHtml, loadStorage, openModal, playCorrect, showToast } from '../utils.js';

/**
 * Interactive Image Hotspots tool (/interactive-image).
 * Click pins on diagrams to explore or answer questions; teacher can also click image to add pins.
 */
export function renderInteractiveImagePage(container, navigate) {
  let editMode = false;
  let customImg = null;
  let pins = [
    { x: 50, y: 26, title: 'Nhị & Nhụy hoa', info: 'Cơ quan sinh sản của thực vật có hoa, tạo hạt phấn và noãn.' },
    { x: 35, y: 42, title: 'Cánh hoa', info: 'Màu sắc sặc sỡ giúp thu hút ong bướm đến thụ phấn.' },
    { x: 50, y: 66, title: 'Đài hoa', info: 'Nâng đỡ và bảo vệ nụ hoa khi chưa nở.' },
    { x: 50, y: 84, title: 'Cuống hoa', info: 'Nối hoa với cành cây, vận chuyển nước và dinh dưỡng.' }
  ];
  let visited = new Set();

  container.innerHTML = `<div id="ii-view"></div><div class="container" id="ii-lb-mount"></div>`;
  const stage = container.querySelector('#ii-view');
  const cleanupLb = mountLeaderboardPanel(container.querySelector('#ii-lb-mount'), 'interactive-image');

  function render() {
    stage.innerHTML = `
      <div class="workspace-header">
        <div class="container workspace-header-inner">
          <div class="workspace-title">
            <div style="font-size:2.1rem;">🖼️</div>
            <div>
              <h1>Ảnh Tương Tác (Hotspots)</h1>
              <p>Chạm vào các điểm đánh dấu trên tranh/sơ đồ để khám phá kiến thức và kiểm tra nhanh</p>
            </div>
          </div>
          <button class="btn btn-glass" id="ii-back">← Trang chủ</button>
        </div>
      </div>

      <div class="container two-col">
        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
            <span class="badge badge-live">Đã khám phá: ${visited.size} / ${pins.length} điểm</span>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-sm ${!editMode ? 'btn-primary' : 'btn-outline'}" id="mode-play">👆 Chế độ Học sinh</button>
              <button class="btn btn-sm ${editMode ? 'btn-accent' : 'btn-outline'}" id="mode-edit">📌 Thêm điểm chạm</button>
            </div>
          </div>

          <div id="ii-stage" style="position:relative;border-radius:16px;overflow:hidden;border:2px solid var(--color-border);background:#f8fafc;cursor:${editMode ? 'crosshair' : 'default'};">
            ${
              customImg
                ? `<img src="${customImg}" alt="Ảnh tương tác" style="width:100%;display:block;">`
                : `
              <svg viewBox="0 0 600 400" style="width:100%;display:block;background:linear-gradient(180deg,#ecfeff,#dcfce7);">
                <rect x="292" y="255" width="16" height="125" rx="6" fill="#15803d"/>
                <ellipse cx="255" cy="310" rx="38" ry="16" transform="rotate(-25 255 310)" fill="#22c55e"/>
                <ellipse cx="345" cy="300" rx="38" ry="16" transform="rotate(25 345 300)" fill="#22c55e"/>
                <path d="M250 250 Q300 280 350 250 L325 268 L275 268 Z" fill="#166534"/>
                <ellipse cx="235" cy="170" rx="60" ry="38" transform="rotate(-25 235 170)" fill="#f472b6"/>
                <ellipse cx="365" cy="170" rx="60" ry="38" transform="rotate(25 365 170)" fill="#f472b6"/>
                <ellipse cx="265" cy="115" rx="45" ry="58" transform="rotate(-10 265 115)" fill="#fb7185"/>
                <ellipse cx="335" cy="115" rx="45" ry="58" transform="rotate(10 335 115)" fill="#fb7185"/>
                <circle cx="300" cy="155" r="34" fill="#facc15" stroke="#ca8a04" stroke-width="4"/>
                <text x="20" y="34" font-size="18" font-weight="bold" fill="#0f172a">Sơ đồ: Cấu tạo bông hoa</text>
              </svg>
            `
            }
            ${pins
              .map(
                (p, i) => `
              <button class="hotspot-pin" data-idx="${i}" title="${escapeHtml(p.title)}"
                style="position:absolute;left:${p.x}%;top:${p.y}%;transform:translate(-50%,-50%);width:34px;height:34px;border-radius:50%;border:3px solid #fff;background:${visited.has(i) ? '#10b981' : '#667eea'};color:#fff;font-weight:800;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.3);">
                ${i + 1}
              </button>
            `
              )
              .join('')}
          </div>
          ${editMode ? '<p style="margin:10px 0 0;font-size:0.86rem;color:var(--color-accent);font-weight:600;">💡 Nhấn vào vị trí bất kỳ trên ảnh để gắn điểm chạm mới.</p>' : ''}
        </div>

        <div class="panel">
          <h3 style="margin-top:0;">🖼️ Tải ảnh bài giảng của riêng bạn</h3>
          <div class="form-group">
            <input type="file" accept="image/*" class="form-control" id="ii-upload">
          </div>
          <h4>📍 Danh sách điểm chạm (${pins.length})</h4>
          <div style="display:grid;gap:8px;">
            ${pins
              .map(
                (p, i) => `
              <div style="padding:10px 12px;border-radius:10px;background:#f8fafc;border:1px solid var(--color-border);display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <div>
                  <strong>#${i + 1} ${escapeHtml(p.title)}</strong>
                  <div style="font-size:0.82rem;color:var(--color-text-secondary);">${escapeHtml(p.info)}</div>
                </div>
                <button class="btn btn-sm btn-outline del-pin-btn" data-i="${i}">✕</button>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;

    container.querySelector('#ii-back').addEventListener('click', () => navigate('/'));
    container.querySelector('#mode-play').addEventListener('click', () => {
      editMode = false;
      render();
    });
    container.querySelector('#mode-edit').addEventListener('click', () => {
      editMode = true;
      render();
    });

    container.querySelector('#ii-upload').addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      customImg = URL.createObjectURL(f);
      showToast('Đã tải ảnh lên! Chuyển sang "Thêm điểm chạm" để gắn chú thích.', 'success');
      render();
    });

    container.querySelectorAll('.hotspot-pin').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = Number(btn.dataset.idx);
        const p = pins[idx];
        const firstVisit = !visited.has(idx);
        visited.add(idx);
        playCorrect();
        if (firstVisit) {
          const player = loadStorage('cgh_player_interactive-image', 'Học sinh 1');
          addLeaderboardScore('interactive-image', player, 5);
        }
        openModal(`📍 Điểm ${idx + 1}: ${p.title}`, `<p style="font-size:1.05rem;margin-top:0;">${escapeHtml(p.info)}</p>`);
        render();
      });
    });

    container.querySelector('#ii-stage').addEventListener('click', (e) => {
      if (!editMode) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
      const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
      openModal(
        '📌 Thêm điểm chạm mới',
        `
          <form id="new-pin-form">
            <div class="form-group">
              <label>Tiêu đề điểm chạm</label>
              <input class="form-control" id="np-title" required placeholder="VD: Đỉnh núi Fansipan">
            </div>
            <div class="form-group">
              <label>Nội dung / Câu hỏi gợi mở</label>
              <textarea class="form-control" id="np-info" rows="3" required placeholder="Mô tả kiến thức tại vị trí này..."></textarea>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">Lưu điểm chạm</button>
          </form>
        `,
        (root) => {
          root.querySelector('#new-pin-form').addEventListener('submit', (ev) => {
            ev.preventDefault();
            pins.push({
              x,
              y,
              title: root.querySelector('#np-title').value.trim(),
              info: root.querySelector('#np-info').value.trim()
            });
            document.getElementById('modal-close-btn')?.click();
            showToast('Đã gắn điểm chạm lên ảnh!', 'success');
            render();
          });
        }
      );
    });

    container.querySelectorAll('.del-pin-btn').forEach((b) => {
      b.addEventListener('click', () => {
        pins.splice(Number(b.dataset.i), 1);
        visited.clear();
        render();
      });
    });
  }

  render();
  return cleanupLb;
}
