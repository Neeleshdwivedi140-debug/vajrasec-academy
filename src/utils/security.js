/**
 * Security utilities — strict XSS prevention, safe URL validation,
 * and safe structured markdown formatting without raw untrusted HTML.
 */

const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '`': '&#96;',
};

export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"'`]/g, (ch) => HTML_ESCAPE_MAP[ch]);
}

export function sanitizeUrl(url) {
  if (!url) return '#';
  const trimmed = String(url).trim();
  if (trimmed.startsWith('#') || trimmed.startsWith('/') || trimmed.startsWith('./')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return '#';
  }
  return '#';
}

export function safeJsonParse(raw, fallback = null) {
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Safely renders a small markdown subset (code blocks, inline code, bold, lists, headings)
 * by escaping ALL HTML first so XSS payloads can never execute.
 */
export function formatInlineSafe(rawText) {
  return escapeHtml(rawText)
    .replace(/&#96;((?:(?!&#96;)[\s\S])+)&#96;/g, '<code class="inline-code">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

export function renderSafeMarkdown(text) {
  if (!text) return '';
  const codeBlocks = [];
  const rawWithPlaceholders = String(text).replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const idx = codeBlocks.length;
    codeBlocks.push({ lang: escapeHtml(lang || 'text'), code: escapeHtml(code.replace(/\n$/, '')) });
    return `@@CODEBLOCK_${idx}@@`;
  });

  const lines = escapeHtml(rawWithPlaceholders).split('\n');
  const out = [];
  let inList = false;

  const formatInline = (line) =>
    line
      .replace(/&#96;((?:(?!&#96;)[\s\S])+)&#96;/g, '<code class="inline-code">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>');

  for (const line of lines) {
    const codeMatch = line.match(/^@@CODEBLOCK_(\d+)@@$/);
    if (codeMatch) {
      if (inList) {
        out.push('</ul>');
        inList = false;
      }
      const blk = codeBlocks[Number(codeMatch[1])];
      out.push(
        `<div class="md-code-wrap"><span class="md-code-lang">${blk.lang}</span><pre><code>${blk.code}</code></pre></div>`
      );
      continue;
    }

    if (/^###\s+/.test(line)) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<h4 class="md-h4">${formatInline(line.replace(/^###\s+/, ''))}</h4>`);
    } else if (/^##\s+/.test(line)) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<h3 class="md-h3">${formatInline(line.replace(/^##\s+/, ''))}</h3>`);
    } else if (/^[-*]\s+/.test(line)) {
      if (!inList) { out.push('<ul class="md-ul">'); inList = true; }
      out.push(`<li>${formatInline(line.replace(/^[-*]\s+/, ''))}</li>`);
    } else if (/^\d+\.\s+/.test(line)) {
      if (!inList) { out.push('<ul class="md-ul md-ol">'); inList = true; }
      out.push(`<li>${formatInline(line.replace(/^\d+\.\s+/, ''))}</li>`);
    } else if (line.trim() === '') {
      if (inList) { out.push('</ul>'); inList = false; }
    } else {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<p class="md-p">${formatInline(line)}</p>`);
    }
  }
  if (inList) out.push('</ul>');
  return out.join('');
}

export function validateEndpointUrl(url) {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    const allowedHosts = [
      'generativelanguage.googleapis.com',
      'api.groq.com',
      'openrouter.ai',
      'localhost',
      '127.0.0.1',
    ];
    return (
      (parsed.protocol === 'https:' || parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') &&
      allowedHosts.includes(parsed.hostname)
    );
  } catch {
    return false;
  }
}

export function downloadTextFile(filename, content, mime = 'application/json') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
