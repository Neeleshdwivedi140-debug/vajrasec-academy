import { escapeHtml } from '../utils/security.js';
import { icon } from '../utils/icons.js';

let activeToolTab = 'encoder';

export function renderToolkitView(container, { toast }) {
  const tabs = [
    { id: 'encoder', label: 'Encoder / Decoder', ic: 'fileCode' },
    { id: 'jwt', label: 'JWT Auditor', ic: 'keyRound' },
    { id: 'cidr', label: 'CIDR Calculator', ic: 'network' },
    { id: 'hash', label: 'Hash Generator', ic: 'lock' },
    { id: 'password', label: 'Password Entropy', ic: 'shieldCheck' },
    { id: 'cvss', label: 'CVSS Risk Score', ic: 'activity' },
    { id: 'logs', label: 'Log / IOC Analyzer', ic: 'search' },
  ];

  container.innerHTML = `
    <div class="page-wrap">
      <div class="page-header">
        <div>
          <span class="section-eyebrow">100% Browser-Native • Zero Server Uploads</span>
          <h1>Interactive Security Toolkit</h1>
          <p>Every utility runs locally inside your browser using native Web APIs. Your logs, tokens, and hashes never leave your device.</p>
        </div>
      </div>

      <div class="toolkit-tabs">
        ${tabs
          .map(
            (t) => `
          <button class="filter-chip ${activeToolTab === t.id ? 'active' : ''}" data-tool-tab="${t.id}">
            ${icon(t.ic, 14)} ${t.label}
          </button>`
          )
          .join('')}
      </div>

      <div id="tool-panel-body" class="tool-panel"></div>
    </div>
  `;

  container.querySelectorAll('[data-tool-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeToolTab = btn.dataset.toolTab;
      renderToolkitView(container, { toast });
    });
  });

  const body = container.querySelector('#tool-panel-body');
  if (activeToolTab === 'encoder') mountEncoder(body, toast);
  else if (activeToolTab === 'jwt') mountJwtAuditor(body);
  else if (activeToolTab === 'cidr') mountCidrCalc(body);
  else if (activeToolTab === 'hash') mountHashGen(body, toast);
  else if (activeToolTab === 'password') mountPasswordAnalyzer(body);
  else if (activeToolTab === 'cvss') mountCvssCalc(body);
  else if (activeToolTab === 'logs') mountLogAnalyzer(body);
}

function rot13(s) {
  return s.replace(/[a-zA-Z]/g, (c) => {
    const base = c <= 'Z' ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
  });
}

