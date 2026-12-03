import { BRAND, TOOLS_CATALOG } from '../data.js';
import { escapeHtml, openModal, showToast } from '../utils.js';

/**
 * Renders the main Landing Page modeled after Giáo Viên Đổi Mới,
 * branded for Cô giáo: Hương.
 */
export function renderHomePage(container, navigate) {
  let activeCategory = 'all';
  let searchQuery = '';

  container.innerHTML = `
    <section class="hero">
      <div class="container hero-grid">
        <div>
          <div class="hero-badge">✨ Nền tảng Dạy học Tích cực • ${escapeHtml(BRAND.name)}</div>
          <h1>${escapeHtml(BRAND.name)}</h1>
          <div class="hero-subtitle">${escapeHtml(BRAND.tagline)}</div>
          <p class="hero-desc">${escapeHtml(BRAND.description)}</p>
          <div class="hero-ctas">
            <button class="btn btn-lg hero-cta-white" id="hero-explore-btn">🚀 Khám phá công cụ ngay</button>
            <button class="btn btn-lg btn-glass" id="hero-join-btn">🎮 Tham gia (Học sinh)</button>
            <button class="btn btn-lg btn-glass" id="hero-qr-btn">📱 Quét mã QR</button>
          </div>
          <div class="hero-stats">
            <div class="hero-stat"><strong>20+</strong><span>Trò chơi &amp; Tiện ích</span></div>
            <div class="hero-stat"><strong>AI</strong><span>Soạn SKKN &amp; Đề thi</span></div>
            <div class="hero-stat"><strong>0₫</strong><span>Dùng thử miễn phí</span></div>
            <div class="hero-stat"><strong>100%</strong><span>Chạy ngay trên web</span></div>
          </div>
        </div>

        <div class="hero-showcase">
          <div class="showcase-header">
            <span>🔥 Mở nhanh trong tiết dạy</span>
            <span class="badge badge-live">Chạy trực tiếp</span>
          </div>
          <div class="showcase-cards">
            <button class="mini-launch" data-route="/wheel-quiz">
              <div class="mini-launch-icon">🎡</div>
              <div class="mini-launch-title">Vòng Quay - Đua Vịt</div>
              <div class="mini-launch-tag">Gọi tên ngẫu nhiên →</div>
            </button>
            <button class="mini-launch" data-route="/tug-of-war-game">
              <div class="mini-launch-icon">🪢</div>
              <div class="mini-launch-title">Kéo Co Kiến Thức</div>
              <div class="mini-launch-tag">Thi đấu 2 đội →</div>
            </button>
            <button class="mini-launch" data-route="/flip-puzzle-game">
              <div class="mini-launch-icon">🧩</div>
              <div class="mini-launch-title">Lật Mảnh Ghép</div>
              <div class="mini-launch-tag">Đoán từ khóa bí mật →</div>
            </button>
            <button class="mini-launch" data-route="/ai-tools">
              <div class="mini-launch-icon">🤖</div>
              <div class="mini-launch-title">Trợ lý AI Giáo Viên</div>
              <div class="mini-launch-tag">SKKN &amp; Tạo đề thi →</div>
            </button>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="catalog-section">
      <div class="container">
        <div class="section-header">
          <h2>Các Công Cụ Dạy Học</h2>
          <p>Khám phá hệ sinh thái trò chơi tương tác, công cụ AI và tiện ích quản lý lớp học của ${escapeHtml(BRAND.name)}</p>
        </div>

        <div class="filter-bar">
          <div class="filter-tabs" id="category-tabs">
            <button class="filter-tab active" data-cat="all">Tất cả (${TOOLS_CATALOG.length})</button>
            <button class="filter-tab" data-cat="live">🔥 Chơi &amp; Chạy thật (${TOOLS_CATALOG.filter(t => t.live).length})</button>
            <button class="filter-tab" data-cat="games">🎮 Trò chơi</button>
            <button class="filter-tab" data-cat="ai">🤖 Công cụ AI</button>
            <button class="filter-tab" data-cat="utilities">⏱️ Tiện ích lớp học</button>
          </div>
          <div class="search-box">
            <input type="search" id="tool-search" placeholder="Tìm trò chơi, công cụ AI..." aria-label="Tìm công cụ">
          </div>
        </div>

        <div class="tools-grid" id="tools-grid"></div>

        <div class="highlight-strip">
          <div>
            <h3 style="margin:0 0 6px;font-size:1.3rem;">🧪 Chế độ thử nghiệm &amp; Lớp học không thiết bị</h3>
            <p style="margin:0;opacity:0.9;font-size:0.95rem;">
              Tổ chức hoạt động khởi động, củng cố bằng Vòng quay, Kéo co, Đồng hồ lớp học hoặc phát mã PIN cho học sinh tham gia ngay trên điện thoại.
            </p>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button class="btn btn-lg hero-cta-white" id="strip-materials-btn">📚 Kho học liệu mẫu</button>
            <button class="btn btn-lg btn-glass" id="strip-pricing-btn">💰 Xem bảng giá</button>
          </div>
        </div>
      </div>
    </section>
  `;

  const grid = container.querySelector('#tools-grid');

  function renderCards() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = TOOLS_CATALOG.filter((item) => {
      const matchCat =
        activeCategory === 'all' ||
        (activeCategory === 'live' && item.live) ||
        item.category === activeCategory;
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="panel" style="grid-column:1/-1;text-align:center;padding:36px;">
          <div style="font-size:2rem;margin-bottom:8px;">🔍</div>
          <strong>Không tìm thấy công cụ phù hợp với "${escapeHtml(searchQuery)}"</strong>
          <p style="color:var(--color-text-muted);margin:6px 0 0;">Thử từ khóa khác như "kéo co", "vòng quay", "AI", "đồng hồ"...</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (tool) => `
        <article class="tool-card" data-id="${tool.id}">
          <div>
            <div class="tool-card-top">
              <div class="tool-icon" style="background:${tool.iconBg};">${tool.icon}</div>
              <span class="badge ${tool.badgeClass}">${escapeHtml(tool.badge)}</span>
            </div>
            <h3>${escapeHtml(tool.title)}</h3>
            <p>${escapeHtml(tool.description)}</p>
          </div>
          <div class="tool-card-footer">
            <span>${tool.live ? 'Mở công cụ' : 'Xem hướng dẫn & mẫu'}</span>
            <span>→</span>
          </div>
        </article>
      `
      )
      .join('');

    grid.querySelectorAll('.tool-card').forEach((card) => {
      card.addEventListener('click', () => {
        const tool = TOOLS_CATALOG.find((t) => t.id === card.dataset.id);
        if (!tool) return;
        if (tool.live && tool.route) {
          navigate(tool.route);
        } else {
          showToolPreviewModal(tool, navigate);
        }
      });
    });
  }

  renderCards();

  container.querySelectorAll('#category-tabs .filter-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      container.querySelectorAll('#category-tabs .filter-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      activeCategory = tab.dataset.cat;
      renderCards();
    });
  });

  container.querySelector('#tool-search').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderCards();
  });

  container.querySelectorAll('.mini-launch').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.route));
  });

  container.querySelector('#hero-explore-btn').addEventListener('click', () => {
    container.querySelector('#catalog-section').scrollIntoView({ behavior: 'smooth' });
  });
  container.querySelector('#hero-join-btn').addEventListener('click', () => navigate('/thamgia'));
  container.querySelector('#strip-materials-btn').addEventListener('click', () => navigate('/teaching-materials'));
  container.querySelector('#strip-pricing-btn').addEventListener('click', () => navigate('/bang-gia'));

  container.querySelector('#hero-qr-btn').addEventListener('click', () => {
    const joinUrl = `${window.location.origin}${window.location.pathname}#/thamgia`;
    openModal(
      '📱 Mã QR Tham Gia Lớp Học',
      `
        <div style="text-align:center;">
          <p style="color:var(--color-text-secondary);margin-top:0;">
            Học sinh có thể truy cập trực tiếp đường dẫn bên dưới hoặc nhập mã PIN <strong>682026</strong> tại mục <em>Tham gia</em>.
          </p>
          <div style="display:inline-flex;padding:18px;background:#f8fafc;border:2px dashed var(--color-primary);border-radius:16px;margin:10px 0 14px;">
            <div style="font-size:2.4rem;letter-spacing:6px;font-weight:800;color:var(--color-primary-dark);">682026</div>
          </div>
          <div style="background:#f1f5f9;padding:10px 12px;border-radius:10px;font-size:0.84rem;word-break:break-all;margin-bottom:14px;">
            ${escapeHtml(joinUrl)}
          </div>
          <div style="display:flex;gap:10px;justify-content:center;">
            <button class="btn btn-primary" id="copy-join-link">📋 Sao chép link</button>
            <button class="btn btn-outline" id="go-join-now">🎮 Vào trang Tham gia</button>
          </div>
        </div>
      `,
      (root) => {
        root.querySelector('#copy-join-link').addEventListener('click', () => {
          navigator.clipboard?.writeText(joinUrl);
          showToast('Đã sao chép đường dẫn tham gia lớp học!', 'success');
        });
        root.querySelector('#go-join-now').addEventListener('click', () => {
          document.getElementById('modal-close-btn')?.click();
          navigate('/thamgia');
        });
      }
    );
  });
}

