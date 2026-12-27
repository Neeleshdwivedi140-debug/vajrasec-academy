import {
  getState,
  updateAgentConfig,
  setApiKey,
  getApiKey,
  addCustomKnowledge,
  removeCustomKnowledge,
  setChatHistory,
} from '../utils/store.js';
import { escapeHtml, renderSafeMarkdown, downloadTextFile } from '../utils/security.js';
import { askVajraAgent } from '../engine/vajraAgent.js';
import { icon } from '../utils/icons.js';

export function renderAiStudioView(container, { toast, getActiveContext }) {
  const st = getState();
  const cfg = st.agentConfig;
  const msgs = st.chatHistory.length
    ? st.chatHistory
    : [
        {
          role: 'assistant',
          content: `Namaste! Main **${cfg.name}** hoon — aapka apna personal Cybersecurity AI Agent.\n\nMujhse koi bhi concept, command, OWASP flaw, SOC playbook, lab hint, ya career roadmap pooch sakte ho — **English ya Hinglish** me! Right panel se mera naam, persona, system prompt, aur custom knowledge base apne hisaab se customize karo.`,
          source: 'LOCAL FREE ENGINE',
        },
      ];

  container.innerHTML = `
    <div class="page-wrap">
      <div class="page-header">
        <div>
          <span class="section-eyebrow">Your Own Customizable AI Tutor • ₹0 Offline Mode + Optional BYOK</span>
          <h1>${escapeHtml(cfg.name)} Studio</h1>
          <p>Rename your AI agent, tune its persona & system prompt, feed your own cybersecurity notes into its knowledge base, or optionally plug in your own free Gemini / Groq / OpenRouter / Ollama key.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button id="ai-export-cfg" class="btn btn-secondary btn-sm">${icon('download', 14)} Export Agent JSON</button>
          <button id="ai-clear-chat" class="btn btn-ghost btn-sm">${icon('trash', 14)} Clear Chat</button>
        </div>
      </div>

      <div class="ai-studio-layout">
        <!-- Live Chat Pane -->
        <div class="chat-card">
          <div class="chat-header">
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="domain-icon-box" style="width:32px;height:32px;color:var(--accent-emerald);">${icon('bot', 17)}</span>
              <div>
                <strong style="font-size:0.95rem;">${escapeHtml(cfg.name)}</strong>
                <div style="font-size:0.72rem;color:var(--text-muted);font-family:var(--font-mono);">
                  Mode: ${cfg.provider === 'local' ? 'Offline Free Knowledge Engine' : `BYOK (${cfg.provider.toUpperCase()})`}
                </div>
              </div>
            </div>
            <span class="tag tag-emerald">Active & Secured</span>
          </div>

          <div id="ai-messages" class="chat-messages">
            ${msgs
              .map(
                (m) => `
              <div class="chat-msg ${m.role === 'user' ? 'user' : 'assistant'}">
                <span class="msg-role">${m.role === 'user' ? 'You' : escapeHtml(cfg.name)} ${m.source ? `• ${escapeHtml(m.source)}` : ''}</span>
                <div>${renderSafeMarkdown(m.content)}</div>
              </div>`
              )
              .join('')}
          </div>

          <div class="chat-suggestions">
            <button class="quick-cmd-chip" data-suggest="Beginner cybersecurity roadmap batao">Beginner Roadmap</button>
            <button class="quick-cmd-chip" data-suggest="nmap ka -sV aur -sC flag kya karta hai?">nmap -sV -sC</button>
            <button class="quick-cmd-chip" data-suggest="SQL injection kaise rokein?">Fix SQLi</button>
            <button class="quick-cmd-chip" data-suggest="Take a quick cybersecurity quiz">Quiz Me</button>
            <button class="quick-cmd-chip" data-suggest="Free deploy aur ownership kaise milega?">₹0 Deploy</button>
          </div>

          <form id="ai-form" class="chat-composer">
            <input id="ai-input" class="input" placeholder="Ask anything in English or Hinglish..." autocomplete="off" />
            <button type="submit" class="btn btn-primary btn-sm">${icon('send', 15)} Send</button>
          </form>
        </div>

        <!-- Owner Customization Panel -->
        <div class="config-panel">
          <div class="surface-card">
            <h3 style="font-size:1.05rem;margin-bottom:14px;display:flex;align-items:center;gap:8px;">
              ${icon('settings', 17)} Agent Identity & Brain
            </h3>
            <div class="field-group">
              <label>Agent Name (Yours!)</label>
              <input id="cfg-name" class="input" value="${escapeHtml(cfg.name)}" />
            </div>
            <div class="field-group">
              <label>Persona / Teaching Style</label>
              <select id="cfg-persona" class="select">
                <option value="hinglish-mentor" ${cfg.persona === 'hinglish-mentor' ? 'selected' : ''}>Friendly Hinglish Mentor</option>
                <option value="english-mentor" ${cfg.persona === 'english-mentor' ? 'selected' : ''}>Concise English Senior Mentor</option>
                <option value="strict-soc" ${cfg.persona === 'strict-soc' ? 'selected' : ''}>Strict Blue Team / SOC Lead</option>
                <option value="red-coach" ${cfg.persona === 'red-coach' ? 'selected' : ''}>Authorized Red Team Coach</option>
              </select>
            </div>
            <div class="field-group">
              <label>Custom System Prompt</label>
              <textarea id="cfg-prompt" class="textarea" rows="3">${escapeHtml(cfg.systemPrompt)}</textarea>
            </div>
            <div class="field-group">
              <label>Intelligence Engine</label>
              <select id="cfg-provider" class="select">
                <option value="local" ${cfg.provider === 'local' ? 'selected' : ''}>Built-in Offline Engine (₹0 Forever • No Key)</option>
                <option value="gemini" ${cfg.provider === 'gemini' ? 'selected' : ''}>Google Gemini API (Free Tier Key)</option>
                <option value="groq" ${cfg.provider === 'groq' ? 'selected' : ''}>Groq Cloud (Free Fast Llama Key)</option>
                <option value="openrouter" ${cfg.provider === 'openrouter' ? 'selected' : ''}>OpenRouter (Free Models Key)</option>
                <option value="ollama" ${cfg.provider === 'ollama' ? 'selected' : ''}>Local Ollama (localhost:11434)</option>
              </select>
            </div>
            <div id="cfg-llm-extra" style="${cfg.provider === 'local' ? 'display:none;' : ''}">
              <div class="field-group">
                <label>Model Name (optional)</label>
                <input id="cfg-model" class="input input-mono" value="${escapeHtml(cfg.model)}" placeholder="e.g. gemini-2.0-flash / llama-3.3-70b-versatile" />
              </div>
              <div class="field-group" style="${cfg.provider === 'ollama' ? 'display:none;' : ''}">
                <label>Your Own API Key (stays strictly in YOUR browser!)</label>
                <input id="cfg-apikey" type="password" class="input input-mono" value="${escapeHtml(getApiKey())}" placeholder="Never sent to any third-party backend" />
                <label style="font-weight:400;font-size:0.75rem;display:flex;align-items:center;gap:6px;margin-top:4px;">
                  <input id="cfg-persist" type="checkbox" ${cfg.persistKeyInLocalStorage ? 'checked' : ''} />
                  Remember key in localStorage (unchecked = session only, safer)
                </label>
              </div>
              <div class="field-group" style="${cfg.provider === 'ollama' ? '' : 'display:none;'}">
                <label>Ollama Local Endpoint</label>
                <input id="cfg-endpoint" class="input input-mono" value="${escapeHtml(cfg.endpoint)}" />
              </div>
            </div>
            <button id="cfg-save" class="btn btn-primary btn-sm" style="width:100%;">Save Agent Settings</button>
          </div>

          <!-- Custom Knowledge Base -->
          <div class="surface-card">
            <h3 style="font-size:1.05rem;margin-bottom:8px;display:flex;align-items:center;gap:8px;">
              ${icon('sparkles', 16)} Custom Knowledge Memory
            </h3>
            <p class="field-help" style="margin-bottom:10px;">Teach your AI your own notes, exam points, or Hinglish explanations. It checks these first!</p>
            <div class="field-group">
              <input id="ck-topic" class="input" placeholder="Topic (e.g. My College Viva — Kerberos)" />
            </div>
            <div class="field-group">
              <textarea id="ck-content" class="textarea" rows="2" placeholder="Your custom explanation or cheat-sheet..."></textarea>
            </div>
            <button id="ck-add" class="btn btn-secondary btn-sm" style="width:100%;">${icon('plus', 14)} Add to Agent Brain</button>
            <div id="ck-list" style="margin-top:10px;">
              ${(cfg.customKnowledge || [])
                .map(
                  (item) => `
                <div class="knowledge-item">
                  <div style="min-width:0;">
                    <strong style="font-size:0.82rem;display:block;">${escapeHtml(item.topic)}</strong>
                    <span style="font-size:0.74rem;color:var(--text-muted);">${escapeHtml(item.content.slice(0, 75))}${item.content.length > 75 ? '...' : ''}</span>
                  </div>
                  <button class="btn btn-ghost btn-xs" data-del-ck="${item.id}" aria-label="Delete">${icon('trash', 12)}</button>
                </div>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const msgListEl = container.querySelector('#ai-messages');
  msgListEl.scrollTop = msgListEl.scrollHeight;

  async function sendMessage(text) {
    const clean = text.trim();
    if (!clean) return;
    const current = [...getState().chatHistory];
    current.push({ role: 'user', content: clean });
    setChatHistory(current);
    appendChatBubble(msgListEl, 'user', 'You', clean, '');
    msgListEl.scrollTop = msgListEl.scrollHeight;

    const pending = document.createElement('div');
    pending.className = 'chat-msg assistant';
    pending.innerHTML = `<span class="msg-role">${escapeHtml(getState().agentConfig.name)}</span><div>Thinking...</div>`;
    msgListEl.appendChild(pending);
    msgListEl.scrollTop = msgListEl.scrollHeight;

    const res = await askVajraAgent(clean, getActiveContext?.());
    pending.remove();
    current.push({ role: 'assistant', content: res.text, source: res.source });
    setChatHistory(current);
    appendChatBubble(msgListEl, 'assistant', getState().agentConfig.name, res.text, res.source);
    msgListEl.scrollTop = msgListEl.scrollHeight;
  }

  container.querySelector('#ai-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = container.querySelector('#ai-input');
    const val = inp.value;
    inp.value = '';
    sendMessage(val);
  });

  container.querySelectorAll('[data-suggest]').forEach((b) => {
    b.addEventListener('click', () => sendMessage(b.dataset.suggest));
  });

  container.querySelector('#ai-clear-chat').addEventListener('click', () => {
    setChatHistory([]);
    renderAiStudioView(container, { toast, getActiveContext });
  });

  container.querySelector('#ai-export-cfg').addEventListener('click', () => {
    const exportCfg = structuredClone(getState().agentConfig);
    exportCfg.savedApiKey = '';
    downloadTextFile('vajra-ai-agent-config.json', JSON.stringify(exportCfg, null, 2));
    toast('Agent config exported (API key excluded for safety)');
  });

  container.querySelector('#cfg-provider').addEventListener('change', (e) => {
    const extra = container.querySelector('#cfg-llm-extra');
    extra.style.display = e.target.value === 'local' ? 'none' : '';
  });

  container.querySelector('#cfg-save').addEventListener('click', () => {
    const name = container.querySelector('#cfg-name').value.trim() || 'Vajra AI';
    const persona = container.querySelector('#cfg-persona').value;
    const systemPrompt = container.querySelector('#cfg-prompt').value.trim();
    const provider = container.querySelector('#cfg-provider').value;
    const model = container.querySelector('#cfg-model').value.trim();
    const endpoint = container.querySelector('#cfg-endpoint').value.trim();
    const persist = container.querySelector('#cfg-persist').checked;
    const key = container.querySelector('#cfg-apikey').value.trim();

    updateAgentConfig({ name, persona, systemPrompt, provider, model, endpoint });
    if (provider !== 'local' && provider !== 'ollama') {
      setApiKey(key, persist);
    }
    toast(`${name} configuration saved!`);
    renderAiStudioView(container, { toast, getActiveContext });
  });

  container.querySelector('#ck-add').addEventListener('click', () => {
    const topic = container.querySelector('#ck-topic').value;
    const content = container.querySelector('#ck-content').value;
    if (!topic.trim() || !content.trim()) {
      toast('Enter both topic and content', true);
      return;
    }
    addCustomKnowledge(topic, content);
    toast('Custom knowledge added! Badge unlocked soon.');
    renderAiStudioView(container, { toast, getActiveContext });
  });

  container.querySelectorAll('[data-del-ck]').forEach((btn) => {
    btn.addEventListener('click', () => {
      removeCustomKnowledge(btn.dataset.delCk);
      renderAiStudioView(container, { toast, getActiveContext });
    });
  });
}

function appendChatBubble(parent, role, label, content, source) {
  const div = document.createElement('div');
  div.className = `chat-msg ${role}`;
  div.innerHTML = `<span class="msg-role">${escapeHtml(label)}${source ? ` • ${escapeHtml(source)}` : ''}</span><div>${renderSafeMarkdown(content)}</div>`;
  parent.appendChild(div);
}
