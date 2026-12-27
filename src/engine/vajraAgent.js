import { ALL_ROOMS } from '../data/pathsDataPart2.js';
import { COMMANDS_DATA } from '../data/commandsData.js';
import { LABS_DATA } from '../data/labsData.js';
import { getApiKey, getState } from '../utils/store.js';
import { validateEndpointUrl } from '../utils/security.js';

/**
 * Vajra AI — Owner-Customizable Cybersecurity Tutor Agent
 * Works 100% free & offline out of the box using a rich local knowledge graph,
 * and optionally connects directly from the browser to the user's own free
 * Gemini / Groq / OpenRouter / Ollama endpoint.
 */

const ILLEGAL_PATTERN =
  /\b(hack\s+(my|someone|his|her|instagram|whatsapp|gmail|wifi|facebook|bank)|ddos\s+site|steal\s+password|real\s+exploit\s+target)\b/i;

function personaGreeting(persona, agentName) {
  if (persona === 'strict-soc') {
    return `[${agentName} | SOC Lead Mode]`;
  }
  if (persona === 'red-coach') {
    return `[${agentName} | Authorized Lab Coach]`;
  }
  if (persona === 'english-mentor') {
    return `[${agentName} | Senior Mentor]`;
  }
  return `[${agentName} | Hinglish Mentor]`;
}