function mountEncoder(el, toast) {
  el.innerHTML = `
    <h3>Multi-Format Encoder / Decoder</h3>
    <p style="color:var(--text-secondary);font-size:0.88rem;margin-top:4px;">Test Base64, URL, Hex, Binary, and ROT13 conversions. Remember: encoding provides <strong>zero</strong> confidentiality!</p>
    <div class="tool-two-col">
      <div>
        <label class="field-help" style="display:block;margin-bottom:6px;">INPUT</label>
        <textarea id="enc-in" class="textarea input-mono" rows="5">Q1ZBe2VuY29kaW5nX2lzX25vdF9lbmNyeXB0aW9ufQ==</textarea>
      </div>
      <div>
        <label class="field-help" style="display:block;margin-bottom:6px;">OUTPUT</label>
        <textarea id="enc-out" class="textarea input-mono" rows="5" readonly></textarea>
      </div>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;">
      <button class="btn btn-primary btn-sm" data-op="b64d">Base64 Decode</button>
      <button class="btn btn-secondary btn-sm" data-op="b64e">Base64 Encode</button>
      <button class="btn btn-secondary btn-sm" data-op="urle">URL Encode</button>
      <button class="btn btn-secondary btn-sm" data-op="urld">URL Decode</button>
      <button class="btn btn-secondary btn-sm" data-op="hexe">Text → Hex</button>
      <button class="btn btn-secondary btn-sm" data-op="hexd">Hex → Text</button>
      <button class="btn btn-secondary btn-sm" data-op="bin">Text → Binary</button>
      <button class="btn btn-secondary btn-sm" data-op="rot13">ROT13</button>
      <button class="btn btn-ghost btn-sm" id="enc-copy">${icon('copy', 14)} Copy Output</button>
    </div>
  `;
  const inp = el.querySelector('#enc-in');
  const out = el.querySelector('#enc-out');
  const run = (op) => {
    try {
      const v = inp.value;
      if (op === 'b64e') out.value = btoa(unescape(encodeURIComponent(v)));
      else if (op === 'b64d') out.value = decodeURIComponent(escape(atob(v.trim())));
      else if (op === 'urle') out.value = encodeURIComponent(v);
      else if (op === 'urld') out.value = decodeURIComponent(v);
      else if (op === 'hexe')
        out.value = Array.from(new TextEncoder().encode(v)).map((b) => b.toString(16).padStart(2, '0')).join(' ');
      else if (op === 'hexd') {
        const clean = v.replace(/\s+/g, '');
        const bytes = clean.match(/.{1,2}/g)?.map((h) => parseInt(h, 16)) || [];
        out.value = new TextDecoder().decode(new Uint8Array(bytes));
      } else if (op === 'bin')
        out.value = Array.from(new TextEncoder().encode(v)).map((b) => b.toString(2).padStart(8, '0')).join(' ');
      else if (op === 'rot13') out.value = rot13(v);
    } catch {
      out.value = 'Error: Invalid input format for selected operation.';
    }
  };
  el.querySelectorAll('[data-op]').forEach((b) => b.addEventListener('click', () => run(b.dataset.op)));
  el.querySelector('#enc-copy').addEventListener('click', () => {
    navigator.clipboard?.writeText(out.value);
    toast('Output copied to clipboard');
  });
  run('b64d');
}

function mountJwtAuditor(el) {
  const sample =
    'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJkZW1vX3VzZXIiLCJyb2xlIjoidXNlciIsImZsYWciOiJDVkF7and0X3BheWxvYWRzX2FyZV9ub3RfZW5jcnlwdGVkfSJ9.';
  el.innerHTML = `
    <h3>JWT Inspector & Security Auditor</h3>
    <p style="color:var(--text-secondary);font-size:0.88rem;margin-top:4px;">Paste any JWT to inspect header & payload safely offline and flag common misconfigurations.</p>
    <textarea id="jwt-in" class="textarea input-mono" rows="3" style="margin-top:12px;">${sample}</textarea>
    <div id="jwt-alerts" style="margin-top:12px;"></div>
    <div class="tool-two-col">
      <div class="md-code-wrap"><span class="md-code-lang">HEADER</span><pre><code id="jwt-hdr"></code></pre></div>
      <div class="md-code-wrap"><span class="md-code-lang">PAYLOAD</span><pre><code id="jwt-pay"></code></pre></div>
    </div>
  `;
  const b64urlDecode = (str) => {
    const padded = str.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(str.length / 4) * 4, '=');
    return decodeURIComponent(escape(atob(padded)));
  };
  const inspect = () => {
    const raw = el.querySelector('#jwt-in').value.trim();
    const parts = raw.split('.');
    const alerts = el.querySelector('#jwt-alerts');
    const hdrEl = el.querySelector('#jwt-hdr');
    const payEl = el.querySelector('#jwt-pay');
    if (parts.length < 2) {
      hdrEl.textContent = 'Invalid JWT structure (expected header.payload.signature)';
      payEl.textContent = '';
      alerts.innerHTML = '';
      return;
    }
    try {
      const hdr = JSON.parse(b64urlDecode(parts[0]));
      const pay = JSON.parse(b64urlDecode(parts[1]));
      hdrEl.textContent = JSON.stringify(hdr, null, 2);
      payEl.textContent = JSON.stringify(pay, null, 2);
      const findings = [];
      if (String(hdr.alg).toLowerCase() === 'none') {
        findings.push('<span class="tag tag-coral">CRITICAL: alg is "none" — unsigned token bypass risk!</span>');
      } else if (String(hdr.alg).startsWith('HS')) {
        findings.push('<span class="tag tag-amber">WARN: Symmetric HMAC (' + escapeHtml(hdr.alg) + ') — ensure >=256-bit secret.</span>');
      } else {
        findings.push('<span class="tag tag-emerald">OK: Asymmetric algorithm (' + escapeHtml(hdr.alg) + ')</span>');
      }
      if (!pay.exp) findings.push('<span class="tag tag-amber">WARN: Missing "exp" expiration claim</span>');
      if (!parts[2]) findings.push('<span class="tag tag-coral">CRITICAL: Signature segment is empty!</span>');
      const sensitive = Object.keys(pay).filter((k) => /pass|secret|key|flag|ssn|token/i.test(k));
      if (sensitive.length) {
        findings.push(`<span class="tag tag-coral">SENSITIVE CLAIM: ${escapeHtml(sensitive.join(', '))} exposed in cleartext Base64!</span>`);
      }
      alerts.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:8px;">${findings.join('')}</div>`;
    } catch {
      hdrEl.textContent = 'Unable to decode Base64URL JSON segments.';
      payEl.textContent = '';
      alerts.innerHTML = '';
    }
  };
  el.querySelector('#jwt-in').addEventListener('input', inspect);
  inspect();
}

