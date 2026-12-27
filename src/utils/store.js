import { SITE_CONFIG } from '../config/siteConfig.js';
import { safeJsonParse } from './security.js';

const STORAGE_KEY = 'vajrasec_academy_state_v2';
const SESSION_KEY_STORE = 'vajrasec_llm_session_key';

const DEFAULT_STATE = {
  profile: {
    learnerName: 'Cyber Explorer',
    ownerDisplayName: SITE_CONFIG.ownerName,
    xp: 0,
    streakDays: 1,
    lastActiveDate: new Date().toISOString().slice(0, 10),
    languagePref: 'hinglish', // 'hinglish' | 'english'
  },
  completedRooms: [],
  completedLabs: [],
  quizScores: {},
  bookmarkedCommands: [],
  agentConfig: {
    name: SITE_CONFIG.defaultAgentName,
    persona: SITE_CONFIG.defaultAgentPersona,
    systemPrompt:
      'You are Vajra AI, an ethical cybersecurity tutor and SOC/Red-Team mentor owned by the creator of VajraSec Academy. Teach deeply, clearly, and legally. Always include defensive mitigation and safe authorized-lab reminders.',
    customKnowledge: [], // [{ topic, content }]
    provider: 'local', // 'local' | 'gemini' | 'groq' | 'openrouter' | 'ollama'
    model: '',
    endpoint: 'http://localhost:11434/api/chat',
    persistKeyInLocalStorage: false,
    savedApiKey: '',
  },
  chatHistory: [],
};

function mergeState(saved) {
  if (!saved || typeof saved !== 'object') return structuredClone(DEFAULT_STATE);
  return {
    ...structuredClone(DEFAULT_STATE),
    ...saved,
    profile: { ...DEFAULT_STATE.profile, ...(saved.profile || {}) },
    agentConfig: {
      ...DEFAULT_STATE.agentConfig,
      ...(saved.agentConfig || {}),
      customKnowledge: Array.isArray(saved.agentConfig?.customKnowledge)
        ? saved.agentConfig.customKnowledge
        : [],
    },
    completedRooms: Array.isArray(saved.completedRooms) ? saved.completedRooms : [],
    completedLabs: Array.isArray(saved.completedLabs) ? saved.completedLabs : [],
    quizScores: saved.quizScores && typeof saved.quizScores === 'object' ? saved.quizScores : {},
    bookmarkedCommands: Array.isArray(saved.bookmarkedCommands) ? saved.bookmarkedCommands : [],
    chatHistory: Array.isArray(saved.chatHistory) ? saved.chatHistory.slice(-40) : [],
  };
}

let state = loadState();
const listeners = new Set();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = safeJsonParse(raw, null);
    const merged = mergeState(parsed);
    const today = new Date().toISOString().slice(0, 10);
    if (merged.profile.lastActiveDate !== today) {
      const prev = new Date(merged.profile.lastActiveDate);
      const diffDays = Math.round((new Date(today) - prev) / 86400000);
      merged.profile.streakDays = diffDays === 1 ? merged.profile.streakDays + 1 : 1;
      merged.profile.lastActiveDate = today;
    }
    return merged;
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
  listeners.forEach((fn) => fn(state));
}

