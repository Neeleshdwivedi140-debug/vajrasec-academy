import { SITE_CONFIG } from '../config/siteConfig.js';
import { getState, updateProfile, exportStateJson, resetAllData } from '../utils/store.js';
import { escapeHtml, downloadTextFile } from '../utils/security.js';
import { icon } from '../utils/icons.js';

export function renderLegalDeployView(container, { toast }) {
  const st = getState();
  const owner = st.profile.ownerDisplayName || SITE_CONFIG.ownerName;

  container.innerHTML = `
    <div class="page-wrap">
      <div class="page-header">
        <div>
          <span class="section-eyebrow">100% Ownership • Legal Compliance • ₹0 Hosting</span>
          <h1>Legal, Security & Free Deploy Hub</h1>
          <p>Everything is structured so <strong>you remain the sole owner</strong>, all content is 100% original & lawful, security headers are hardened, and hosting costs <strong>₹0 forever</strong>.</p>
        </div>
      </div>

      <!-- Free Hosting Options -->
      <div class="three-col-grid" style="margin-bottom:22px;">
        <div class="surface-card">
          <span class="tag tag-emerald">Recommended • ₹0 Forever</span>
          <h3 style="margin:10px 0 6px;">GitHub Pages</h3>
          <p style="font-size:0.86rem;color:var(--text-secondary);margin-bottom:10px;">
            Auto-deploy workflow is already included at <code>.github/workflows/deploy.yml</code>. Push to your own GitHub repo and enable <em>Settings → Pages → GitHub Actions</em>.
          </p>
          <div class="tag tag-cyan">Free HTTPS + Custom Domain</div>
        </div>
        <div class="surface-card">
          <span class="tag tag-emerald">₹0 Free Hobby Tier</span>
          <h3 style="margin:10px 0 6px;">Vercel / Cloudflare Pages</h3>
          <p style="font-size:0.86rem;color:var(--text-secondary);margin-bottom:10px;">
            Connect your GitHub repository directly. <code>vercel.json</code> ships preconfigured with strict HTTP security headers (HSTS, X-Frame-Options, Referrer-Policy, CSP).
          </p>
          <div class="tag tag-cyan">Global Edge CDN</div>
        </div>
        <div class="surface-card">
          <span class="tag tag-emerald">₹0 Free Starter</span>
          <h3 style="margin:10px 0 6px;">Netlify</h3>
          <p style="font-size:0.86rem;color:var(--text-secondary);margin-bottom:10px;">
            Drag-and-drop your built <code>dist/</code> folder or connect GitHub. Preconfigured with <code>netlify.toml</code> for instant secure static hosting.
          </p>
          <div class="tag tag-cyan">Zero Credit Card Needed</div>
        </div>
      </div>

      <div class="two-col-grid" style="margin-bottom:22px;">
        <!-- Ownership Control -->
        <div class="surface-card">
          <h3 style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
            ${icon('award', 18)} Sole Ownership & Branding
          </h3>
          <p style="font-size:0.86rem;color:var(--text-secondary);margin-bottom:12px;">
            Preview your legal copyright attribution live here. To bake it permanently into your deployed site, edit <code>ownerName</code> in <code>src/config/siteConfig.js</code> and <code>LICENSE</code>.
          </p>
          <div class="field-group">
            <label>Owner / Creator Name</label>
            <input id="owner-name-input" class="input" value="${escapeHtml(owner)}" />
          </div>
          <button id="save-owner-btn" class="btn btn-primary btn-sm">Update Attribution Preview</button>
          <div style="margin-top:14px;padding:12px;background:var(--bg-terminal);border:1px solid var(--border-subtle);border-radius:8px;font-family:var(--font-mono);font-size:0.78rem;color:var(--text-secondary);">
            © ${SITE_CONFIG.copyrightYear} ${escapeHtml(owner)}. All rights reserved under MIT License.<br/>
            No third-party copyrighted courseware copied — 100% original educational material.
          </div>
        </div>

        <!-- Active Security Scorecard -->
        <div class="surface-card">
          <h3 style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
            ${icon('shieldCheck', 18)} Built-In Security Audit Scorecard
          </h3>
          <ul class="md-ul" style="font-size:0.86rem;color:var(--text-secondary);padding-left:18px;display:flex;flex-direction:column;gap:7px;">
            <li><strong style="color:var(--accent-emerald-text);">PASS</strong> — Strict <code>Content-Security-Policy</code> blocks unauthorized scripts, objects & origins.</li>
            <li><strong style="color:var(--accent-emerald-text);">PASS</strong> — Zero <code>eval()</code>, zero unsafe HTML injection (all AI/user text escaped first).</li>
            <li><strong style="color:var(--accent-emerald-text);">PASS</strong> — Zero backend database = zero SQLi / auth-breach / server-RCE attack surface.</li>
            <li><strong style="color:var(--accent-emerald-text);">PASS</strong> — Zero hidden trackers, analytics cookies, or third-party data harvesting.</li>
            <li><strong style="color:var(--accent-emerald-text);">PASS</strong> — Optional BYOK API keys stay strictly inside YOUR browser (never logged or exported).</li>
            <li><strong style="color:var(--accent-emerald-text);">PASS</strong> — Labs run inside an isolated mock client-side simulator (no real-world scanning).</li>
          </ul>
        </div>
      </div>

      <!-- Legal Disclaimer & Privacy -->
      <div class="two-col-grid">
        <div class="surface-card">
          <h3 style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
            ${icon('scale', 18)} Legal & Ethical Use Disclaimer
          </h3>
          <p style="font-size:0.87rem;color:var(--text-secondary);line-height:1.68;margin-bottom:10px;">
            ${escapeHtml(SITE_CONFIG.jurisdictionNote)}
          </p>
          <p style="font-size:0.85rem;color:var(--text-secondary);line-height:1.65;">
            All labs, mock target IPs (RFC 5737 / private <code>10.10.14.x</code>), flags (<code>CVA{...}</code>), and explanations on <strong>${escapeHtml(SITE_CONFIG.brandName)}</strong> are 100% original and provided strictly for defensive awareness and lawful training. Users must never apply offensive techniques against any system without explicit written authorization.
          </p>
        </div>

        <div class="surface-card">
          <h3 style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
            ${icon('lock', 18)} Privacy Policy & Data Control
          </h3>
          <p style="font-size:0.87rem;color:var(--text-secondary);line-height:1.68;margin-bottom:14px;">
            This platform collects <strong>zero personal data on any remote server</strong>. Your XP, completed rooms, flags, badges, and AI customization live solely inside your browser's <code>localStorage</code>.
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            <button id="legal-export-btn" class="btn btn-secondary btn-sm">${icon('download', 14)} Export My Data (JSON)</button>
            <button id="legal-reset-btn" class="btn btn-danger btn-sm">${icon('rotateCcw', 14)} Erase All Local Data</button>
          </div>
        </div>
      </div>

      <!-- Exact Deploy Commands -->
      <div class="surface-card" style="margin-top:22px;">
        <h3 style="margin-bottom:10px;">Step-by-Step ₹0 Deploy Commands (Your GitHub Account)</h3>
        <div class="md-code-wrap">
          <span class="md-code-lang">bash</span>
          <pre><code># 1. Initialize & commit to your own GitHub repo
git init
git add .
git commit -m "Initial launch: VajraSec Academy 3D"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/vajrasec-academy.git
git push -u origin main

# 2. On GitHub: Settings -> Pages -> Source: "GitHub Actions"
# Your live free HTTPS URL will be:
# https://YOUR_USERNAME.github.io/vajrasec-academy/</code></pre>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#save-owner-btn').addEventListener('click', () => {
    const val = container.querySelector('#owner-name-input').value.trim() || SITE_CONFIG.ownerName;
    updateProfile({ ownerDisplayName: val });
    toast('Owner attribution updated!');
    renderLegalDeployView(container, { toast });
  });

  container.querySelector('#legal-export-btn').addEventListener('click', () => {
    downloadTextFile('vajrasec-my-data-backup.json', exportStateJson());
    toast('Local backup exported (API keys stripped)');
  });

  container.querySelector('#legal-reset-btn').addEventListener('click', () => {
    if (confirm('Erase all local progress, flags, AI config, and chat history?')) {
      resetAllData();
      toast('All local data erased');
      renderLegalDeployView(container, { toast });
    }
  });
}