function mountCidrCalc(el) {
  el.innerHTML = `
    <h3>IPv4 CIDR & Subnet Calculator</h3>
    <p style="color:var(--text-secondary);font-size:0.88rem;margin-top:4px;">Calculate subnet mask, network address, broadcast address, and usable hosts instantly.</p>
    <div style="display:flex;gap:10px;margin-top:14px;max-width:420px;">
      <input id="cidr-in" class="input input-mono" value="10.10.14.20/24" placeholder="e.g. 192.168.1.10/26" />
      <button id="cidr-btn" class="btn btn-primary btn-sm">Calculate</button>
    </div>
    <div id="cidr-res" class="result-kv-grid"></div>
  `;
  const ipToInt = (ip) => ip.split('.').reduce((acc, o) => ((acc << 8) + Number(o)) >>> 0, 0);
  const intToIp = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
  const calc = () => {
    const val = el.querySelector('#cidr-in').value.trim();
    const m = val.match(/^(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})\/(\d{1,2})$/);
    const res = el.querySelector('#cidr-res');
    if (!m || Number(m[2]) > 32 || m[1].split('.').some((o) => Number(o) > 255)) {
      res.innerHTML = '<p style="color:#fda4af;">Enter a valid IPv4 CIDR like 10.10.14.0/24</p>';
      return;
    }
    const prefix = Number(m[2]);
    const ipInt = ipToInt(m[1]);
    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    const net = (ipInt & mask) >>> 0;
    const bcast = (net | (~mask >>> 0)) >>> 0;
    const total = Math.pow(2, 32 - prefix);
    const usable = prefix >= 31 ? total : total - 2;
    const first = prefix >= 31 ? net : (net + 1) >>> 0;
    const last = prefix >= 31 ? bcast : (bcast - 1) >>> 0;
    res.innerHTML = `
      <div class="kv-box"><span>Network Address</span><strong>${intToIp(net)}/${prefix}</strong></div>
      <div class="kv-box"><span>Subnet Mask</span><strong>${intToIp(mask)}</strong></div>
      <div class="kv-box"><span>Broadcast Address</span><strong>${intToIp(bcast)}</strong></div>
      <div class="kv-box"><span>First Usable IP</span><strong>${intToIp(first)}</strong></div>
      <div class="kv-box"><span>Last Usable IP</span><strong>${intToIp(last)}</strong></div>
      <div class="kv-box"><span>Usable Hosts</span><strong>${usable.toLocaleString()} / ${total.toLocaleString()}</strong></div>
    `;
  };
  el.querySelector('#cidr-btn').addEventListener('click', calc);
  el.querySelector('#cidr-in').addEventListener('input', calc);
  calc();
}