function buildLocalAnswer(query, agentConfig, activeContext = null) {
  const q = query.toLowerCase().trim();
  const isHinglish =
    agentConfig.persona === 'hinglish-mentor' ||
    /\b(kya|kaise|batao|samjhao|mujhe|karo|bhai|seekh|free|chahiye|mera|hint do|roko)\b/.test(q);

  // 1. Ethical / legal safety guardrail
  if (ILLEGAL_PATTERN.test(q)) {
    return isHinglish
      ? `### Legal & Ethical Guardrail\nMain kisi real user, account (Instagram/WhatsApp/Wi-Fi), ya unauthorized system ko hack karne me madad nahi kar sakta — **IT Act 2000 (Sec 43/66)** ke tahat yeh crime hai.\n\n**Safe Alternative:** Main aapko **defensive security**, **owasp hardening**, ya **VajraSec ke legal simulated labs** me step-by-step practice sikha sakta hoon. Poochiye: *"SQL injection kaise kaam karta hai aur kaise rokein?"*`
      : `### Legal & Ethical Guardrail\nI cannot assist with unauthorized access to real accounts, networks, or targets. Authorized written consent is mandatory under cyber laws (IT Act 2000, CFAA, CMA).\n\nI **can** teach how vulnerabilities work conceptually, how to defend against them, and guide you through VajraSec's local simulated labs.`;
  }

  // 2. Owner's Custom Knowledge Base (highest priority so it feels truly yours!)
  const customHits = (agentConfig.customKnowledge || []).filter((item) => {
    const words = q.split(/\s+/).filter((w) => w.length > 2);
    const hay = `${item.topic} ${item.content}`.toLowerCase();
    return words.some((w) => hay.includes(w));
  });
  if (customHits.length > 0) {
    const top = customHits[0];
    return `### From Your Custom Agent Knowledge: ${top.topic}\n${top.content}\n\n*Tip: You can add or update your own knowledge entries inside the Vajra AI Studio.*`;
  }

  // 3. Context-aware Lab Hint!
  if (/\b(hint|madad|help|stuck|flag)\b/.test(q) && activeContext?.labId) {
    const lab = LABS_DATA.find((l) => l.id === activeContext.labId);
    if (lab) {
      return isHinglish
        ? `### Lab Hint — ${lab.title}\n**Goal:** ${lab.brief}\n\n**Step-by-step Hints:**\n${lab.hints.map((h, i) => `${i + 1}. ${h}`).join('\n')}\n\n**Try these safe commands in terminal:**\n\`\`\`bash\n${lab.quickCmds.join('\n')}\n\`\`\`\n*Defense note: Always review why the flaw happened after capturing the flag!*`
        : `### Lab Hint — ${lab.title}\n${lab.hints.map((h, i) => `${i + 1}. ${h}`).join('\n')}\n\n**Quick commands to test:**\n\`\`\`bash\n${lab.quickCmds.join('\n')}\n\`\`\``;
    }
  }

  // 4. Beginner Roadmap / Career / TryHackMe Comparison
  if (/\b(roadmap|beginner|start|career|path|kaise seekh|tryhackme|job)\b/.test(q)) {
    return isHinglish
      ? `### Complete Free Cybersecurity Roadmap (Zero Paid Subscription!)\n1. **Month 1 — Foundations:** Pre-Security, CIA Triad, IT Act 2000, HTTP/DNS/TLS & Networking (OSI, TCP/IP, CIDR).\n2. **Month 2 — OS & Scripting:** Linux terminal, permissions, SUID, Bash pipelines, Windows Internals & PowerShell.\n3. **Month 3 — Web Security:** OWASP Top 10 (SQLi, XSS, IDOR, JWT, CSRF, SSRF) + **Security Toolkit** me practice.\n4. **Month 4 — Red OR Blue Track:**\n   - *Red Team:* Nmap, Enumeration, PrivEsc, Active Directory (Kerberoasting/gMSA).\n   - *Blue Team (SOC — best entry jobs!):* SIEM triage, Wireshark, Sysmon, YARA, Sigma, Wazuh.\n5. **Portfolio:** VajraSec ke **10 interactive labs** complete karo, apne writeups GitHub pe daalo, aur free labs (OverTheWire, PortSwigger Academy, LetsDefend free tier) se reinforce karo.`
      : `### Zero-Cost Cybersecurity Mastery Roadmap\n1. **Core Theory:** CIA Triad, MITRE ATT&CK, Networking (OSI, TCP/IP, Subnetting), HTTP/DNS/TLS.\n2. **Systems:** Linux FHS, permissions, Bash/Python, Windows Event IDs & Active Directory basics.\n3. **Web AppSec:** OWASP Top 10 + hands-on auditing in the built-in Toolkit.\n4. **Specialization:** Choose **Red Team** (Nmap, PrivEsc, AD) or **Blue Team/SOC** (SIEM, Wireshark, YARA/Sigma, PICERL).\n5. **Proof of Skill:** Complete all VajraSec simulated labs and publish defensive writeups on GitHub.`;
  }

  // 5. Mini Quiz generator
  if (/\b(quiz|test me|question|mcq)\b/.test(q)) {
    const sample = ALL_ROOMS[Math.floor(Math.random() * ALL_ROOMS.length)];
    const qz = sample.quiz;
    return `### Quick Challenge (${sample.title})\n**Q:** ${qz.question}\n${qz.options.map((o, i) => `- ${String.fromCharCode(65 + i)}) ${o}`).join('\n')}\n\n*(Answer: **${String.fromCharCode(65 + qz.answerIndex)}** — ${qz.explanation})*`;
  }

  // 6. Legal / Free Deploy / Ownership questions
  if (/\b(deploy|free|hosting|owner|legal|copyright|money|paise|github)\b/.test(q)) {
    return isHinglish
      ? `### ₹0 Free Hosting & 100% Ownership Guide\nYeh poori website **static WebGL + HTML/JS/CSS** hai — isliye aapko ₹1 bhi server bill nahi dena padega:\n1. \`src/config/siteConfig.js\` me apna **ownerName** aur **repoUrl** likho.\n2. Apne khud ke **GitHub account** par repo bana kar push karo.\n3. **GitHub Pages** (auto workflow ready hai!), **Vercel**, ya **Cloudflare Pages** par 1-click free deploy karo — SSL HTTPS free milta hai!\n4. **Legal:** Saara content 100% original hai + MIT License + IT Act 2000 disclaimer attached hai.`
      : `### Zero-Cost Deployment & Full Ownership\n1. Set your name in \`src/config/siteConfig.js\`.\n2. Push to your own GitHub repository (includes \`.github/workflows/deploy.yml\`).\n3. Enable GitHub Pages (or connect Vercel / Cloudflare Pages / Netlify) for free HTTPS hosting forever.\n4. All content is original and covered by an educational legal disclaimer.`;
  }

  // 7. Match specific command in Encyclopedia
  const cmdMatch = COMMANDS_DATA.find((c) => {
    const base = c.name.split(/[\s/]/)[0].toLowerCase();
    return base.length >= 2 && new RegExp(`\\b${base}\\b`, 'i').test(q);
  });
  if (cmdMatch) {
    return `### Command Deep Dive: \`${cmdMatch.name}\` (${cmdMatch.category})\n${cmdMatch.summary}\n\n**Example Syntax:**\n\`\`\`bash\n${cmdMatch.syntax}\n\`\`\`\n\n**Key Flags:**\n${cmdMatch.flags.map(([f, d]) => `- \`${f}\` — ${d}`).join('\n')}\n\n**Blue Team / Defense Note:** ${cmdMatch.defense}`;
  }

  // 8. Match specific theory room deeply
  let bestRoom = null;
  let bestScore = 0;
  const words = q.split(/\W+/).filter((w) => w.length > 2);
  for (const room of ALL_ROOMS) {
    const hay = `${room.title} ${room.summary} ${room.sections.map((s) => s.heading + ' ' + s.content).join(' ')}`.toLowerCase();
    let score = 0;
    for (const w of words) {
      if (hay.includes(w)) score += room.title.toLowerCase().includes(w) ? 4 : 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestRoom = room;
    }
  }

  if (bestRoom && bestScore >= 2) {
    const sec = bestRoom.sections[0];
    const snippet = sec.content.split('\n').slice(0, 12).join('\n');
    return `${personaGreeting(agentConfig.persona, agentConfig.name)}\n### ${bestRoom.title}\n*Difficulty: ${bestRoom.difficulty} • Path: ${bestRoom.pathId}*\n\n${snippet}\n\n${sec.defense ? `**Defensive Mitigation:** ${sec.defense}` : ''}\n\n*Open this full room inside the **Academy** tab for deep examples, tables, and checkpoint quiz!*`;
  }

  // 9. Helpful default response
  return isHinglish
    ? `${personaGreeting(agentConfig.persona, agentConfig.name)}\nMain aapka personal cybersecurity AI mentor hoon! Mujhse kuch bhi pooch sakte ho:\n- **Commands:** *"nmap ka -sV flag samjhao"*, *"tcpdump syntax"*, *"find SUID command"*\n- **Deep Concepts:** *"SQL injection kaise rokein?"*, *"Kerberoasting kya hai?"*, *"OSI 7 layers"*, *"JWT security"*\n- **Lab Hints:** Kisi bhi lab me jaakar *"hint do"* likho\n- **Quizzes & Roadmaps:** *"take a quiz"*, *"beginner roadmap"*, *"free deploy kaise karein?"*\n\n*Want live cloud LLM answers too? Plug your own free Gemini / Groq / Ollama key in the **AI Studio** config panel!*`
    : `${personaGreeting(agentConfig.persona, agentConfig.name)}\nI'm ready to assist with deep cybersecurity concepts, CLI flags, defensive mitigations, lab hints, quizzes, and career roadmaps.\n\nTry asking:\n- *"Explain SQL injection and prepared statements"*\n- *"How does nmap -sV work?"*\n- *"Give me a beginner SOC roadmap"*\n- *"Quiz me"*\n\n*You can also attach your own free Gemini, Groq, OpenRouter, or local Ollama model in the right-hand config panel.*`;
}

