import { getState, setChatHistory } from '../utils/store.js';
import { escapeHtml, renderSafeMarkdown } from '../utils/security.js';
import { askVajraAgent } from '../engine/vajraAgent.js';
import { icon } from '../utils/icons.js';

export function mountFloatingAgent(rootEl, { getActiveContext, onOpenStudio }) {
  const btn = document.createElement('button');
  btn.id = 'fab-vajra-ai';
  btn.className = 'fab-ai';
  btn.innerHTML = `${icon('bot', 19)} <span>Ask ${escapeHtml(getState().agentConfig.name)}</span>`;
  btn.setAttribute('aria-label', 'Open AI Mentor Drawer');

  const drawer = document.createElement('aside');
  drawer.id = 'vajra-ai-drawer';
  drawer.className = 'ai-drawer';
  drawer.innerHTML = `
    <div class="chat-header">
      <div style="display:flex;align-items:center;gap:8px;">
        <span style="color:var(--accent-emerald);">${icon('bot', 18)}</span>
        <strong id="drawer-agent-name">${escapeHtml(getState().agentConfig.name)}</strong>
      </div>
      <div style="display:flex;gap:6px;">
        <button id="drawer-studio-btn" class="btn btn-ghost btn-xs">Customize</button>
        <button id="drawer-close-btn" class="btn btn-ghost btn-xs" aria-label="Close">${icon('x', 16)}</button>
      </div>
    </div>
    <div id="drawer-messages" class="chat-messages"></div>
    <div class="chat-suggestions">
      <button class="quick-cmd-chip" data-d-sug="Give me a hint for this lab">Lab Hint</button>
      <button class="quick-cmd-chip" data-d-sug="Take a quiz">Quiz Me</button>
      <button class="quick-cmd-chip" data-d-sug="Explain nmap -sV">Explain nmap</button>
    </div>
    <form id="drawer-form" class="chat-composer">
      <input id="drawer-input" class="input" placeholder="Quick question..." autocomplete="off" />
      <button type="submit" class="btn btn-primary btn-sm">${icon('send', 14)}</button>
    </form>
  `;

  rootEl.appendChild(btn);
  rootEl.appendChild(drawer);

  const msgEl = drawer.querySelector('#drawer-messages');

  function syncMessages() {
    const st = getState();
    btn.querySelector('span').textContent = `Ask ${st.agentConfig.name}`;
    drawer.querySelector('#drawer-agent-name').textContent = st.agentConfig.name;
    const list = st.chatHistory.slice(-16);
    if (!list.length) {
      msgEl.innerHTML = `<div class="chat-msg assistant"><span class="msg-role">${escapeHtml(st.agentConfig.name)}</span><div>${renderSafeMarkdown('Need a **lab hint**, **command explanation**, or **quick quiz**? Ask right here without leaving your lesson!')}</div></div>`;
      return;
    }
    msgEl.innerHTML = list
      .map(
        (m) => `
      <div class="chat-msg ${m.role === 'user' ? 'user' : 'assistant'}">
        <span class="msg-role">${m.role === 'user' ? 'You' : escapeHtml(st.agentConfig.name)}</span>
        <div>${renderSafeMarkdown(m.content)}</div>
      </div>`
      )
      .join('');
    msgEl.scrollTop = msgEl.scrollHeight;
  }

  async function send(text) {
    const clean = text.trim();
    if (!clean) return;
    const history = [...getState().chatHistory, { role: 'user', content: clean }];
    setChatHistory(history);
    syncMessages();

    const res = await askVajraAgent(clean, getActiveContext?.());
    history.push({ role: 'assistant', content: res.text, source: res.source });
    setChatHistory(history);
    syncMessages();
  }

  btn.addEventListener('click', () => {
    drawer.classList.toggle('open');
    syncMessages();
  });
  drawer.querySelector('#drawer-close-btn').addEventListener('click', () => drawer.classList.remove('open'));
  drawer.querySelector('#drawer-studio-btn').addEventListener('click', () => {
    drawer.classList.remove('open');
    onOpenStudio?.();
  });
  drawer.querySelector('#drawer-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = drawer.querySelector('#drawer-input');
    const v = inp.value;
    inp.value = '';
    send(v);
  });
  drawer.querySelectorAll('[data-d-sug]').forEach((b) => {
    b.addEventListener('click', () => send(b.dataset.dSug));
  });

  return { sync: syncMessages };
}