function mountHashGen(el, toast) {
  el.innerHTML = `
    <h3>Real Cryptographic Hash Generator (Web Crypto API)</h3>
    <p style="color:var(--text-secondary);font-size:0.88rem;margin-top:4px;">Generate authentic SHA-1, SHA-256, SHA-384, and SHA-512 integrity digests locally.</p>
    <input id="hash-in" class="input input-mono" style="margin-top:12px;" value="VajraSec Academy" />
    <div id="hash-out" style="display:flex;flex-direction:column;gap:10px;margin-top:14px;"></div>
  `;
  const run = async () => {
    const text = el.querySelector('#hash-in').value;
    const bytes = new TextEncoder().encode(text);
    const algos = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'];
    const out = el.querySelector('#hash-out');
    const rows = [];
    for (const algo of algos) {
      try {
        const digest = await crypto.subtle.digest(algo, bytes);
        const hex = Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
        rows.push(`
          <div class="kv-box" style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
            <div style="min-width:0;">
              <span>${algo} ${algo === 'SHA-1' ? '(Legacy — avoid for new security)' : '(Recommended Integrity Digest)'}</span>
              <strong style="font-size:0.8rem;">${hex}</strong>
            </div>
            <button class="btn btn-ghost btn-xs" data-copy-hash="${hex}">${icon('copy', 13)}</button>
          </div>
        `);
      } catch {}
    }
    out.innerHTML = rows.join('');
    out.querySelectorAll('[data-copy-hash]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigator.clipboard?.writeText(btn.dataset.copyHash);
        toast('Hash copied');
      });
    });
  };
  el.querySelector('#hash-in').addEventListener('input', run);
  run();
}

function mountPasswordAnalyzer(el) {
  el.innerHTML = `
    <h3>Password Strength & Entropy Analyzer</h3>
    <p style="color:var(--text-secondary);font-size:0.88rem;margin-top:4px;">Evaluated strictly in your browser memory — never transmitted or saved.</p>
    <input id="pw-in" type="text" class="input input-mono" style="margin-top:12px;" placeholder="Type a sample passphrase to test..." value="Correct-Horse-Vajra-2026!" />
    <div class="progress-track" style="margin-top:14px;height:10px;"><div id="pw-bar" class="progress-fill" style="width:0%"></div></div>
    <div id="pw-stats" class="result-kv-grid"></div>
    <div id="pw-tips" style="margin-top:14px;font-size:0.86rem;color:var(--text-secondary);"></div>
  `;
  const analyze = () => {
    const pw = el.querySelector('#pw-in').value;
    let pool = 0;
    if (/[a-z]/.test(pw)) pool += 26;
    if (/[A-Z]/.test(pw)) pool += 26;
    if (/[0-9]/.test(pw)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(pw)) pool += 33;
    const entropy = pw.length && pool ? Math.round(pw.length * Math.log2(pool)) : 0;
    let verdict = 'Very Weak';
    let color = '#f43f5e';
    if (entropy >= 90) { verdict = 'Fortress Grade'; color = '#10d98e'; }
    else if (entropy >= 65) { verdict = 'Strong'; color = '#38bdf8'; }
    else if (entropy >= 45) { verdict = 'Moderate'; color = '#f59e0b'; }
    const bar = el.querySelector('#pw-bar');
    bar.style.width = `${Math.min(100, entropy)}%`;
    bar.style.background = color;
    const secs = entropy ? Math.pow(2, entropy) / 1e10 : 0;
    const crackText =
      secs > 3.15e10 ? 'Centuries+' : secs > 3.15e7 ? `${Math.round(secs / 3.15e7)} years` : secs > 86400 ? `${Math.round(secs / 86400)} days` : secs > 60 ? `${Math.round(secs / 60)} min` : 'Seconds';
    el.querySelector('#pw-stats').innerHTML = `
      <div class="kv-box"><span>Entropy Bits</span><strong>${entropy} bits</strong></div>
      <div class="kv-box"><span>Rating</span><strong style="color:${color}">${verdict}</strong></div>
      <div class="kv-box"><span>Est. GPU Crack Time (10B/s)</span><strong>${crackText}</strong></div>
    `;
    const tips = [];
    if (pw.length < 14) tips.push('Aim for at least 14–16 characters (passphrases beat short complex words).');
    if (pool < 62) tips.push('Mix uppercase, lowercase, digits, and symbols.');
    if (/(123|password|admin|qwerty)/i.test(pw)) tips.push('Avoid common dictionary patterns or keyboard walks.');
    if (!tips.length) tips.push('Great entropy! Always pair strong unique passwords with MFA / Passkeys.');
    el.querySelector('#pw-tips').innerHTML = tips.map((t) => `• ${escapeHtml(t)}`).join('<br>');
  };
  el.querySelector('#pw-in').addEventListener('input', analyze);
  analyze();
}

