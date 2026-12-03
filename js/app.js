import { BRAND } from './data.js';
import { renderHomePage } from './pages/home.js';
import { renderPricingPage } from './pages/pricing.js';
import { renderStudentJoinPage } from './pages/studentJoin.js';
import { renderMaterialsPage } from './pages/materials.js';
import { renderWheelQuizPage } from './tools/wheelQuiz.js';
import { renderTugOfWarPage } from './tools/tugOfWar.js';
import { renderFlipPuzzlePage } from './tools/flipPuzzle.js';
import { renderFlashcardPage } from './tools/flashcard.js';
import { renderClassTimerPage } from './tools/classTimer.js';
import { renderNoiseTrackerPage } from './tools/noiseTracker.js';
import { renderAiToolsPage } from './tools/aiTools.js';
import { renderInteractiveVideoPage } from './tools/interactiveVideo.js';
import { renderInteractiveImagePage } from './tools/interactiveImage.js';
import { renderPanoramaMuseumPage } from './tools/panoramaMuseum.js';
import { renderCrosswordPage } from './tools/crossword.js';
import { renderHandSlashPage } from './tools/handSlash.js';
import { renderPaperModePage } from './tools/paperMode.js';
import { renderMindMapPage } from './tools/mindMap.js';
import { renderZombieDefensePage } from './tools/zombieDefense.js';
import { escapeHtml, isMuted, loadStorage, openModal, saveStorage, setMuted, showToast } from './utils.js';

let currentCleanup = null;
let teacherSession = loadStorage('cgh_teacher_user', { name: 'Cô giáo Hương', loggedIn: false });

const ROUTES = {
  '/': renderHomePage,
  '/bang-gia': renderPricingPage,
  '/thamgia': renderStudentJoinPage,
  '/teaching-materials': renderMaterialsPage,
  '/wheel-quiz': renderWheelQuizPage,
  '/tug-of-war-game': renderTugOfWarPage,
  '/flip-puzzle-game': renderFlipPuzzlePage,
  '/flashcard': renderFlashcardPage,
  '/class-timer': renderClassTimerPage,
  '/noise-tracker': renderNoiseTrackerPage,
  '/ai-tools': renderAiToolsPage,
  '/interactive-video': renderInteractiveVideoPage,
  '/interactive-image': renderInteractiveImagePage,
  '/panorama-museum': renderPanoramaMuseumPage,
  '/crossword-puzzle': renderCrosswordPage,
  '/hand-slash-quiz': renderHandSlashPage,
  '/paper-mode': renderPaperModePage,
  '/mind-map': renderMindMapPage,
  '/zombie-defense': renderZombieDefensePage
};

export function navigate(path) {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (window.location.hash !== `#${clean}`) {
    window.location.hash = `#${clean}`;
  } else {
    renderRoute();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function getRouteFromHash() {
  const raw = window.location.hash.replace(/^#/, '');
  return raw && ROUTES[raw] ? raw : '/';
}

function renderNavbar(activePath) {
  const navbar = document.getElementById('navbar');
  navbar.innerHTML = `
    <div class="container navbar-inner">
      <a href="#/" class="brand" id="nav-brand">
        <div class="brand-logo">🎓</div>
        <div class="brand-text">
          <span>${escapeHtml(BRAND.name)}</span>
          <span class="brand-sub">${escapeHtml(BRAND.shortTag)}</span>
        </div>
      </a>

      <nav class="nav-links" id="nav-links">
        <a href="#/" class="nav-link ${activePath === '/' ? 'active' : ''}">Trang chủ</a>
        <a href="#/wheel-quiz" class="nav-link ${activePath === '/wheel-quiz' ? 'active' : ''}">Vòng quay</a>
        <a href="#/tug-of-war-game" class="nav-link ${activePath === '/tug-of-war-game' ? 'active' : ''}">Kéo co</a>
        <a href="#/ai-tools" class="nav-link ${activePath === '/ai-tools' ? 'active' : ''}">Công cụ AI</a>
        <a href="#/teaching-materials" class="nav-link ${activePath === '/teaching-materials' ? 'active' : ''}">Học liệu</a>
        <a href="#/bang-gia" class="nav-link ${activePath === '/bang-gia' ? 'active' : ''}">Bảng giá</a>
      </nav>

      <div class="nav-actions">
        <button class="btn btn-outline btn-sm" id="mute-toggle-btn" title="Bật/Tắt âm thanh hiệu ứng">
          ${isMuted ? '🔇' : '🔊'}
        </button>
        <button class="btn btn-accent btn-sm hide-sm" id="nav-join-btn">🎮 Tham gia</button>
        <button class="btn btn-primary btn-sm" id="nav-login-btn">
          ${teacherSession.loggedIn ? `👩‍🏫 ${escapeHtml(teacherSession.name)}` : 'Đăng nhập'}
        </button>
        <button class="mobile-menu-btn" id="mobile-menu-btn" aria-label="Menu">☰</button>
      </div>
    </div>
  `;

  navbar.querySelector('#nav-join-btn').addEventListener('click', () => navigate('/thamgia'));
  navbar.querySelector('#mute-toggle-btn').addEventListener('click', () => {
    setMuted(!isMuted);
    renderNavbar(getRouteFromHash());
    showToast(isMuted ? 'Đã tắt âm thanh hiệu ứng' : 'Đã bật âm thanh hiệu ứng');
  });

  navbar.querySelector('#mobile-menu-btn').addEventListener('click', () => {
    navbar.querySelector('#nav-links').classList.toggle('open');
  });

  navbar.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      navbar.querySelector('#nav-links').classList.remove('open');
    });
  });

  navbar.querySelector('#nav-login-btn').addEventListener('click', () => {
    openModal(
      teacherSession.loggedIn ? '👩‍🏫 Thông tin giáo viên' : '🔐 Đăng nhập nhanh — Không cần đăng ký',
      `
        <form id="teacher-login-form">
          <div class="form-group">
            <label>Tên giáo viên hiển thị</label>
            <input class="form-control" id="login-teacher-name" value="${escapeHtml(teacherSession.name)}" required>
          </div>
          <div style="display:flex;gap:10px;">
            <button type="submit" class="btn btn-primary" style="flex:1;">✅ Vào làm việc ngay</button>
            ${teacherSession.loggedIn ? '<button type="button" class="btn btn-outline" id="logout-btn">Đăng xuất</button>' : ''}
          </div>
        </form>
      `,
      (root) => {
        root.querySelector('#teacher-login-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const name = root.querySelector('#login-teacher-name').value.trim() || 'Cô giáo Hương';
          teacherSession = { name, loggedIn: true };
          saveStorage('cgh_teacher_user', teacherSession);
          document.getElementById('modal-close-btn')?.click();
          renderNavbar(getRouteFromHash());
          showToast(`Xin chào ${name}!`, 'success');
        });
        root.querySelector('#logout-btn')?.addEventListener('click', () => {
          teacherSession = { name: 'Cô giáo Hương', loggedIn: false };
          saveStorage('cgh_teacher_user', teacherSession);
          document.getElementById('modal-close-btn')?.click();
          renderNavbar(getRouteFromHash());
          showToast('Đã đăng xuất');
        });
      }
    );
  });
}