export function getState() {
  return state;
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function addXp(amount) {
  state.profile.xp = Math.max(0, state.profile.xp + amount);
  saveState();
}

export function completeRoom(roomId, xpReward = 100) {
  if (!state.completedRooms.includes(roomId)) {
    state.completedRooms.push(roomId);
    state.profile.xp += xpReward;
    saveState();
    return true;
  }
  return false;
}

export function completeLab(labId, xpReward = 200) {
  if (!state.completedLabs.includes(labId)) {
    state.completedLabs.push(labId);
    state.profile.xp += xpReward;
    saveState();
    return true;
  }
  return false;
}

export function saveQuizScore(domainId, score, total) {
  const prev = state.quizScores[domainId];
  if (!prev || score > prev.score) {
    const bonus = !prev ? score * 20 : Math.max(0, (score - prev.score) * 20);
    state.quizScores[domainId] = { score, total, date: new Date().toISOString().slice(0, 10) };
    state.profile.xp += bonus;
    saveState();
  }
}

export function toggleBookmarkCommand(cmdName) {
  const idx = state.bookmarkedCommands.indexOf(cmdName);
  if (idx >= 0) {
    state.bookmarkedCommands.splice(idx, 1);
  } else {
    state.bookmarkedCommands.push(cmdName);
  }
  saveState();
}

export function updateProfile(patch) {
  state.profile = { ...state.profile, ...patch };
  saveState();
}

export function updateAgentConfig(patch) {
  state.agentConfig = { ...state.agentConfig, ...patch };
  saveState();
}

export function setApiKey(key, persist = false) {
  state.agentConfig.persistKeyInLocalStorage = persist;
  if (persist) {
    state.agentConfig.savedApiKey = key;
    try { sessionStorage.removeItem(SESSION_KEY_STORE); } catch {}
  } else {
    state.agentConfig.savedApiKey = '';
    try {
      if (key) sessionStorage.setItem(SESSION_KEY_STORE, key);
      else sessionStorage.removeItem(SESSION_KEY_STORE);
    } catch {}
  }
  saveState();
}

export function getApiKey() {
  if (state.agentConfig.persistKeyInLocalStorage && state.agentConfig.savedApiKey) {
    return state.agentConfig.savedApiKey;
  }
  try {
    return sessionStorage.getItem(SESSION_KEY_STORE) || '';
  } catch {
    return '';
  }
}

export function addCustomKnowledge(topic, content) {
  if (!topic.trim() || !content.trim()) return;
  state.agentConfig.customKnowledge.unshift({
    id: `ck_${Date.now()}`,
    topic: topic.trim(),
    content: content.trim(),
  });
  saveState();
}

export function removeCustomKnowledge(id) {
  state.agentConfig.customKnowledge = state.agentConfig.customKnowledge.filter((k) => k.id !== id);
  saveState();
}

export function setChatHistory(messages) {
  state.chatHistory = messages.slice(-40);
  saveState();
}

export function getRankInfo(xp) {
  const ranks = [
    { name: 'Script Apprentice', min: 0, next: 300 },
    { name: 'Packet Scout', min: 300, next: 800 },
    { name: 'Shell Crafter', min: 800, next: 1600 },
    { name: 'Exploit Analyst', min: 1600, next: 2800 },
    { name: 'SOC Guardian', min: 2800, next: 4200 },
    { name: 'Vajra Architect', min: 4200, next: 6000 },
  ];
  let current = ranks[0];
  for (const r of ranks) {
    if (xp >= r.min) current = r;
  }
  const pct = current.next > current.min
    ? Math.min(100, Math.round(((xp - current.min) / (current.next - current.min)) * 100))
    : 100;
  return { ...current, pct };
}

export function getBadges(st = state) {
  const badges = [
    {
      id: 'first_room',
      title: 'First Intel',
      desc: 'Complete 1 theory room',
      unlocked: st.completedRooms.length >= 1,
    },
    {
      id: 'room_scholar',
      title: 'Deep Theorist',
      desc: 'Complete 5 theory rooms',
      unlocked: st.completedRooms.length >= 5,
    },
    {
      id: 'first_flag',
      title: 'First Blood',
      desc: 'Capture 1 lab flag',
      unlocked: st.completedLabs.length >= 1,
    },
    {
      id: 'lab_breaker',
      title: 'Range Operator',
      desc: 'Capture 4 lab flags',
      unlocked: st.completedLabs.length >= 4,
    },
    {
      id: 'master_labs',
      title: 'Vajra Red/Blue',
      desc: 'Capture 8+ lab flags',
      unlocked: st.completedLabs.length >= 8,
    },
    {
      id: 'quiz_ace',
      title: 'Quiz Sentinel',
      desc: 'Score in 2 domain quizzes',
      unlocked: Object.keys(st.quizScores).length >= 2,
    },
    {
      id: 'ai_builder',
      title: 'Agent Architect',
      desc: 'Add custom knowledge to Vajra AI',
      unlocked: st.agentConfig.customKnowledge.length >= 1,
    },
    {
      id: 'xp_1000',
      title: 'Kilobyte Rank',
      desc: 'Reach 1,000 XP',
      unlocked: st.profile.xp >= 1000,
    },
  ];
  return badges;
}

export function exportStateJson() {
  const safeCopy = structuredClone(state);
  safeCopy.agentConfig.savedApiKey = ''; // Never export API keys
  return JSON.stringify(safeCopy, null, 2);
}

export function importStateJson(jsonString) {
  const parsed = safeJsonParse(jsonString, null);
  if (!parsed || typeof parsed !== 'object') return false;
  state = mergeState(parsed);
  saveState();
  return true;
}

export function resetAllData() {
  state = structuredClone(DEFAULT_STATE);
  try {
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(SESSION_KEY_STORE);
  } catch {}
  listeners.forEach((fn) => fn(state));
}