function mountCvssCalc(el) {
  el.innerHTML = `
    <h3>CVSS Risk Severity Estimator</h3>
    <p style="color:var(--text-secondary);font-size:0.88rem;margin-top:4px;">Estimate vulnerability priority quickly for pentest reports and triage playbooks.</p>
    <div class="tool-two-col" style="margin-top:14px;">
      <div class="field-group"><label>Attack Vector</label>
        <select id="cvss-av" class="select"><option value="0.85">Network (Remote)</option><option value="0.62">Adjacent</option><option value="0.55">Local</option><option value="0.2">Physical</option></select>
      </div>
      <div class="field-group"><label>Attack Complexity</label>
        <select id="cvss-ac" class="select"><option value="0.77">Low</option><option value="0.44">High</option></select>
      </div>
      <div class="field-group"><label>Privileges Required</label>
        <select id="cvss-pr" class="select"><option value="0.85">None</option><option value="0.62">Low</option><option value="0.27">High</option></select>
      </div>
      <div class="field-group"><label>User Interaction</label>
        <select id="cvss-ui" class="select"><option value="0.85">None</option><option value="0.62">Required</option></select>
      </div>
      <div class="field-group"><label>Confidentiality Impact</label>
        <select id="cvss-c" class="select"><option value="0.56">High</option><option value="0.22">Low</option><option value="0">None</option></select>
      </div>
      <div class="field-group"><label>Integrity + Availability Impact</label>
        <select id="cvss-ia" class="select"><option value="0.56">High / High</option><option value="0.39">Mixed High/Low</option><option value="0.22">Low / Low</option><option value="0">None</option></select>
      </div>
    </div>
    <div id="cvss-out" class="result-kv-grid"></div>
  `;
  const calc = () => {
    const av = Number(el.querySelector('#cvss-av').value);
    const ac = Number(el.querySelector('#cvss-ac').value);
    const pr = Number(el.querySelector('#cvss-pr').value);
    const ui = Number(el.querySelector('#cvss-ui').value);
    const c = Number(el.querySelector('#cvss-c').value);
    const ia = Number(el.querySelector('#cvss-ia').value);
    const iss = 1 - (1 - c) * (1 - ia) * (1 - ia * 0.85);
    const impact = 6.42 * iss;
    const exploit = 8.22 * av * ac * pr * ui;
    const score = impact <= 0 ? 0 : Math.min(10, Math.round((impact + exploit) * 10) / 10);
    const label = score >= 9 ? 'Critical' : score >= 7 ? 'High' : score >= 4 ? 'Medium' : score > 0 ? 'Low' : 'None';
    const col = score >= 9 ? '#f43f5e' : score >= 7 ? '#fb7185' : score >= 4 ? '#f59e0b' : '#10d98e';
    el.querySelector('#cvss-out').innerHTML = `
      <div class="kv-box"><span>Estimated Base Score</span><strong style="color:${col};font-size:1.3rem;">${score.toFixed(1)} / 10</strong></div>
      <div class="kv-box"><span>Severity Tier</span><strong style="color:${col};">${label}</strong></div>
      <div class="kv-box"><span>Triage SLA Guide</span><strong>${score >= 9 ? '24h Emergency' : score >= 7 ? '7 Days' : score >= 4 ? '30 Days' : 'Next Cycle'}</strong></div>
    `;
  };
  el.querySelectorAll('select').forEach((s) => s.addEventListener('change', calc));
  calc();
}

