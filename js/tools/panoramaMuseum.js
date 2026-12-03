import { escapeHtml, openModal, playCorrect, showToast } from '../utils.js';

/**
 * Interactive 3D Virtual Art & Student Showcase Gallery (/panorama-museum).
 */
export function renderPanoramaMuseumPage(container, navigate) {
  let angle = 0;
  let works = [
    { title: 'Bảo vệ môi trường xanh', author: 'Minh An - Tổ 1', bg: 'linear-gradient(135deg,#22c55e,#0ea5e9)', icon: '🌱🌍', votes: 14, img: null },
    { title: 'Ước mơ phi hành gia', author: 'Bảo Châu - Tổ 2', bg: 'linear-gradient(135deg,#312e81,#7c3aed)', icon: '🚀🪐', votes: 19, img: null },
    { title: 'Quê hương tươi đẹp', author: 'Gia Huy - Tổ 3', bg: 'linear-gradient(135deg,#f59e0b,#ef4444)', icon: '🏞️☀️', votes: 16, img: null },
    { title: 'Robot giúp việc nhà', author: 'Ngọc Linh - Tổ 4', bg: 'linear-gradient(135deg,#0284c7,#06b6d4)', icon: '🤖⚙️', votes: 22, img: null }
  ];

  function render() {
    container.innerHTML = `
      <div class="workspace-header">
        <div class="container workspace-header-inner">
          <div class="workspace-title">
            <div style="font-size:2.1rem;">🏛️</div>
            <div>
              <h1>Phòng Tranh 3D Triển Lãm Lớp Học</h1>
              <p>Trưng bày sản phẩm học sinh trong không gian xoay 3D tương tác &amp; bình chọn trực tiếp</p>
            </div>
          </div>
          <button class="btn btn-glass" id="pm-back">← Trang chủ</button>
        </div>
      </div>

      <div class="container two-col">
        <div class="panel">
          <div style="background:radial-gradient(circle at top,#312e81,#0f172a);border-radius:18px;padding:28px 18px;color:#fff;overflow:hidden;perspective:950px;min-height:390px;display:flex;flex-direction:column;justify-content:space-between;">
            <div style="text-align:center;font-size:0.9rem;opacity:0.85;">🏛️ Hành lang Triển lãm 3D — Nhấn vào tranh để phóng to &amp; thả tim</div>

            <div style="display:flex;justify-content:center;align-items:center;height:250px;transform-style:preserve-3d;transition:transform 0.6s ease;transform:rotateY(${angle}deg);position:relative;">
              ${works
                .map((w, i) => {
                  const deg = i * (360 / works.length);
                  return `
                  <div class="gallery-frame" data-i="${i}" style="position:absolute;width:210px;height:185px;border-radius:14px;padding:10px;background:#fef3c7;box-shadow:0 12px 28px rgba(0,0,0,0.45);transform:rotateY(${deg}deg) translateZ(200px);cursor:pointer;color:#1e293b;display:flex;flex-direction:column;justify-content:space-between;">
                    <div style="flex:1;border-radius:8px;overflow:hidden;background:${w.bg};display:grid;place-items:center;font-size:2.8rem;">
                      ${w.img ? `<img src="${w.img}" style="width:100%;height:100%;object-fit:cover;">` : w.icon}
                    </div>
                    <div style="padding-top:6px;text-align:center;">
                      <div style="font-weight:800;font-size:0.84rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(w.title)}</div>
                      <div style="font-size:0.74rem;color:#64748b;">${escapeHtml(w.author)} • ❤️ ${w.votes}</div>
                    </div>
                  </div>
                `;
                })
                .join('')}
            </div>

            <div style="display:flex;justify-content:center;gap:12px;">
              <button class="btn btn-glass" id="rot-left">⟲ Xoay trái</button>
              <button class="btn btn-glass" id="rot-right">Xoay phải ⟳</button>
            </div>
          </div>
        </div>

        <div class="panel">
          <h3 style="margin-top:0;">🖼️ Treo tranh mới lên phòng 3D</h3>
          <form id="add-art-form">
            <div class="form-group">
              <label>Tên tác phẩm</label>
              <input class="form-control" id="art-title" required placeholder="VD: Ngôi trường hạnh phúc">
            </div>
            <div class="form-group">
              <label>Tác giả / Nhóm học sinh</label>
              <input class="form-control" id="art-author" required placeholder="VD: Thảo Nhi - Lớp 5A">
            </div>
            <div class="form-group">
              <label>Chọn ảnh tranh (tùy chọn)</label>
              <input type="file" accept="image/*" class="form-control" id="art-file">
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">➕ Treo vào phòng tranh</button>
          </form>
        </div>
      </div>
    `;

    container.querySelector('#pm-back').addEventListener('click', () => navigate('/'));
    container.querySelector('#rot-left').addEventListener('click', () => {
      angle += 360 / works.length;
      render();
    });
    container.querySelector('#rot-right').addEventListener('click', () => {
      angle -= 360 / works.length;
      render();
    });

    container.querySelectorAll('.gallery-frame').forEach((frame) => {
      frame.addEventListener('click', () => {
        const idx = Number(frame.dataset.i);
        const w = works[idx];
        openModal(
          `🎨 ${w.title}`,
          `
            <div style="border-radius:14px;height:220px;background:${w.bg};display:grid;place-items:center;font-size:4.5rem;overflow:hidden;margin-bottom:14px;">
              ${w.img ? `<img src="${w.img}" style="width:100%;height:100%;object-fit:contain;">` : w.icon}
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div><strong>Tác giả:</strong> ${escapeHtml(w.author)}</div>
              <button class="btn btn-primary" id="vote-art-btn">❤️ Bình chọn (${w.votes})</button>
            </div>
          `,
          (root) => {
            root.querySelector('#vote-art-btn').addEventListener('click', () => {
              w.votes++;
              playCorrect();
              showToast(`Đã bình chọn cho "${w.title}"!`, 'success');
              document.getElementById('modal-close-btn')?.click();
              render();
            });
          }
        );
      });
    });

    container.querySelector('#add-art-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = container.querySelector('#art-title').value.trim();
      const author = container.querySelector('#art-author').value.trim();
      const file = container.querySelector('#art-file').files?.[0];
      const img = file ? URL.createObjectURL(file) : null;
      works.push({
        title,
        author,
        bg: 'linear-gradient(135deg,#667eea,#764ba2)',
        icon: '🎨✨',
        votes: 1,
        img
      });
      showToast('Đã treo tranh vào phòng 3D!', 'success');
      render();
    });
  }

  render();
}
