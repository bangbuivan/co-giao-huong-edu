import { BRAND, TOOLS_CATALOG } from './data.js?v=4';
import { renderHomePage } from './pages/home.js?v=4';
import { renderStudentJoinPage } from './pages/studentJoin.js?v=4';
import { renderMaterialsPage } from './pages/materials.js?v=4';
import { renderLeaderboardPage } from './pages/leaderboardPage.js?v=4';
import { renderWheelQuizPage } from './tools/wheelQuiz.js?v=4';
import { renderTugOfWarPage } from './tools/tugOfWar.js?v=4';
import { renderFlipPuzzlePage } from './tools/flipPuzzle.js?v=4';
import { renderFlashcardPage } from './tools/flashcard.js?v=4';
import { renderClassTimerPage } from './tools/classTimer.js?v=4';
import { renderNoiseTrackerPage } from './tools/noiseTracker.js?v=4';
import { renderAiToolsPage } from './tools/aiTools.js?v=4';
import { renderInteractiveVideoPage } from './tools/interactiveVideo.js?v=4';
import { renderInteractiveImagePage } from './tools/interactiveImage.js?v=4';
import { renderPanoramaMuseumPage } from './tools/panoramaMuseum.js?v=4';
import { renderCrosswordPage } from './tools/crossword.js?v=4';
import { renderHandSlashPage } from './tools/handSlash.js?v=4';
import { renderPaperModePage } from './tools/paperMode.js?v=4';
import { renderMindMapPage } from './tools/mindMap.js?v=4';
import { renderZombieDefensePage } from './tools/zombieDefense.js?v=4';
import { escapeHtml, isMuted, loadStorage, openModal, saveStorage, setMuted, showToast } from './utils.js?v=4';

let currentCleanup = null;
let teacherSession = loadStorage('cgh_teacher_user', { name: 'Cô giáo Hương', loggedIn: false });