function renderFooter() {
  const footer = document.getElementById('footer');
  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <h4>🎓 ${escapeHtml(BRAND.name)}</h4>
          <p style="font-size:0.88rem;line-height:1.6;margin:0 0 10px;">
            Nền tảng dạy học tích cực: trò chơi lớp học, trợ lý AI soạn giáo án &amp; SKKN và tiện ích quản lý lớp học thông minh.
          </p>
          <div style="font-size:0.84rem;color:#94a3b8;">
            Chủ sở hữu: ${escapeHtml(BRAND.owner)} • Email: ${escapeHtml(BRAND.email)}
          </div>
        </div>

        <div>
          <h4>Trò chơi nổi bật</h4>
          <ul>
            <li><a href="#/wheel-quiz">Vòng Quay - Đua Vịt</a></li>
            <li><a href="#/tug-of-war-game">Kéo Co Kiến Thức</a></li>
            <li><a href="#/flip-puzzle-game">Lật Mảnh Ghép</a></li>
            <li><a href="#/flashcard">Thẻ Lật Flashcard</a></li>
          </ul>
        </div>

        <div>
          <h4>Công cụ &amp; Tiện ích</h4>
          <ul>
            <li><a href="#/ai-tools">Trợ lý AI Giáo Viên</a></li>
            <li><a href="#/class-timer">Đồng Hồ Đếm Ngược</a></li>
            <li><a href="#/noise-tracker">Rồng Ngủ - Tiếng Ồn</a></li>
            <li><a href="#/thamgia">Học Sinh Tham Gia</a></li>
          </ul>
        </div>

        <div>
          <h4>Thông tin</h4>
          <ul>
            <li><a href="#/bang-gia">💰 Bảng giá &amp; Gói dịch vụ</a></li>
            <li><a href="#/teaching-materials">📚 Kho học liệu mẫu</a></li>
            <li><a href="#/" id="footer-privacy">Chính sách bảo mật</a></li>
            <li><a href="#/" id="footer-terms">Điều khoản sử dụng</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} ${escapeHtml(BRAND.name)} — Nền tảng Giáo viên Đổi mới.</span>
        <span>Thiết kế tối ưu cho lớp học tương tác tại Việt Nam 🇻🇳</span>
      </div>
    </div>
  `;

  footer.querySelector('#footer-privacy').addEventListener('click', (e) => {
    e.preventDefault();
    openModal(
      '🔒 Chính sách bảo mật',
      `<p style="margin-top:0;color:var(--color-text-secondary);">Mọi danh sách học sinh, câu hỏi và khóa API cá nhân trên nền tảng <strong>${escapeHtml(BRAND.name)}</strong> đều được lưu cục bộ trên trình duyệt của thầy cô, không chia sẻ dữ liệu học sinh cho bên thứ ba.</p>`
    );
  });

  footer.querySelector('#footer-terms').addEventListener('click', (e) => {
    e.preventDefault();
    openModal(
      '📜 Điều khoản sử dụng',
      `<p style="margin-top:0;color:var(--color-text-secondary);">Nền tảng phục vụ mục đích giảng dạy, tổ chức trò chơi học tập và hỗ trợ chuyên môn giáo viên. Học sinh tham gia qua mã PIN không cần tạo tài khoản cá nhân.</p>`
    );
  });
}

function renderRoute() {
  if (typeof currentCleanup === 'function') {
    currentCleanup();
    currentCleanup = null;
  }
  const path = getRouteFromHash();
  renderNavbar(path);
  const main = document.getElementById('main-content');
  const handler = ROUTES[path] || renderHomePage;
  const maybeCleanup = handler(main, navigate);
  if (typeof maybeCleanup === 'function') {
    currentCleanup = maybeCleanup;
  }
}

window.addEventListener('hashchange', renderRoute);
window.addEventListener('DOMContentLoaded', () => {
  renderFooter();
  renderRoute();
});
