import { downloadTextFile, escapeHtml, loadStorage, saveStorage, showToast } from '../utils.js';

const BRANCH_COLORS = ['#667eea', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#8b5cf6'];

/**
 * Interactive Radial Mind Map builder (/mind-map).
 */
export function renderMindMapPage(container, navigate) {
  let mapData = loadStorage('cgh_mindmap', {
    center: 'Đổi mới Phương pháp Dạy học',
    branches: [
      { id: 1, title: 'Trò chơi học tập', children: ['Kéo co kiến thức', 'Vòng quay may mắn', 'Lật mảnh ghép'] },
      { id: 2, title: 'Ứng dụng AI', children: ['Soạn SKKN', 'Tạo đề thi 7991'] },
      { id: 3, title: 'Quản lý lớp học', children: ['Đồng hồ đếm ngược', 'Rồng ngủ tiếng ồn'] },
      { id: 4, title: 'Đánh giá học sinh', children: ['Tham gia mã PIN', 'Chế độ thẻ giấy'] }
    ]
  });

  let selectedBranchIdx = 0;

  function renderSvg() {
    const cx = 360;
    const cy = 230;
    const total = Math.max(1, mapData.branches.length);
    const lines = [];
    const nodes = [];

    mapData.branches.forEach((b, i) => {
      const ang = (i / total) * Math.PI * 2 - Math.PI / 2;
      const bx = cx + Math.cos(ang) * 145;
      const by = cy + Math.sin(ang) * 115;
      const color = BRANCH_COLORS[i % BRANCH_COLORS.length];

      lines.push(`<path d="M${cx},${cy} Q${(cx + bx) / 2},${cy} ${bx},${by}" fill="none" stroke="${color}" stroke-width="4" opacity="0.85"/>`);
      nodes.push(`
        <g class="mm-branch-node" data-i="${i}" style="cursor:pointer;">
          <rect x="${bx - 74}" y="${by - 20}" width="148" height="40" rx="12" fill="${color}" stroke="${i === selectedBranchIdx ? '#0f172a' : '#fff'}" stroke-width="${i === selectedBranchIdx ? 3 : 2}"/>
          <text x="${bx}" y="${by + 5}" text-anchor="middle" fill="#fff" font-size="12" font-weight="bold">${escapeHtml(b.title.slice(0, 20))}</text>
        </g>
      `);

      (b.children || []).forEach((ch, ci) => {
        const subAng = ang + (ci - (b.children.length - 1) / 2) * 0.36;
        const sx = bx + Math.cos(subAng) * 105;
        const sy = by + Math.sin(subAng) * 76;
        lines.push(`<line x1="${bx}" y1="${by}" x2="${sx}" y2="${sy}" stroke="${color}" stroke-width="2" stroke-dasharray="4 3"/>`);
        nodes.push(`
          <g>
            <rect x="${sx - 62}" y="${sy - 14}" width="124" height="28" rx="8" fill="#ffffff" stroke="${color}" stroke-width="2"/>
            <text x="${sx}" y="${sy + 4}" text-anchor="middle" fill="#1e293b" font-size="11" font-weight="600">${escapeHtml(ch.slice(0, 18))}</text>
          </g>
        `);
      });
    });

    return `
      <svg id="mm-svg" viewBox="0 0 720 460" style="width:100%;height:auto;background:#f8fafc;border-radius:16px;border:1px solid var(--color-border);">
        ${lines.join('')}
        ${nodes.join('')}
        <g>
          <rect x="${cx - 96}" y="${cy - 32}" width="192" height="64" rx="18" fill="url(#mmGrad)" stroke="#fff" stroke-width="3"/>
          <text x="${cx}" y="${cy + 5}" text-anchor="middle" fill="#fff" font-size="13" font-weight="800">${escapeHtml(mapData.center.slice(0, 26))}</text>
        </g>
        <defs>
          <linearGradient id="mmGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#667eea"/>
            <stop offset="100%" stop-color="#764ba2"/>
          </linearGradient>
        </defs>
      </svg>
    `;
  }

  function render() {
    const activeBranch = mapData.branches[selectedBranchIdx];
    container.innerHTML = `
      <div class="workspace-header">
        <div class="container workspace-header-inner">
          <div class="workspace-title">
            <div style="font-size:2.1rem;">🧠</div>
            <div>
              <h1>Sơ Đồ Tư Duy Tương Tác</h1>
              <p>Hệ thống hóa kiến thức bài học bằng nhánh màu trực quan</p>
            </div>
          </div>
          <button class="btn btn-glass" id="mm-back">← Trang chủ</button>
        </div>
      </div>

      <div class="container two-col">
        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
            <strong>Nhấn vào một nhánh chính trên sơ đồ để chỉnh sửa</strong>
            <button class="btn btn-sm btn-accent" id="mm-export">⬇ Tải sơ đồ (.svg)</button>
          </div>
          ${renderSvg()}
        </div>

        <div class="panel">
          <h3 style="margin-top:0;">✏️ Chỉnh sửa sơ đồ</h3>
          <div class="form-group">
            <label>Chủ đề trung tâm</label>
            <div style="display:flex;gap:8px;">
              <input class="form-control" id="mm-center-input" value="${escapeHtml(mapData.center)}">
              <button class="btn btn-primary btn-sm" id="mm-save-center">Lưu</button>
            </div>
          </div>

          <form id="mm-add-branch" class="form-group">
            <label>➕ Thêm nhánh chính mới</label>
            <div style="display:flex;gap:8px;">
              <input class="form-control" id="mm-new-branch" required placeholder="VD: Hoạt động trải nghiệm">
              <button type="submit" class="btn btn-success btn-sm">Thêm</button>
            </div>
          </form>

          ${
            activeBranch
              ? `
            <div style="background:#f8fafc;border:1px solid var(--color-border);border-radius:12px;padding:14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                <strong>Nhánh: ${escapeHtml(activeBranch.title)}</strong>
                <button class="btn btn-sm btn-outline" id="mm-del-branch">🗑️ Xóa nhánh</button>
              </div>
              <form id="mm-add-child" style="display:flex;gap:8px;margin-bottom:10px;">
                <input class="form-control" id="mm-new-child" required placeholder="Thêm ý nhỏ...">
                <button type="submit" class="btn btn-primary btn-sm">+</button>
              </form>
              <ul style="margin:0;padding-left:18px;font-size:0.9rem;">
                ${activeBranch.children.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
              </ul>
            </div>
          `
              : ''
          }
        </div>
      </div>
    `;

    container.querySelector('#mm-back').addEventListener('click', () => navigate('/'));
    container.querySelectorAll('.mm-branch-node').forEach((g) => {
      g.addEventListener('click', () => {
        selectedBranchIdx = Number(g.dataset.i);
        render();
      });
    });

    container.querySelector('#mm-save-center').addEventListener('click', () => {
      mapData.center = container.querySelector('#mm-center-input').value.trim() || 'Chủ đề chính';
      saveStorage('cgh_mindmap', mapData);
      showToast('Đã cập nhật chủ đề trung tâm!', 'success');
      render();
    });

    container.querySelector('#mm-add-branch').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = container.querySelector('#mm-new-branch').value.trim();
      mapData.branches.push({ id: Date.now(), title, children: [] });
      selectedBranchIdx = mapData.branches.length - 1;
      saveStorage('cgh_mindmap', mapData);
      render();
    });

    container.querySelector('#mm-add-child')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const ch = container.querySelector('#mm-new-child').value.trim();
      activeBranch.children.push(ch);
      saveStorage('cgh_mindmap', mapData);
      render();
    });

    container.querySelector('#mm-del-branch')?.addEventListener('click', () => {
      mapData.branches.splice(selectedBranchIdx, 1);
      selectedBranchIdx = Math.max(0, selectedBranchIdx - 1);
      saveStorage('cgh_mindmap', mapData);
      render();
    });

    container.querySelector('#mm-export').addEventListener('click', () => {
      const svgEl = container.querySelector('#mm-svg');
      if (!svgEl) return;
      downloadTextFile('so-do-tu-duy.svg', svgEl.outerHTML, 'image/svg+xml;charset=utf-8');
      showToast('Đã tải sơ đồ tư duy (.svg)!', 'success');
    });
  }

  render();
}
