import './styles/main.css';
import { SITE_CONFIG } from './config/siteConfig.js';
import { LEARNING_PATHS, ALL_ROOMS } from './data/pathsDataPart2.js';
import { LABS_DATA } from './data/labsData.js';
import { COMMANDS_DATA, COMMAND_CATEGORIES, COMMAND_BUILDER_PRESETS } from './data/commandsData.js';
import { QUIZ_DOMAINS } from './data/quizData.js';
import {
  getState,
  subscribe,
  completeRoom,
  completeLab,
  saveQuizScore,
  toggleBookmarkCommand,
  updateProfile,
  getRankInfo,
  getBadges,
  exportStateJson,
  importStateJson,
} from './utils/store.js';
import { escapeHtml, formatInlineSafe, renderSafeMarkdown, downloadTextFile } from './utils/security.js';
import { icon } from './utils/icons.js';
import { mountCyberCoreScene } from './three/cyberCoreScene.js';
import { mountLabTopologyScene } from './three/labTopologyScene.js';
import { TerminalSession } from './engine/terminalEngine.js';
import { renderToolkitView } from './components/toolkitView.js';
import { renderAiStudioView } from './components/aiStudioView.js';
import { renderLegalDeployView } from './components/legalDeployView.js';
import { mountFloatingAgent } from './components/floatingAgent.js';

// App navigation & ephemeral view state
let currentRoute = 'home';
let selectedPathFilter = 'all';
let roomSearchQuery = '';
let activeRoomId = null;

let activeLabId = LABS_DATA[0].id;
let terminalSession = null;
let termHistoryIdx = -1;
let labOutputBuffer = [];
let labRevealedHints = {};

let selectedCmdCategory = 'All';
let cmdSearchQuery = '';
let activeBuilderTool = 'nmap';
let builderState = structuredClone(COMMAND_BUILDER_PRESETS);

let activeQuizDomainId = QUIZ_DOMAINS[0].id;
let quizAnswers = {};
let quizSubmitted = false;

let active3DCore = null;
let active3DLabTopo = null;
let floatingAgent = null;

const appRoot = document.querySelector('#app');

// Render shell layout once
appRoot.innerHTML = `
  <header class="top-nav">
    <div class="top-nav-inner">
      <button class="brand-btn" data-nav="home" aria-label="Go to VajraSec Academy Home">
        <span class="brand-mark">${icon('shield', 18)}</span>
        <span class="brand-text">
          <span class="brand-name">${escapeHtml(SITE_CONFIG.shortName)}</span>
          <span class="brand-sub">3D Cyber Academy</span>
        </span>
      </button>

      <nav class="nav-links" aria-label="Primary navigation">
        <button class="nav-link" data-nav="home">${icon('compass', 15)} Hub</button>
        <button class="nav-link" data-nav="academy">${icon('bookOpen', 15)} Academy</button>
        <button class="nav-link" data-nav="labs">${icon('terminal', 15)} Labs</button>
        <button class="nav-link" data-nav="commands">${icon('fileCode', 15)} Commands</button>
        <button class="nav-link" data-nav="toolkit">${icon('wrench', 15)} Toolkit</button>
        <button class="nav-link" data-nav="quizzes">${icon('target', 15)} Quizzes</button>
        <button class="nav-link" data-nav="ai">${icon('bot', 15)} AI Agent</button>
        <button class="nav-link" data-nav="legal">${icon('scale', 15)} Deploy</button>
      </nav>

      <div class="nav-right">
        <button class="xp-pill" id="nav-profile-btn" data-nav="profile" title="View XP, Badges & Certificate">
          <span class="xp-val" id="nav-xp-val">0 XP</span>
          <span style="color:var(--border-strong);">|</span>
          <span class="streak-val" id="nav-streak-val">${icon('flame', 13)} <span class="streak-label">1d</span></span>
        </button>
        <button class="mobile-menu-btn" id="mobile-menu-toggle" aria-label="Toggle Menu">${icon('menu', 18)}</button>
      </div>
    </div>
  </header>

  <div class="mobile-nav-sheet" id="mobile-nav-sheet">
    <button class="nav-link" data-nav="home">${icon('compass', 15)} 3D Hub</button>
    <button class="nav-link" data-nav="academy">${icon('bookOpen', 15)} Academy (Deep Theory)</button>
    <button class="nav-link" data-nav="labs">${icon('terminal', 15)} Interactive Labs</button>
    <button class="nav-link" data-nav="commands">${icon('fileCode', 15)} Command Encyclopedia</button>
    <button class="nav-link" data-nav="toolkit">${icon('wrench', 15)} Security Toolkit</button>
    <button class="nav-link" data-nav="quizzes">${icon('target', 15)} Quizzes</button>
    <button class="nav-link" data-nav="ai">${icon('bot', 15)} Custom AI Agent Studio</button>
    <button class="nav-link" data-nav="profile">${icon('award', 15)} Progress & Certificate</button>
    <button class="nav-link" data-nav="legal">${icon('scale', 15)} Legal, Security & Free Deploy</button>
  </div>

  <main id="main-view" class="main-content"></main>

  <footer class="site-footer">
    <div class="footer-inner">
      <div>
        <strong style="color:var(--text-primary);">${escapeHtml(SITE_CONFIG.brandName)}</strong> •
        © ${SITE_CONFIG.copyrightYear} <span id="footer-owner">${escapeHtml(getState().profile.ownerDisplayName)}</span> •
        100% Free & Educational
      </div>
      <div class="footer-links">
        <button data-nav="legal">Legal & IT Act 2000</button>
        <button data-nav="legal">Privacy (Zero Tracking)</button>
        <button data-nav="legal">₹0 Free Deploy Guide</button>
        <button data-nav="profile">Export Progress</button>
      </div>
    </div>
  </footer>

  <div id="toast-container" class="toast-container" aria-live="polite"></div>
`;

const mainView = document.querySelector('#main-view');

function toast(message, isError = false) {
  const wrap = document.querySelector('#toast-container');
  const el = document.createElement('div');
  el.className = `toast ${isError ? 'error' : ''}`;
  el.innerHTML = `${icon(isError ? 'alertTriangle' : 'checkCircle', 15)} ${escapeHtml(message)}`;
  wrap.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 250ms ease';
    setTimeout(() => el.remove(), 260);
  }, 2600);
}

function updateTopBar() {
  const st = getState();
  document.querySelector('#nav-xp-val').textContent = `${st.profile.xp.toLocaleString()} XP`;
  document.querySelector('#nav-streak-val').innerHTML = `${icon('flame', 13)} <span class="streak-label">${st.profile.streakDays}d</span>`;
  document.querySelector('#footer-owner').textContent = st.profile.ownerDisplayName || SITE_CONFIG.ownerName;
  document.querySelectorAll('.nav-link').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === currentRoute);
  });
}