const ROUTES = {
  '/': renderHomePage,
  '/thamgia': renderStudentJoinPage,
  '/teaching-materials': renderMaterialsPage,
  '/bang-xep-hang': renderLeaderboardPage,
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
  closeMobileSidebar();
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

function closeMobileSidebar() {
  document.getElementById('sidebar')?.classList.remove('open');
  document.getElementById('sidebar-overlay')?.classList.remove('open');
}

function renderSidebar(activePath) {
  const sidebar = document.getElementById('sidebar');
  if (!sidebar) return;

  const gameQuickLinks = TOOLS_CATALOG.filter((t) => t.category === 'games').slice(0, 7);
  const utilityQuickLinks = TOOLS_CATALOG.filter((t) => t.category !== 'games');

  sidebar.innerHTML = `
    <div>
      <a href="#/" class="brand">
        <div class="brand-logo">⚡</div>
        <div class="brand-text">
          <strong>${escapeHtml(BRAND.name)}</strong>
          <span class="brand-sub">Classroom Studio</span>
        </div>
      </a>

      <div class="sb-group-title">Điều hướng chính</div>
      <nav class="sb-nav">
        <a href="#/" class="sb-link ${activePath === '/' ? 'active' : ''}">🏠 Đài điều khiển</a>
        <a href="#/bang-xep-hang" class="sb-link ${activePath === '/bang-xep-hang' ? 'active' : ''}">🏆 Bảng xếp hạng</a>
        <a href="#/thamgia" class="sb-link ${activePath === '/thamgia' ? 'active' : ''}">🎮 Học sinh nhập PIN</a>
        <a href="#/teaching-materials" class="sb-link ${activePath === '/teaching-materials' ? 'active' : ''}">📚 Kho học liệu</a>
      </nav>

      <div class="sb-group-title">Trò chơi trên lớp</div>
      <nav class="sb-nav">
        ${gameQuickLinks
          .map(
            (t) =>
              `<a href="#${t.route}" class="sb-link ${activePath === t.route ? 'active' : ''}">${t.icon} ${escapeHtml(t.title)}</a>`
          )
          .join('')}
      </nav>

      <div class="sb-group-title">AI &amp; Tiện ích</div>
      <nav class="sb-nav">
        ${utilityQuickLinks
          .slice(0, 5)
          .map(
            (t) =>
              `<a href="#${t.route}" class="sb-link ${activePath === t.route ? 'active' : ''}">${t.icon} ${escapeHtml(t.title)}</a>`
          )
          .join('')}
      </nav>
    </div>

    <div class="sb-footer-card">
      <div style="min-width:0;">
        <div style="font-size:0.84rem;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
          👩‍🏫 ${escapeHtml(teacherSession.name)}
        </div>
        <div style="font-size:0.72rem;color:#94a3b8;">Sẵn sàng giảng dạy</div>
      </div>
      <button class="btn btn-dark-ghost btn-sm" id="sb-mute-btn" title="Âm thanh">${isMuted ? '🔇' : '🔊'}</button>
    </div>
  `;

  sidebar.querySelectorAll('.sb-link, .brand').forEach((el) => {
    el.addEventListener('click', () => closeMobileSidebar());
  });

  sidebar.querySelector('#sb-mute-btn').addEventListener('click', () => {
    setMuted(!isMuted);
    renderChrome(getRouteFromHash());
    showToast(isMuted ? 'Đã tắt âm thanh hiệu ứng' : 'Đã bật âm thanh hiệu ứng');
  });
}

function renderTopbar(activePath) {
  const navbar = document.getElementById('navbar');
  const activeTool = TOOLS_CATALOG.find((t) => t.route === activePath);
  const titleText = activeTool
    ? `${activeTool.icon} ${activeTool.title}`
    : activePath === '/bang-xep-hang'
      ? '🏆 Bảng Điểm & Xếp Hạng Lớp Học'
      : '⚡ Bảng Điều Khiển Lớp Học';

  navbar.innerHTML = `
    <div class="topbar-left">
      <button class="mobile-menu-btn" id="mobile-menu-btn" aria-label="Mở menu">☰</button>
      <div class="topbar-status">
        <span class="live-dot"></span>
        <span>${escapeHtml(titleText)}</span>
      </div>
    </div>

    <div class="nav-actions">
      <button class="pin-chip hide-sm" id="top-pin-btn">PIN: 682026</button>
      <button class="btn btn-accent btn-sm hide-sm" id="nav-join-btn">🎮 Tham gia</button>
      <button class="btn btn-primary btn-sm" id="nav-login-btn">
        ${teacherSession.loggedIn ? `👩‍🏫 ${escapeHtml(teacherSession.name)}` : 'Đăng nhập'}
      </button>
    </div>
  `;

  navbar.querySelector('#mobile-menu-btn').addEventListener('click', () => {
    document.getElementById('sidebar')?.classList.toggle('open');
    document.getElementById('sidebar-overlay')?.classList.toggle('open');
  });

  navbar.querySelector('#nav-join-btn').addEventListener('click', () => navigate('/thamgia'));
  navbar.querySelector('#top-pin-btn').addEventListener('click', () => {
    navigator.clipboard?.writeText('682026');
    showToast('Đã sao chép mã PIN phòng học: 682026', 'success');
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
          renderChrome(getRouteFromHash());
          showToast(`Xin chào ${name}!`, 'success');
        });
        root.querySelector('#logout-btn')?.addEventListener('click', () => {
          teacherSession = { name: 'Cô giáo Hương', loggedIn: false };
          saveStorage('cgh_teacher_user', teacherSession);
          document.getElementById('modal-close-btn')?.click();
          renderChrome(getRouteFromHash());
          showToast('Đã đăng xuất');
        });
      }
    );
  });
}

function renderChrome(activePath) {
  renderSidebar(activePath);
  renderTopbar(activePath);
}

function renderFooter() {
  const footer = document.getElementById('footer');
  footer.innerHTML = `
    <span>⚡ ${escapeHtml(BRAND.name)} — Classroom Studio • 18 công cụ dạy học tương tác &amp; AI</span>
    <span>Chạy trực tiếp trên trình duyệt • Bảng điểm lưu tự động</span>
  `;
}

function renderRoute() {
  if (typeof currentCleanup === 'function') {
    currentCleanup();
    currentCleanup = null;
  }
  const path = getRouteFromHash();
  renderChrome(path);
  const main = document.getElementById('main-content');
  const handler = ROUTES[path] || renderHomePage;
  const maybeCleanup = handler(main, navigate);
  if (typeof maybeCleanup === 'function') {
    currentCleanup = maybeCleanup;
  }
}

window.addEventListener('hashchange', renderRoute);
window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('sidebar-overlay')?.addEventListener('click', closeMobileSidebar);
  renderFooter();
  renderRoute();
});