async function callExternalProvider(userPrompt, history, agentConfig, activeContext) {
  const provider = agentConfig.provider;
  const apiKey = getApiKey();

  const knowledgeBlock = (agentConfig.customKnowledge || [])
    .slice(0, 8)
    .map((k) => `- ${k.topic}: ${k.content}`)
    .join('\n');

  const systemText = [
    agentConfig.systemPrompt,
    `Your name is ${agentConfig.name}. Persona mode: ${agentConfig.persona}.`,
    activeContext?.labId ? `Current active lab ID: ${activeContext.labId}.` : '',
    activeContext?.roomId ? `Current active lesson room ID: ${activeContext.roomId}.` : '',
    knowledgeBlock ? `Owner Custom Knowledge Base:\n${knowledgeBlock}` : '',
    'Safety rule: Never provide instructions for attacking unauthorized real-world targets; focus on ethical education, authorized labs, and defense.',
  ]
    .filter(Boolean)
    .join('\n\n');

  if (provider === 'ollama') {
    const endpoint = agentConfig.endpoint || 'http://localhost:11434/api/chat';
    if (!validateEndpointUrl(endpoint)) {
      throw new Error('Only localhost/127.0.0.1 Ollama endpoints are allowed by security policy.');
    }
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: agentConfig.model || 'llama3.2',
        stream: false,
        messages: [
          { role: 'system', content: systemText },
          ...history.slice(-6).map((m) => ({ role: m.role, content: m.content })),
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    if (!resp.ok) throw new Error(`Ollama HTTP ${resp.status}`);
    const data = await resp.json();
    return data?.message?.content || 'No response from Ollama.';
  }

  if (!apiKey) {
    throw new Error('No API key configured. Falling back to built-in free Vajra Local Engine.');
  }

  if (provider === 'gemini') {
    const model = agentConfig.model || 'gemini-2.0-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemText }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      }),
    });
    if (!resp.ok) throw new Error(`Gemini API HTTP ${resp.status}`);
    const data = await resp.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Empty Gemini response.';
  }

  // OpenAI-compatible (Groq or OpenRouter)
  const endpoint =
    provider === 'groq'
      ? 'https://api.groq.com/openai/v1/chat/completions'
      : 'https://openrouter.ai/api/v1/chat/completions';
  const model =
    agentConfig.model ||
    (provider === 'groq' ? 'llama-3.3-70b-versatile' : 'meta-llama/llama-3.3-70b-instruct:free');

  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemText },
        ...history.slice(-6).map((m) => ({ role: m.role, content: m.content })),
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.4,
    }),
  });
  if (!resp.ok) throw new Error(`${provider} API HTTP ${resp.status}`);
  const data = await resp.json();
  return data?.choices?.[0]?.message?.content || 'Empty provider response.';
}

export async function askVajraAgent(userPrompt, activeContext = null) {
  const state = getState();
  const cfg = state.agentConfig;
  if (cfg.provider && cfg.provider !== 'local') {
    try {
      const reply = await callExternalProvider(userPrompt, state.chatHistory, cfg, activeContext);
      return { text: reply, source: cfg.provider.toUpperCase() };
    } catch (err) {
      const fallback = buildLocalAnswer(userPrompt, cfg, activeContext);
      return {
        text: `*(Cloud/Local LLM note: ${err.message} — answered using offline built-in engine instead.)*\n\n${fallback}`,
        source: 'LOCAL FALLBACK',
      };
    }
  }
  return {
    text: buildLocalAnswer(userPrompt, cfg, activeContext),
    source: 'LOCAL FREE ENGINE',
  };
}