subscribe(() => {
  updateTopBar();
  floatingAgent?.sync();
});

function cleanup3D() {
  if (active3DCore) {
    active3DCore.dispose();
    active3DCore = null;
  }
  if (active3DLabTopo) {
    active3DLabTopo.dispose();
    active3DLabTopo = null;
  }
}

function getActiveContext() {
  if (currentRoute === 'labs') return { labId: activeLabId };
  if (currentRoute === 'academy' && activeRoomId) return { roomId: activeRoomId };
  return null;
}

function navigate(route, opts = {}) {
  cleanup3D();
  currentRoute = route;
  if (opts.pathId) selectedPathFilter = opts.pathId;
  if (opts.roomId !== undefined) activeRoomId = opts.roomId;
  if (opts.labId) {
    activeLabId = opts.labId;
    terminalSession = null;
  }
  document.querySelector('#mobile-nav-sheet').classList.remove('open');
  const fabEl = document.querySelector('#fab-vajra-ai');
  if (fabEl) fabEl.classList.toggle('hidden', route === 'ai');
  updateTopBar();
  window.scrollTo({ top: 0, behavior: 'instant' });

  if (route === 'home') renderHomeView();
  else if (route === 'academy') renderAcademyView();
  else if (route === 'labs') renderLabsView();
  else if (route === 'commands') renderCommandsView();
  else if (route === 'toolkit') renderToolkitView(mainView, { toast });
  else if (route === 'quizzes') renderQuizzesView();
  else if (route === 'ai') renderAiStudioView(mainView, { toast, getActiveContext });
  else if (route === 'profile') renderProfileView();
  else if (route === 'legal') renderLegalDeployView(mainView, { toast });
}

// Bind global nav delegation
document.addEventListener('click', (e) => {
  const navBtn = e.target.closest('[data-nav]');
  if (navBtn) {
    const dest = navBtn.dataset.nav;
    const roomId = navBtn.dataset.room || undefined;
    const pathId = navBtn.dataset.path || undefined;
    const labId = navBtn.dataset.lab || undefined;
    navigate(dest, { roomId, pathId, labId });
  }
});

document.querySelector('#mobile-menu-toggle').addEventListener('click', () => {
  document.querySelector('#mobile-nav-sheet').classList.toggle('open');
});

// Mount global floating Vajra AI drawer
floatingAgent = mountFloatingAgent(document.body, {
  getActiveContext,
  onOpenStudio: () => navigate('ai'),
});