function showToolPreviewModal(tool, navigate) {
  const steps = (tool.guideSteps || [])
    .map((s, i) => `<li style="margin-bottom:8px;"><strong>Bước ${i + 1}:</strong> ${escapeHtml(s)}</li>`)
    .join('');
  openModal(
    `${tool.icon} ${tool.title}`,
    `
      <p style="color:var(--color-text-secondary);margin-top:0;">${escapeHtml(tool.description)}</p>
      <div style="background:#f8fafc;border:1px solid var(--color-border);border-radius:12px;padding:14px 16px;margin:14px 0;">
        <div style="font-weight:700;margin-bottom:8px;">📌 Quy trình tổ chức trên lớp:</div>
        <ol style="margin:0;padding-left:20px;color:var(--color-text-secondary);">${steps}</ol>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end;">
        <button class="btn btn-outline" id="modal-try-tug">🪢 Mở Kéo Co Kiến Thức</button>
        <button class="btn btn-primary" id="modal-try-puzzle">🧩 Mở Lật Mảnh Ghép</button>
      </div>
    `,
    (root) => {
      root.querySelector('#modal-try-tug').addEventListener('click', () => {
        document.getElementById('modal-close-btn')?.click();
        navigate('/tug-of-war-game');
      });
      root.querySelector('#modal-try-puzzle').addEventListener('click', () => {
        document.getElementById('modal-close-btn')?.click();
        navigate('/flip-puzzle-game');
      });
    }
  );
}