function mountLogAnalyzer(el) {
  const sampleLogs = `Dec 27 09:11:02 sshd: Failed password for root from 203.0.113.77 port 54120
198.51.100.14 - "GET /search?q=<script>alert(1)</script> HTTP/1.1" 400
203.0.113.77 - "GET /item?id=1 UNION SELECT password FROM users HTTP/1.1" 500
203.0.113.77 - "GET /../../etc/passwd HTTP/1.1" 403
Alert hash: 44d88612fea8a8f36de82e1278abb02f contact admin@example.org`;
  el.innerHTML = `
    <h3>Log Analyzer & IOC Extractor</h3>
    <p style="color:var(--text-secondary);font-size:0.88rem;margin-top:4px;">Paste raw auth, Nginx, or SIEM logs to extract IPs, emails, MD5/SHA-256 hashes, and flag SQLi/XSS/LFI attack signatures.</p>
    <textarea id="log-in" class="textarea input-mono" rows="6" style="margin-top:12px;">${sampleLogs}</textarea>
    <div id="log-out" style="margin-top:14px;"></div>
  `;
  const parse = () => {
    const raw = el.querySelector('#log-in').value;
    const ips = [...new Set(raw.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g) || [])];
    const emails = [...new Set(raw.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [])];
    const hashes = [...new Set(raw.match(/\b[a-fA-F0-9]{32}\b|\b[a-fA-F0-9]{64}\b/g) || [])];
    const sigs = [];
    if (/union\s+select|or\s+1=1|sleep\(/i.test(raw)) sigs.push('Possible SQL Injection pattern');
    if (/<script|onerror=|javascript:/i.test(raw)) sigs.push('Possible XSS payload pattern');
    if (/\.\.\/\.\.|\/etc\/passwd/i.test(raw)) sigs.push('Possible Path Traversal / LFI attempt');
    if (/failed password/i.test(raw)) sigs.push('SSH authentication failure / brute-force indicator');

    el.querySelector('#log-out').innerHTML = `
      <div class="result-kv-grid">
        <div class="kv-box"><span>IPv4 IOCs (${ips.length})</span><strong>${escapeHtml(ips.join(', ') || 'None')}</strong></div>
        <div class="kv-box"><span>Hashes Found (${hashes.length})</span><strong style="font-size:0.78rem;">${escapeHtml(hashes.join(', ') || 'None')}</strong></div>
        <div class="kv-box"><span>Emails (${emails.length})</span><strong>${escapeHtml(emails.join(', ') || 'None')}</strong></div>
      </div>
      <div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:8px;">
        ${sigs.length
          ? sigs.map((s) => `<span class="tag tag-coral">${icon('alertTriangle', 12)} ${escapeHtml(s)}</span>`).join('')
          : '<span class="tag tag-emerald">No common attack signatures detected.</span>'}
      </div>
    `;
  };
  el.querySelector('#log-in').addEventListener('input', parse);
  parse();
}