// ============================================================================
// 1. HOME VIEW — Interactive 3D Global Cyber Citadel
// ============================================================================
function renderHomeView() {
  const st = getState();
  const totalRooms = ALL_ROOMS.length;
  const totalLabs = LABS_DATA.length;
  const totalCmds = COMMANDS_DATA.length;
  const initialPath = LEARNING_PATHS[0];

  mainView.innerHTML = `
    <section class="hero-shell">
      <div class="hero-copy">
        <span class="section-eyebrow">100% Free • Ethical • Owned by You</span>
        <h1>Master Cybersecurity Inside a Live 3D Range.</h1>
        <p class="hero-subtitle">
          No paid subscriptions. No locked rooms. Deep theory across Red Team, Blue Team, Web OWASP, Active Directory, Cloud &amp; DFIR — paired with interactive simulated terminal labs, 50+ commands, real browser security tools, and your own customizable AI mentor.
        </p>
        <div class="hero-actions">
          <button class="btn btn-primary" data-nav="academy">${icon('play', 16)} Start Learning Free</button>
          <button class="btn btn-secondary" data-nav="labs">${icon('terminal', 16)} Launch 3D Lab Range</button>
          <button class="btn btn-ghost" data-nav="ai">${icon('bot', 16)} Open ${escapeHtml(st.agentConfig.name)}</button>
        </div>
        <div class="hero-metrics">
          <div class="metric-item"><strong>8</strong><span>Mastery Paths</span></div>
          <div class="metric-item"><strong>${totalRooms}</strong><span>Deep Theory Rooms</span></div>
          <div class="metric-item"><strong>${totalLabs}</strong><span>Simulated Labs</span></div>
          <div class="metric-item"><strong>${totalCmds}+</strong><span>Commands + Tools</span></div>
        </div>
      </div>

      <div class="stage-3d-card">
        <canvas id="cyber-core-canvas" class="stage-3d-canvas" aria-label="Interactive 3D cybersecurity learning topology"></canvas>
        <div class="stage-3d-hud-top">
          <span class="hud-label">${icon('globe', 13)} Drag to Rotate • Scroll to Zoom</span>
          <span class="hud-label">${icon('activity', 13)} Click Any 3D Node</span>
        </div>
        <div class="stage-3d-inspector" id="node-inspector">
          <div class="inspector-meta">
            <h3 id="insp-title">
              <span class="node-color-dot" id="insp-dot" style="background:${initialPath.color}"></span>
              ${escapeHtml(initialPath.title)}
            </h3>
            <p id="insp-desc">${escapeHtml(initialPath.desc)}</p>
          </div>
          <button class="btn btn-primary btn-sm" id="insp-go-btn" data-nav="academy" data-path="${initialPath.id}">
            Explore ${icon('arrowRight', 14)}
          </button>
        </div>
      </div>
    </section>

    <section class="home-section">
      <div class="home-section-head">
        <div>
          <h2>8 Complete Learning Paths — All Unlocked Forever</h2>
          <p>Click any domain to dive straight into structured theory, tables, defense playbooks, and labs.</p>
        </div>
        <button class="btn btn-ghost btn-sm" data-nav="academy" data-path="all">View All Rooms ${icon('chevronRight', 15)}</button>
      </div>
      <div class="domain-grid">
        ${LEARNING_PATHS.map((p, idx) => {
          const pathRooms = ALL_ROOMS.filter((r) => r.pathId === p.id);
          const doneCount = pathRooms.filter((r) => st.completedRooms.includes(r.id)).length;
          const pct = pathRooms.length ? Math.round((doneCount / pathRooms.length) * 100) : 0;
          return `
            <article class="surface-card interactive domain-card" data-nav="academy" data-path="${p.id}" data-focus-idx="${idx}">
              <div class="domain-card-top">
                <span class="domain-icon-box" style="color:${p.color};">${icon(p.icon, 19)}</span>
                <span class="tag">${escapeHtml(p.level)}</span>
              </div>
              <h3>${escapeHtml(p.title)}</h3>
              <p>${escapeHtml(p.desc)}</p>
              <div>
                <div style="display:flex;justify-content:space-between;font-size:0.74rem;color:var(--text-muted);font-family:var(--font-mono);margin-bottom:5px;">
                  <span>${doneCount}/${pathRooms.length} rooms</span><span>${pct}%</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${pct}%;background:${p.color};"></div></div>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    </section>

    <section class="home-section">
      <div class="feature-strip">
        <div class="surface-card feature-tile">
          <span class="domain-icon-box" style="color:var(--accent-emerald);">${icon('terminal', 19)}</span>
          <h3>Live Terminal + 3D Packet Topology</h3>
          <p>Run <code>nmap</code>, <code>gobuster</code>, <code>curl</code>, <code>sqlmap</code>, <code>find</code>, <code>grep</code>, <code>sha256sum</code>, and <code>linpeas</code> safely inside your browser while 3D packets pulse across the lab topology.</p>
          <button class="btn btn-secondary btn-sm" data-nav="labs">Open Hands-On Labs</button>
        </div>
        <div class="surface-card feature-tile">
          <span class="domain-icon-box" style="color:var(--accent-cyan);">${icon('bot', 19)}</span>
          <h3>Your Own Custom AI Agent</h3>
          <p>Rename <strong>${escapeHtml(st.agentConfig.name)}</strong>, set your persona (English or Hinglish), add private study notes into its memory, or optionally plug in your own free Gemini / Groq / Ollama API key.</p>
          <button class="btn btn-secondary btn-sm" data-nav="ai">Customize AI Agent</button>
        </div>
        <div class="surface-card feature-tile">
          <span class="domain-icon-box" style="color:var(--accent-amber);">${icon('wrench', 19)}</span>
          <h3>7-in-1 Browser Security Toolkit</h3>
          <p>Base64/Hex/ROT13 encoder, JWT security auditor, IPv4 CIDR calculator, real Web Crypto SHA-256/512 generator, password entropy meter, CVSS scorer, and SIEM log IOC analyzer.</p>
          <button class="btn btn-secondary btn-sm" data-nav="toolkit">Launch Toolkit</button>
        </div>
      </div>
    </section>

    <section class="home-section">
      <div class="banner-legal">
        <div style="max-width:740px;">
          <span class="section-eyebrow">Zero Budget • Full Legal Ownership</span>
          <h2 style="font-size:1.35rem;margin-bottom:6px;">Deploy Free Forever Under Your Own Name</h2>
          <p style="color:var(--text-secondary);font-size:0.9rem;">
            Ships with MIT License, India IT Act 2000 &amp; global ethical disclaimers, strict Content-Security-Policy, zero tracking, GitHub Pages auto-deploy workflow, <code>vercel.json</code>, and <code>netlify.toml</code>.
          </p>
        </div>
        <button class="btn btn-primary btn-sm" data-nav="legal">${icon('scale', 15)} Open Ownership &amp; Deploy Hub</button>
      </div>
    </section>
  `;

  const updateInspector = (p) => {
    const dot = document.querySelector('#insp-dot');
    const title = document.querySelector('#insp-title');
    const desc = document.querySelector('#insp-desc');
    const btn = document.querySelector('#insp-go-btn');
    if (!title) return;
    title.innerHTML = `<span class="node-color-dot" id="insp-dot" style="background:${p.color}"></span> ${escapeHtml(p.title)}`;
    desc.textContent = p.desc;
    btn.dataset.path = p.id;
    if (dot) dot.style.background = p.color;
  };

  const canvas = document.querySelector('#cyber-core-canvas');
  active3DCore = mountCyberCoreScene(canvas, LEARNING_PATHS, {
    onSelect: (p) => updateInspector(p),
    onHover: (p) => updateInspector(p),
  });

  mainView.querySelectorAll('[data-focus-idx]').forEach((card) => {
    card.addEventListener('mouseenter', () => {
      const idx = Number(card.dataset.focusIdx);
      active3DCore?.focusNode(idx);
      updateInspector(LEARNING_PATHS[idx]);
    });
  });
}

// ============================================================================
// 2. ACADEMY VIEW — Deep Theory Curriculum & Interactive Room Reader
// ============================================================================
function difficultyTagClass(diff) {
  if (diff === 'Beginner') return 'tag-emerald';
  if (diff === 'Intermediate') return 'tag-amber';
  return 'tag-coral';
}

function renderAcademyView() {
  if (activeRoomId) {
    renderRoomReader(activeRoomId);
    return;
  }
  const st = getState();
  const q = roomSearchQuery.trim().toLowerCase();
  const filtered = ALL_ROOMS.filter((r) => {
    const pathOk = selectedPathFilter === 'all' || r.pathId === selectedPathFilter;
    const searchOk = !q || `${r.title} ${r.summary} ${r.pathId}`.toLowerCase().includes(q);
    return pathOk && searchOk;
  });

  mainView.innerHTML = `
    <div class="page-wrap">
      <div class="page-header">
        <div>
          <span class="section-eyebrow">Complete Free TryHackMe-Equivalent Curriculum</span>
          <h1>Cybersecurity Academy</h1>
          <p>Deep theory, protocol tables, real syntax examples, defensive mitigations, and checkpoint quizzes across all 8 tracks. ${st.completedRooms.length} of ${ALL_ROOMS.length} rooms completed.</p>
        </div>
        <div class="search-box">
          ${icon('search', 16)}
          <input id="room-search" class="input" placeholder="Search SQLi, Kerberos, OSI, SUID..." value="${escapeHtml(roomSearchQuery)}" />
        </div>
      </div>

      <div class="filter-bar">
        <button class="filter-chip ${selectedPathFilter === 'all' ? 'active' : ''}" data-path-filter="all">All Paths (${ALL_ROOMS.length})</button>
        ${LEARNING_PATHS.map((p) => {
          const cnt = ALL_ROOMS.filter((r) => r.pathId === p.id).length;
          return `<button class="filter-chip ${selectedPathFilter === p.id ? 'active' : ''}" data-path-filter="${p.id}">${escapeHtml(p.shortTitle)} (${cnt})</button>`;
        }).join('')}
      </div>

      <div class="rooms-grid">
        ${
          filtered.length
            ? filtered
                .map((r) => {
                  const done = st.completedRooms.includes(r.id);
                  const pathObj = LEARNING_PATHS.find((p) => p.id === r.pathId);
                  return `
                  <article class="surface-card interactive room-card ${done ? 'completed' : ''}" data-open-room="${r.id}">
                    <div class="room-card-head">
                      <span class="tag ${difficultyTagClass(r.difficulty)}">${escapeHtml(r.difficulty)}</span>
                      ${done ? `<span class="tag tag-emerald">${icon('checkCircle', 12)} Done</span>` : `<span class="tag tag-amber">+${r.xp} XP</span>`}
                    </div>
                    <h3>${escapeHtml(r.title)}</h3>
                    <p>${escapeHtml(r.summary)}</p>
                    <div class="room-card-foot">
                      <span>${escapeHtml(pathObj?.shortTitle || r.pathId)}</span>
                      <span>${icon('clock', 12)} ${escapeHtml(r.duration)}</span>
                    </div>
                  </article>`;
                })
                .join('')
            : '<p style="color:var(--text-secondary);">No rooms matched your search. Try clearing filters.</p>'
        }
      </div>
    </div>
  `;

  mainView.querySelectorAll('[data-path-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedPathFilter = btn.dataset.pathFilter;
      renderAcademyView();
    });
  });

  mainView.querySelector('#room-search').addEventListener('input', (e) => {
    roomSearchQuery = e.target.value;
    const pos = e.target.selectionStart;
    renderAcademyView();
    const inp = mainView.querySelector('#room-search');
    inp.focus();
    inp.setSelectionRange(pos, pos);
  });

  mainView.querySelectorAll('[data-open-room]').forEach((card) => {
    card.addEventListener('click', () => {
      activeRoomId = card.dataset.openRoom;
      renderAcademyView();
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
  });
}

function renderRoomReader(roomId) {
  const room = ALL_ROOMS.find((r) => r.id === roomId) || ALL_ROOMS[0];
  const st = getState();
  const isDone = st.completedRooms.includes(room.id);
  const pathRooms = ALL_ROOMS.filter((r) => r.pathId === room.pathId);
  const pathObj = LEARNING_PATHS.find((p) => p.id === room.pathId);

  mainView.innerHTML = `
    <div class="page-wrap">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px;">
        <button id="back-to-academy" class="btn btn-ghost btn-sm">${icon('arrowLeft', 15)} All Rooms</button>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${room.linkedLabId ? `<button class="btn btn-secondary btn-sm" data-nav="labs" data-lab="${room.linkedLabId}">${icon('terminal', 14)} Practice Linked Lab</button>` : ''}
          <button id="mark-room-done" class="btn ${isDone ? 'btn-secondary' : 'btn-primary'} btn-sm">
            ${icon(isDone ? 'checkCircle' : 'check', 15)} ${isDone ? 'Completed' : `Complete Room (+${room.xp} XP)`}
          </button>
        </div>
      </div>

      <div class="reader-layout">
        <aside class="reader-sidebar">
          <div class="surface-card">
            <span class="section-eyebrow">${escapeHtml(pathObj?.title || room.pathId)}</span>
            <h3 style="font-size:1rem;">Rooms in this Path</h3>
            <div class="toc-list">
              ${pathRooms
                .map((pr) => {
                  const prDone = st.completedRooms.includes(pr.id);
                  return `<button class="toc-item ${pr.id === room.id ? 'active' : ''} ${prDone ? 'done' : ''}" data-switch-room="${pr.id}">
                    ${icon(prDone ? 'checkCircle' : 'bookOpen', 14)}
                    <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(pr.title)}</span>
                  </button>`;
                })
                .join('')}
            </div>
          </div>
          <div class="surface-card" style="font-size:0.82rem;color:var(--text-secondary);">
            <strong style="color:var(--text-primary);display:flex;align-items:center;gap:6px;margin-bottom:6px;">
              ${icon('bot', 15)} Stuck on a concept?
            </strong>
            Click the floating <strong>Ask ${escapeHtml(st.agentConfig.name)}</strong> button at bottom-right for instant Hinglish or English explanations!
          </div>
        </aside>

        <article class="reader-article">
          <header class="surface-card">
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
              <span class="tag ${difficultyTagClass(room.difficulty)}">${escapeHtml(room.difficulty)}</span>
              <span class="tag">${icon('clock', 12)} ${escapeHtml(room.duration)}</span>
              <span class="tag tag-amber">+${room.xp} XP</span>
            </div>
            <h1 style="font-size:clamp(1.5rem,2.5vw,2rem);margin-bottom:8px;">${escapeHtml(room.title)}</h1>
            <p style="color:var(--text-secondary);font-size:0.96rem;">${escapeHtml(room.summary)}</p>
          </header>

          ${room.sections
            .map(
              (sec) => `
            <section class="lesson-section">
              <h2>${escapeHtml(sec.heading)}</h2>
              <div>${renderSafeMarkdown(sec.content)}</div>
              ${
                sec.table
                  ? `<div class="key-table-wrap"><table class="data-table">
                      <thead><tr>${sec.table.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
                      <tbody>${sec.table.rows.map((row) => `<tr>${row.map((cell, ci) => `<td>${ci === 0 ? `<code>${escapeHtml(cell)}</code>` : escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
                    </table></div>`
                  : ''
              }
              ${sec.defense ? `<div class="callout-defense"><strong>Blue Team / Defense Mitigation:</strong> ${formatInlineSafe(sec.defense)}</div>` : ''}
              ${sec.warning ? `<div class="callout-warning"><strong>Safety & Legal Note:</strong> ${formatInlineSafe(sec.warning)}</div>` : ''}
            </section>`
            )
            .join('')}

          ${
            room.quiz
              ? `
            <section class="quiz-box" id="room-quiz">
              <span class="section-eyebrow">Checkpoint Quiz</span>
              <h3 style="font-size:1.08rem;margin-bottom:8px;">${escapeHtml(room.quiz.question)}</h3>
              ${room.quiz.options.map((opt, idx) => `<button class="quiz-option" data-rq-opt="${idx}">${String.fromCharCode(65 + idx)}. ${escapeHtml(opt)}</button>`).join('')}
              <p id="room-quiz-feedback" style="margin-top:12px;font-size:0.86rem;color:var(--text-secondary);"></p>
            </section>`
              : ''
          }
        </article>
      </div>
    </div>
  `;

  mainView.querySelector('#back-to-academy').addEventListener('click', () => {
    activeRoomId = null;
    renderAcademyView();
  });

  mainView.querySelectorAll('[data-switch-room]').forEach((b) => {
    b.addEventListener('click', () => {
      activeRoomId = b.dataset.switchRoom;
      renderAcademyView();
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
  });

  mainView.querySelector('#mark-room-done').addEventListener('click', () => {
    const added = completeRoom(room.id, room.xp);
    toast(added ? `Room completed! +${room.xp} XP earned.` : 'Room already completed!');
    renderRoomReader(room.id);
  });

  mainView.querySelectorAll('[data-rq-opt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const picked = Number(btn.dataset.rqOpt);
      const fb = mainView.querySelector('#room-quiz-feedback');
      mainView.querySelectorAll('[data-rq-opt]').forEach((b) => b.classList.remove('correct', 'wrong'));
      if (picked === room.quiz.answerIndex) {
        btn.classList.add('correct');
        fb.innerHTML = `<strong style="color:var(--accent-emerald-text);">Correct!</strong> ${escapeHtml(room.quiz.explanation)}`;
        if (completeRoom(room.id, room.xp)) {
          toast(`Checkpoint passed! Room complete (+${room.xp} XP)`);
        }
      } else {
        btn.classList.add('wrong');
        fb.innerHTML = `<strong style="color:#fda4af;">Try again.</strong> Review the lesson notes above or ask ${escapeHtml(getState().agentConfig.name)}.`;
      }
    });
  });
}

// ============================================================================
// 3. INTERACTIVE LABS VIEW — Simulated Linux Terminal + Live 3D Topology
// ============================================================================
function renderLabsView() {
  const st = getState();
  const lab = LABS_DATA.find((l) => l.id === activeLabId) || LABS_DATA[0];
  if (!terminalSession || terminalSession.lab.id !== lab.id) {
    terminalSession = new TerminalSession(lab);
    labOutputBuffer = [
      { text: `Connected to ${lab.hostname} (${lab.targetIp}) — VajraSec Safe Offline Sandbox`, cls: 'term-info' },
      { text: `Type 'help' for available commands, or click any quick-command chip above.`, cls: 'term-out' },
    ];
    termHistoryIdx = -1;
  }

  const solved = st.completedLabs.includes(lab.id);
  const shownHints = labRevealedHints[lab.id] || 0;

  mainView.innerHTML = `
    <div class="page-wrap">
      <div class="page-header">
        <div>
          <span class="section-eyebrow">Safe Offline Simulator • Live 3D Network Packets</span>
          <h1>Hands-On Cybersecurity Labs</h1>
          <p>Run real Linux commands and simulated security tools inside isolated browser sandboxes. Watch packets traverse the 3D lab topology as you enumerate and capture flags (<code>${st.completedLabs.length}/${LABS_DATA.length}</code> solved).</p>
        </div>
      </div>

      <div class="labs-layout">
        <aside class="lab-list-panel">
          ${LABS_DATA.map((l) => {
            const done = st.completedLabs.includes(l.id);
            return `
              <button class="lab-nav-item ${l.id === lab.id ? 'active' : ''}" data-select-lab="${l.id}">
                <div class="lab-nav-item-top">
                  <span>${escapeHtml(l.title)}</span>
                  ${done ? `<span style="color:var(--accent-emerald);">${icon('checkCircle', 15)}</span>` : `<span class="tag ${difficultyTagClass(l.difficulty)}">${escapeHtml(l.difficulty)}</span>`}
                </div>
                <div class="lab-nav-item-sub">
                  <span>${escapeHtml(l.category)}</span>
                  <span>+${l.xp} XP</span>
                </div>
              </button>`;
          }).join('')}
        </aside>

        <div class="lab-workspace">
          <div class="lab-top-grid">
            <div class="surface-card" style="display:flex;flex-direction:column;gap:10px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <h2 style="font-size:1.18rem;">${escapeHtml(lab.title)}</h2>
                <span class="tag ${solved ? 'tag-emerald' : 'tag-amber'}">${solved ? 'FLAG CAPTURED' : `${lab.xp} XP`}</span>
              </div>
              <p style="font-size:0.86rem;color:var(--text-secondary);">${formatInlineSafe(lab.brief)}</p>
              <ul class="md-ul" style="margin:2px 0;padding-left:18px;font-size:0.82rem;color:var(--text-secondary);">
                ${lab.objectives.map((o) => `<li>${formatInlineSafe(o)}</li>`).join('')}
              </ul>
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:auto;">
                <button id="reveal-hint-btn" class="btn btn-ghost btn-xs">${icon('helpCircle', 13)} Reveal Hint (${shownHints}/${lab.hints.length})</button>
                <span class="tag tag-cyan">Target: ${escapeHtml(lab.targetIp)}</span>
              </div>
              ${
                shownHints > 0
                  ? `<div class="hint-list">${lab.hints.slice(0, shownHints).map((h, i) => `<div class="hint-item"><strong>Hint ${i + 1}:</strong> ${formatInlineSafe(h)}</div>`).join('')}</div>`
                  : ''
              }
            </div>

            <div class="lab-topo-box">
              <canvas id="lab-topo-canvas" class="lab-topo-canvas" aria-label="3D lab network topology"></canvas>
              <div class="lab-topo-label">${icon('network', 12)} Live 3D Lab Topology • ${escapeHtml(lab.hostname)}</div>
            </div>
          </div>

          <div class="terminal-shell">
            <div class="terminal-topbar">
              <div class="terminal-dots">
                <span class="terminal-dot r"></span><span class="terminal-dot y"></span><span class="terminal-dot g"></span>
                <span style="margin-left:8px;">${escapeHtml(terminalSession.getPrompt())}</span>
              </div>
              <button id="term-clear-btn" class="btn btn-ghost btn-xs">Clear</button>
            </div>
            <div class="terminal-quick-cmds">
              ${lab.quickCmds.map((c) => `<button class="quick-cmd-chip" data-run-quick="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
            </div>
            <div id="terminal-output" class="terminal-output"></div>
            <form id="terminal-form" class="terminal-input-row">
              <span class="term-prompt" id="term-live-prompt">${escapeHtml(terminalSession.getPrompt())}</span>
              <input id="terminal-input" class="terminal-input" placeholder="Type command (help, ls -la, nmap, curl, cat...)" autocomplete="off" spellcheck="false" />
            </form>
          </div>

          <div class="surface-card">
            <strong style="display:flex;align-items:center;gap:7px;font-size:0.94rem;">
              ${icon('flag', 16)} Submit Lab Flag
            </strong>
            <form id="flag-form" class="flag-submit-row">
              <input id="flag-input" class="input input-mono" placeholder="CVA{...}" value="${solved ? escapeHtml(lab.flag) : ''}" />
              <button type="submit" class="btn btn-primary btn-sm">${solved ? 'Verified' : 'Verify Flag'}</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `;

  const outEl = mainView.querySelector('#terminal-output');
  const promptEl = mainView.querySelector('#term-live-prompt');
  const inpEl = mainView.querySelector('#terminal-input');

  function paintTerminal() {
    outEl.innerHTML = labOutputBuffer
      .map((l) => `<div class="term-line ${l.cls || 'term-out'}">${escapeHtml(l.text)}</div>`)
      .join('');
    outEl.scrollTop = outEl.scrollHeight;
    promptEl.textContent = terminalSession.getPrompt();
  }
  paintTerminal();

  // Mount live 3D Lab Topology visualizer
  const topoCanvas = mainView.querySelector('#lab-topo-canvas');
  active3DLabTopo = mountLabTopologyScene(topoCanvas, lab.topology);

  async function runCmd(cmdText) {
    const raw = cmdText.trim();
    if (!raw) return;
    labOutputBuffer.push({ text: `${terminalSession.getPrompt()} ${raw}`, cls: 'term-cmd' });
    const res = await terminalSession.run(raw);
    if (res.clear) labOutputBuffer = [];
    if (res.lines?.length) labOutputBuffer.push(...res.lines);
    if (res.pulse) active3DLabTopo?.firePacketPulse(res.pulse, 2);
    termHistoryIdx = terminalSession.history.length;
    paintTerminal();
  }

  mainView.querySelector('#terminal-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = inpEl.value;
    inpEl.value = '';
    runCmd(val);
  });

  inpEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (termHistoryIdx > 0) {
        termHistoryIdx--;
        inpEl.value = terminalSession.history[termHistoryIdx] || '';
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (termHistoryIdx < terminalSession.history.length - 1) {
        termHistoryIdx++;
        inpEl.value = terminalSession.history[termHistoryIdx] || '';
      } else {
        termHistoryIdx = terminalSession.history.length;
        inpEl.value = '';
      }
    }
  });

  mainView.querySelectorAll('[data-run-quick]').forEach((b) => {
    b.addEventListener('click', () => runCmd(b.dataset.runQuick));
  });

  mainView.querySelector('#term-clear-btn').addEventListener('click', () => {
    labOutputBuffer = [];
    paintTerminal();
  });

  mainView.querySelector('#reveal-hint-btn').addEventListener('click', () => {
    const cur = labRevealedHints[lab.id] || 0;
    if (cur < lab.hints.length) {
      labRevealedHints[lab.id] = cur + 1;
      renderLabsView();
    }
  });

  mainView.querySelectorAll('[data-select-lab]').forEach((b) => {
    b.addEventListener('click', () => {
      activeLabId = b.dataset.selectLab;
      terminalSession = null;
      renderLabsView();
    });
  });

  mainView.querySelector('#flag-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const attempt = mainView.querySelector('#flag-input').value.trim();
    if (attempt === lab.flag) {
      const first = completeLab(lab.id, lab.xp);
      active3DLabTopo?.firePacketPulse(0x10d98e, 4);
      toast(first ? `FLAG ACCEPTED! +${lab.xp} XP awarded.` : 'Flag verified (already completed).');
      renderLabsView();
    } else {
      toast('Incorrect flag — inspect terminal output or reveal a hint!', true);
    }
  });
}

// ============================================================================
// 4. COMMAND ENCYCLOPEDIA & INTERACTIVE BUILDER
// ============================================================================
function renderCommandsView() {
  const st = getState();
  const preset = builderState[activeBuilderTool];
  const builtCmd = [preset.base, ...preset.flags.filter((f) => f.on).map((f) => f.flag), preset.target].join(' ');

  const q = cmdSearchQuery.trim().toLowerCase();
  const filtered = COMMANDS_DATA.filter((c) => {
    const catOk =
      selectedCmdCategory === 'All' ||
      (selectedCmdCategory === 'Bookmarked' ? st.bookmarkedCommands.includes(c.name) : c.category === selectedCmdCategory);
    const qOk = !q || `${c.name} ${c.summary} ${c.syntax} ${c.category}`.toLowerCase().includes(q);
    return catOk && qOk;
  });

  mainView.innerHTML = `
    <div class="page-wrap">
      <div class="page-header">
        <div>
          <span class="section-eyebrow">${COMMANDS_DATA.length}+ High-Impact CLI References</span>
          <h1>Command Mastery Encyclopedia</h1>
          <p>Learn every essential offensive &amp; defensive command, inspect flag meanings, build custom syntax interactively, and understand how Blue Teams detect each technique.</p>
        </div>
        <div class="search-box">
          ${icon('search', 16)}
          <input id="cmd-search" class="input" placeholder="Search nmap, find, hashcat, tshark..." value="${escapeHtml(cmdSearchQuery)}" />
        </div>
      </div>

      <!-- Interactive Flag Builder -->
      <section class="builder-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <h2 style="font-size:1.12rem;display:flex;align-items:center;gap:8px;">${icon('terminal', 17)} Interactive Command Builder</h2>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${Object.keys(COMMAND_BUILDER_PRESETS)
              .map(
                (tool) => `<button class="filter-chip ${activeBuilderTool === tool ? 'active' : ''}" data-builder-tool="${tool}">${tool}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="builder-flags-grid">
          ${preset.flags
            .map(
              (f, idx) => `
            <button class="flag-toggle ${f.on ? 'on' : ''}" data-toggle-flag="${idx}">
              ${f.on ? icon('check', 12) : ''} <strong>${escapeHtml(f.flag)}</strong> <span style="font-family:var(--font-body);color:var(--text-muted);">— ${escapeHtml(f.desc)}</span>
            </button>`
            )
            .join('')}
        </div>
        <div class="cmd-syntax">
          <code id="built-cmd-text">${escapeHtml(builtCmd)}</code>
          <button class="btn btn-primary btn-xs" id="copy-built-cmd">${icon('copy', 13)} Copy</button>
        </div>
      </section>

      <div class="filter-bar">
        ${COMMAND_CATEGORIES.map(
          (cat) => `<button class="filter-chip ${selectedCmdCategory === cat ? 'active' : ''}" data-cmd-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
        ).join('')}
        <button class="filter-chip ${selectedCmdCategory === 'Bookmarked' ? 'active' : ''}" data-cmd-cat="Bookmarked">
          ${icon('bookmark', 12)} Saved (${st.bookmarkedCommands.length})
        </button>
      </div>

      <div class="commands-grid">
        ${filtered
          .map((c) => {
            const saved = st.bookmarkedCommands.includes(c.name);
            return `
            <article class="surface-card cmd-card">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
                <div>
                  <h3 style="font-family:var(--font-mono);font-size:1.08rem;">${escapeHtml(c.name)}</h3>
                  <span class="tag" style="margin-top:4px;">${escapeHtml(c.category)}</span>
                </div>
                <button class="btn btn-ghost btn-xs" data-bmark-cmd="${escapeHtml(c.name)}" title="Bookmark command">
                  ${icon('bookmark', 14)} ${saved ? 'Saved' : 'Save'}
                </button>
              </div>
              <p style="font-size:0.86rem;color:var(--text-secondary);">${escapeHtml(c.summary)}</p>
              <div class="cmd-syntax">
                <code>${escapeHtml(c.syntax)}</code>
                <button class="btn btn-ghost btn-xs" data-copy-cmd="${escapeHtml(c.syntax)}">${icon('copy', 13)}</button>
              </div>
              <div class="cmd-flags">
                ${c.flags.map(([fl, d]) => `<div class="cmd-flag-row"><code>${escapeHtml(fl)}</code><span>${escapeHtml(d)}</span></div>`).join('')}
              </div>
              <div class="callout-defense" style="margin-top:auto;padding:10px 12px;font-size:0.8rem;">
                <strong>Blue Team Note:</strong> ${formatInlineSafe(c.defense)}
              </div>
            </article>`;
          })
          .join('')}
      </div>
    </div>
  `;

  mainView.querySelectorAll('[data-builder-tool]').forEach((b) => {
    b.addEventListener('click', () => {
      activeBuilderTool = b.dataset.builderTool;
      renderCommandsView();
    });
  });

  mainView.querySelectorAll('[data-toggle-flag]').forEach((b) => {
    b.addEventListener('click', () => {
      const idx = Number(b.dataset.toggleFlag);
      builderState[activeBuilderTool].flags[idx].on = !builderState[activeBuilderTool].flags[idx].on;
      renderCommandsView();
    });
  });

  mainView.querySelector('#copy-built-cmd').addEventListener('click', () => {
    navigator.clipboard?.writeText(builtCmd);
    toast('Built command copied!');
  });

  mainView.querySelectorAll('[data-cmd-cat]').forEach((b) => {
    b.addEventListener('click', () => {
      selectedCmdCategory = b.dataset.cmdCat;
      renderCommandsView();
    });
  });

  mainView.querySelector('#cmd-search').addEventListener('input', (e) => {
    cmdSearchQuery = e.target.value;
    const pos = e.target.selectionStart;
    renderCommandsView();
    const inp = mainView.querySelector('#cmd-search');
    inp.focus();
    inp.setSelectionRange(pos, pos);
  });

  mainView.querySelectorAll('[data-copy-cmd]').forEach((b) => {
    b.addEventListener('click', () => {
      navigator.clipboard?.writeText(b.dataset.copyCmd);
      toast('Command copied');
    });
  });

  mainView.querySelectorAll('[data-bmark-cmd]').forEach((b) => {
    b.addEventListener('click', () => {
      toggleBookmarkCommand(b.dataset.bmarkCmd);
      renderCommandsView();
    });
  });
}

// ============================================================================
// 5. QUIZZES ARENA
// ============================================================================
function renderQuizzesView() {
  const st = getState();
  const domain = QUIZ_DOMAINS.find((d) => d.id === activeQuizDomainId) || QUIZ_DOMAINS[0];
  const prevBest = st.quizScores[domain.id];

  let scoreCount = 0;
  if (quizSubmitted) {
    domain.questions.forEach((item, idx) => {
      if (quizAnswers[idx] === item.ans) scoreCount++;
    });
  }

  mainView.innerHTML = `
    <div class="page-wrap">
      <div class="page-header">
        <div>
          <span class="section-eyebrow">Active Recall • Earn XP &amp; Badges</span>
          <h1>Cybersecurity Quiz Arena</h1>
          <p>Validate your mastery across Networking, OWASP Web Security, Red Team PrivEsc, and Blue Team SOC operations.</p>
        </div>
      </div>

      <div class="filter-bar">
        ${QUIZ_DOMAINS.map((d) => {
          const sc = st.quizScores[d.id];
          return `<button class="filter-chip ${d.id === domain.id ? 'active' : ''}" data-quiz-domain="${d.id}">
            ${escapeHtml(d.title)} ${sc ? `(${sc.score}/${sc.total})` : ''}
          </button>`;
        }).join('')}
      </div>

      ${
        quizSubmitted
          ? `<div class="banner-legal" style="margin-bottom:20px;">
              <div>
                <h2 style="font-size:1.35rem;">Score: ${scoreCount} / ${domain.questions.length}</h2>
                <p style="color:var(--text-secondary);font-size:0.9rem;">Review the detailed explanations below or try another track!</p>
              </div>
              <button id="quiz-retry-btn" class="btn btn-secondary btn-sm">${icon('rotateCcw', 14)} Retake Quiz</button>
            </div>`
          : prevBest
            ? `<div style="margin-bottom:14px;"><span class="tag tag-emerald">Best Score: ${prevBest.score}/${prevBest.total}</span></div>`
            : ''
      }

      <div style="display:flex;flex-direction:column;gap:16px;">
        ${domain.questions
          .map((qItem, qi) => {
            const chosen = quizAnswers[qi];
            return `
            <div class="quiz-box">
              <span class="section-eyebrow">Question ${qi + 1} of ${domain.questions.length}</span>
              <h3 style="font-size:1.05rem;margin-bottom:8px;">${escapeHtml(qItem.q)}</h3>
              ${qItem.opts
                .map((opt, oi) => {
                  let cls = '';
                  if (quizSubmitted) {
                    if (oi === qItem.ans) cls = 'correct';
                    else if (oi === chosen) cls = 'wrong';
                  } else if (oi === chosen) {
                    cls = 'correct';
                  }
                  return `<button class="quiz-option ${cls}" data-q-idx="${qi}" data-o-idx="${oi}" ${quizSubmitted ? 'disabled' : ''}>
                    ${String.fromCharCode(65 + oi)}. ${escapeHtml(opt)}
                  </button>`;
                })
                .join('')}
              ${quizSubmitted ? `<p style="margin-top:10px;font-size:0.84rem;color:var(--text-secondary);"><strong>Explanation:</strong> ${escapeHtml(qItem.exp)}</p>` : ''}
            </div>`;
          })
          .join('')}
      </div>

      ${
        !quizSubmitted
          ? `<div style="margin-top:20px;">
              <button id="submit-quiz-btn" class="btn btn-primary">${icon('checkCircle', 16)} Grade Quiz &amp; Save XP</button>
            </div>`
          : ''
      }
    </div>
  `;

  mainView.querySelectorAll('[data-quiz-domain]').forEach((b) => {
    b.addEventListener('click', () => {
      activeQuizDomainId = b.dataset.quizDomain;
      quizAnswers = {};
      quizSubmitted = false;
      renderQuizzesView();
    });
  });

  mainView.querySelectorAll('[data-q-idx]').forEach((b) => {
    b.addEventListener('click', () => {
      quizAnswers[Number(b.dataset.qIdx)] = Number(b.dataset.oIdx);
      renderQuizzesView();
    });
  });

  const subBtn = mainView.querySelector('#submit-quiz-btn');
  if (subBtn) {
    subBtn.addEventListener('click', () => {
      let sc = 0;
      domain.questions.forEach((item, idx) => {
        if (quizAnswers[idx] === item.ans) sc++;
      });
      quizSubmitted = true;
      saveQuizScore(domain.id, sc, domain.questions.length);
      toast(`Quiz graded: ${sc}/${domain.questions.length}!`);
      renderQuizzesView();
    });
  }

  const retryBtn = mainView.querySelector('#quiz-retry-btn');
  if (retryBtn) {
    retryBtn.addEventListener('click', () => {
      quizAnswers = {};
      quizSubmitted = false;
      renderQuizzesView();
    });
  }
}

// ============================================================================
// 6. PROFILE, BADGES, BACKUP & PRINTABLE CERTIFICATE
// ============================================================================
function renderProfileView() {
  const st = getState();
  const rank = getRankInfo(st.profile.xp);
  const badges = getBadges(st);

  mainView.innerHTML = `
    <div class="page-wrap">
      <div class="page-header">
        <div>
          <span class="section-eyebrow">Local-First Progress Tracker</span>
          <h1>Your Operator Profile</h1>
          <p>All XP, badges, streak days, and certificates stay privately inside your browser. Export a JSON backup anytime.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button id="prof-export-btn" class="btn btn-secondary btn-sm">${icon('download', 14)} Export Backup</button>
          <label class="btn btn-ghost btn-sm" style="cursor:pointer;">
            ${icon('upload', 14)} Import Backup
            <input id="prof-import-file" type="file" accept=".json" hidden />
          </label>
        </div>
      </div>

      <div class="two-col-grid" style="margin-bottom:22px;">
        <div class="surface-card">
          <div class="field-group">
            <label>Your Display Name (for Certificate)</label>
            <div style="display:flex;gap:8px;">
              <input id="learner-name-input" class="input" value="${escapeHtml(st.profile.learnerName)}" />
              <button id="save-learner-btn" class="btn btn-primary btn-sm">Save</button>
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:16px;">
            <div>
              <span class="section-eyebrow">Current Rank</span>
              <h2 style="font-size:1.5rem;">${escapeHtml(rank.name)}</h2>
            </div>
            <strong style="font-family:var(--font-mono);font-size:1.25rem;color:var(--accent-amber);">${st.profile.xp.toLocaleString()} XP</strong>
          </div>
          <div class="progress-track" style="margin-top:10px;height:8px;"><div class="progress-fill amber" style="width:${rank.pct}%"></div></div>
          <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:var(--text-muted);font-family:var(--font-mono);margin-top:6px;">
            <span>${rank.pct}% to next rank</span><span>Target: ${rank.next.toLocaleString()} XP</span>
          </div>
        </div>

        <div class="surface-card result-kv-grid" style="margin-top:0;align-content:center;">
          <div class="kv-box"><span>Rooms Done</span><strong>${st.completedRooms.length} / ${ALL_ROOMS.length}</strong></div>
          <div class="kv-box"><span>Lab Flags</span><strong>${st.completedLabs.length} / ${LABS_DATA.length}</strong></div>
          <div class="kv-box"><span>Streak</span><strong>${st.profile.streakDays} Days</strong></div>
          <div class="kv-box"><span>Quizzes</span><strong>${Object.keys(st.quizScores).length} / ${QUIZ_DOMAINS.length}</strong></div>
          <div class="kv-box"><span>Saved Cmds</span><strong>${st.bookmarkedCommands.length}</strong></div>
          <div class="kv-box"><span>AI Notes</span><strong>${st.agentConfig.customKnowledge.length}</strong></div>
        </div>
      </div>

      <h2 style="font-size:1.25rem;margin-bottom:12px;">Achievement Badges</h2>
      <div class="badge-grid" style="margin-bottom:26px;">
        ${badges
          .map(
            (b) => `
          <div class="badge-card ${b.unlocked ? 'unlocked' : ''}">
            <span style="color:${b.unlocked ? 'var(--accent-emerald)' : 'var(--text-muted)'};">${icon(b.unlocked ? 'award' : 'lock', 20)}</span>
            <h4>${escapeHtml(b.title)}</h4>
            <p>${escapeHtml(b.desc)}</p>
          </div>`
          )
          .join('')}
      </div>

      <div class="certificate-preview">
        <span class="section-eyebrow" style="color:var(--accent-amber);">VajraSec Academy • Progress Certificate Summary</span>
        <h2 style="font-size:clamp(1.6rem,3vw,2.2rem);margin:10px 0;">${escapeHtml(st.profile.learnerName)}</h2>
        <p style="color:var(--text-secondary);max-width:560px;margin:0 auto 14px;font-size:0.94rem;">
          Has actively practiced ethical cybersecurity concepts, defensive mitigations, and isolated simulated labs on <strong>${escapeHtml(SITE_CONFIG.brandName)}</strong> — achieving Rank <strong>${escapeHtml(rank.name)}</strong> (${st.profile.xp} XP, ${st.completedRooms.length} rooms, ${st.completedLabs.length} flags).
        </p>
        <div style="font-family:var(--font-mono);font-size:0.78rem;color:var(--text-muted);margin-bottom:16px;">
          Issued: ${new Date().toISOString().slice(0, 10)} • Self-Attested Local Progress Record
        </div>
        <button id="print-cert-btn" class="btn btn-secondary btn-sm no-print">${icon('download', 14)} Print / Save as PDF</button>
      </div>
    </div>
  `;

  mainView.querySelector('#save-learner-btn').addEventListener('click', () => {
    const val = mainView.querySelector('#learner-name-input').value.trim() || 'Cyber Explorer';
    updateProfile({ learnerName: val });
    toast('Display name updated!');
    renderProfileView();
  });

  mainView.querySelector('#prof-export-btn').addEventListener('click', () => {
    downloadTextFile('vajrasec-progress-backup.json', exportStateJson());
    toast('Backup JSON downloaded!');
  });

  mainView.querySelector('#prof-import-file').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (importStateJson(String(reader.result || ''))) {
        toast('Backup restored successfully!');
        renderProfileView();
      } else {
        toast('Invalid backup JSON file.', true);
      }
    };
    reader.readAsText(file);
  });

  mainView.querySelector('#print-cert-btn').addEventListener('click', () => window.print());
}

// Initial boot
navigate('home');
