/**
 * Safe Client-Side Simulated Linux & Security CLI Engine
 * Executes strictly against each lab's mock virtual filesystem and outputs.
 * Never performs real network calls, eval, or shell execution.
 */

function resolvePath(cwd, target) {
  if (!target || target === '~') return cwd;
  let path = target.startsWith('/') ? target : `${cwd === '/' ? '' : cwd}/${target}`;
  const parts = path.split('/').filter(Boolean);
  const stack = [];
  for (const p of parts) {
    if (p === '.') continue;
    if (p === '..') stack.pop();
    else stack.push(p);
  }
  return '/' + stack.join('/');
}

async function computeSha256Hex(str) {
  try {
    const data = new TextEncoder().encode(str);
    const hashBuf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return 'sha256_unavailable_in_context';
  }
}

export class TerminalSession {
  constructor(lab) {
    this.lab = lab;
    this.home = `/home/${lab.user}`;
    this.cwd = this.home;
    this.history = [];
  }

  getPrompt() {
    const displayDir = this.cwd === this.home ? '~' : this.cwd;
    return `${this.lab.user}@${this.lab.hostname}:${displayDir}$`;
  }

  async run(rawInput) {
    const input = rawInput.trim();
    if (!input) return { lines: [] };
    this.history.push(input);

    // Handle && chaining safely
    if (input.includes(' && ')) {
      const segments = input.split(' && ');
      let allLines = [];
      let pulse = null;
      let clear = false;
      for (const seg of segments) {
        const res = await this.execSingle(seg.trim());
        if (res.clear) { clear = true; allLines = []; }
        allLines.push(...res.lines);
        if (res.pulse) pulse = res.pulse;
      }
      return { lines: allLines, pulse, clear };
    }

    return this.execSingle(input);
  }

  async execSingle(cmdStr) {
    // Handle echo "..." | base64 -d
    const b64Pipe = cmdStr.match(/^echo\s+["']?([^"'|]+)["']?\s*\|\s*base64\s+-d$/i);
    if (b64Pipe) {
      try {
        const decoded = atob(b64Pipe[1].trim());
        return {
          lines: [{ text: decoded, cls: 'term-ok' }],
          pulse: 0x10d98e,
        };
      } catch {
        return { lines: [{ text: 'base64: invalid input string', cls: 'term-err' }] };
      }
    }

    const tokens = cmdStr.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) || [];
    const cmd = (tokens[0] || '').toLowerCase();
    const args = tokens.slice(1).map((t) => t.replace(/^["']|["']$/g, ''));
    const fs = this.lab.fs || {};

    switch (cmd) {
      case 'clear':
        return { clear: true, lines: [] };

      case 'help':
        return {
          lines: [
            { text: 'VajraSec Safe Lab Terminal — Available Commands:', cls: 'term-info' },
            { text: '  Filesystem : pwd, ls [-la], cd, cat, grep, find, strings, file, sha256sum, echo', cls: 'term-out' },
            { text: '  System     : whoami, id, uname [-a], history, sudo -l, ss -tulnp, ip a', cls: 'term-out' },
            { text: '  Encoding   : echo "<b64>" | base64 -d', cls: 'term-out' },
            { text: '  Lab Tools  : nmap, gobuster, curl, sqlmap, linpeas, hint, clear', cls: 'term-out' },
            { text: '  Note: All security tools run as safe offline educational simulations.', cls: 'term-warn' },
          ],
        };

      case 'hint': {
        const h = this.lab.hints || [];
        return {
          lines: h.length
            ? h.map((txt, i) => ({ text: `[Hint ${i + 1}] ${txt}`, cls: 'term-warn' }))
            : [{ text: 'No hints defined for this lab.', cls: 'term-out' }],
        };
      }

      case 'pwd':
        return { lines: [{ text: this.cwd, cls: 'term-out' }] };

      case 'whoami':
        return { lines: [{ text: this.lab.user, cls: 'term-out' }] };

      case 'id':
        return {
          lines: [
            { text: `uid=1000(${this.lab.user}) gid=1000(${this.lab.user}) groups=1000(${this.lab.user}),27(lab)`, cls: 'term-out' },
          ],
        };

      case 'uname':
        return {
          lines: [{ text: 'Linux vajrasec-sandbox 6.8.0-vajra #1 SMP x86_64 GNU/Linux', cls: 'term-out' }],
        };

      case 'history':
        return {
          lines: this.history.map((h, i) => ({ text: `  ${String(i + 1).padStart(2, ' ')}  ${h}`, cls: 'term-out' })),
        };

      case 'ip':
      case 'ifconfig':
        return {
          lines: [
            { text: 'eth0: inet 10.10.14.5/24  brd 10.10.14.255  (Isolated Virtual Lab Network)', cls: 'term-out' },
            { text: 'lo:   inet 127.0.0.1/8', cls: 'term-out' },
          ],
        };

      case 'ss':
      case 'netstat':
        return {
          lines: [
            { text: 'State   Local Address:Port   Process', cls: 'term-info' },
            { text: 'LISTEN  0.0.0.0:22           sshd', cls: 'term-out' },
            { text: `LISTEN  ${this.lab.targetIp}:80   nginx (mock target)`, cls: 'term-out' },
          ],
          pulse: 0x38bdf8,
        };

      case 'echo':
        return { lines: [{ text: args.join(' '), cls: 'term-out' }] };

      case 'ls': {
        const showAll = args.some((a) => a.startsWith('-') && a.includes('a'));
        const longFmt = args.some((a) => a.startsWith('-') && a.includes('l'));
        const dirArg = args.find((a) => !a.startsWith('-'));
        const target = dirArg ? resolvePath(this.cwd, dirArg) : this.cwd;
        const node = fs[target];
        if (!node || node.type !== 'dir') {
          return { lines: [{ text: `ls: cannot access '${dirArg || target}': No such directory`, cls: 'term-err' }] };
        }
        const items = node.children.filter((name) => showAll || !name.startsWith('.'));
        if (longFmt) {
          const out = ['total ' + (items.length * 4)];
          if (showAll) {
            out.push(`drwxr-x--- 2 ${this.lab.user} ${this.lab.user} 4096 Dec 27 09:00 .`);
            out.push(`drwxr-xr-x 3 root root 4096 Dec 27 08:00 ..`);
          }
          items.forEach((name) => {
            const full = resolvePath(target, name);
            const child = fs[full];
            const isDir = child?.type === 'dir';
            const perm = isDir ? 'drwxr-xr-x' : '-rw-r--r--';
            const sz = isDir ? 4096 : (child?.content?.length || 128);
            out.push(`${perm} 1 ${this.lab.user} ${this.lab.user} ${String(sz).padStart(4, ' ')} Dec 27 09:12 ${name}`);
          });
          return { lines: out.map((t) => ({ text: t, cls: 'term-out' })) };
        }
        return { lines: [{ text: items.join('  '), cls: 'term-info' }] };
      }

      case 'cd': {
        const dest = args[0] || this.home;
        const next = dest === '~' ? this.home : resolvePath(this.cwd, dest);
        if (fs[next] && fs[next].type === 'dir') {
          this.cwd = next;
          return { lines: [] };
        }
        return { lines: [{ text: `cd: ${dest}: No such directory`, cls: 'term-err' }] };
      }

      case 'cat': {
        if (!args[0]) return { lines: [{ text: 'usage: cat <file>', cls: 'term-err' }] };
        const p = resolvePath(this.cwd, args[0]);
        const node = fs[p];
        if (!node || node.type !== 'file') {
          return { lines: [{ text: `cat: ${args[0]}: No such file`, cls: 'term-err' }] };
        }
        const safeText = node.content.replace(/\x00/g, ' ');
        const hasFlag = safeText.includes('CVA{');
        return {
          lines: safeText.split('\n').map((t) => ({ text: t, cls: t.includes('CVA{') ? 'term-ok' : 'term-out' })),
          pulse: hasFlag ? 0x10d98e : 0x38bdf8,
        };
      }

      case 'grep': {
        const cleanArgs = args.filter((a) => !a.startsWith('-'));
        const isRegex = args.some((a) => a.includes('E'));
        if (cleanArgs.length < 2) {
          return { lines: [{ text: 'usage: grep [-E] <pattern> <file>', cls: 'term-err' }] };
        }
        const [pat, fileArg] = cleanArgs;
        const p = resolvePath(this.cwd, fileArg);
        const node = fs[p];
        if (!node || node.type !== 'file') {
          return { lines: [{ text: `grep: ${fileArg}: No such file`, cls: 'term-err' }] };
        }
        let re;
        try {
          re = new RegExp(isRegex ? pat : pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        } catch {
          return { lines: [{ text: 'grep: invalid pattern', cls: 'term-err' }] };
        }
        const matches = node.content.split('\n').filter((line) => re.test(line));
        return {
          lines: matches.length
            ? matches.map((m) => ({ text: m, cls: m.includes('CVA{') ? 'term-ok' : 'term-warn' }))
            : [{ text: '(no matches)', cls: 'term-out' }],
          pulse: 0xf59e0b,
        };
      }

      case 'find':
        if (cmdStr.includes('-4000') || cmdStr.toLowerCase().includes('suid')) {
          return {
            lines: [
              { text: '/usr/bin/passwd', cls: 'term-out' },
              { text: '/usr/bin/sudo', cls: 'term-out' },
              { text: '/usr/local/bin/backup_check   <-- [!] Custom SUID binary detected', cls: 'term-warn' },
            ],
            pulse: 0xf43f5e,
          };
        }
        return {
          lines: Object.keys(fs).map((k) => ({ text: k, cls: 'term-out' })),
        };

      case 'sudo':
        if (args[0] === '-l') {
          if (this.lab.id === 'suid-privesc-lab') {
            return {
              lines: [
                { text: `User ${this.lab.user} may run the following commands on ${this.lab.hostname}:`, cls: 'term-out' },
                { text: '    (root) NOPASSWD: /usr/bin/find   <-- [!] High-risk GTFOBins escalation path', cls: 'term-warn' },
              ],
              pulse: 0xf43f5e,
            };
          }
          return { lines: [{ text: `User ${this.lab.user} has no sudo privileges in this sandbox.`, cls: 'term-out' }] };
        }
        return { lines: [{ text: 'sudo: simulated sandbox only supports `sudo -l`', cls: 'term-warn' }] };

      case 'strings': {
        if (!args[0]) return { lines: [{ text: 'usage: strings <file>', cls: 'term-err' }] };
        const p = resolvePath(this.cwd, args[0]);
        const node = fs[p];
        if (!node || node.type !== 'file') {
          return { lines: [{ text: `strings: ${args[0]}: No such file`, cls: 'term-err' }] };
        }
        const extracted = node.content.split('\x00').filter((s) => s.trim().length >= 4);
        return {
          lines: extracted.map((t) => ({ text: t, cls: t.includes('CVA{') ? 'term-ok' : 'term-out' })),
          pulse: 0x60a5fa,
        };
      }

      case 'file': {
        const p = resolvePath(this.cwd, args[0] || '');
        const node = fs[p];
        if (!node) return { lines: [{ text: `file: ${args[0]}: not found`, cls: 'term-err' }] };
        return {
          lines: [
            {
              text: `${args[0]}: ${node.type === 'dir' ? 'directory' : args[0].endsWith('.bin') ? 'ELF 64-bit LSB mock artifact' : 'ASCII text'}`,
              cls: 'term-info',
            },
          ],
        };
      }

      case 'sha256sum': {
        if (!args[0]) return { lines: [{ text: 'usage: sha256sum <file>', cls: 'term-err' }] };
        const p = resolvePath(this.cwd, args[0]);
        const node = fs[p];
        if (!node || node.type !== 'file') {
          return { lines: [{ text: `sha256sum: ${args[0]}: No such file`, cls: 'term-err' }] };
        }
        const digest = await computeSha256Hex(node.content);
        return { lines: [{ text: `${digest}  ${args[0]}`, cls: 'term-ok' }], pulse: 0x10d98e };
      }

      case 'nmap':
        if (this.lab.nmapOutput) {
          return {
            lines: this.lab.nmapOutput.split('\n').map((t) => ({
              text: t,
              cls: t.includes('open') ? 'term-ok' : 'term-out',
            })),
            pulse: 0xf43f5e,
          };
        }
        return {
          lines: [
            { text: `Starting Nmap 7.95 (Simulated Range) against ${this.lab.targetIp}`, cls: 'term-info' },
            { text: '22/tcp open ssh  OpenSSH 9.6', cls: 'term-ok' },
            { text: '80/tcp open http nginx', cls: 'term-ok' },
          ],
          pulse: 0xf43f5e,
        };

      case 'gobuster':
        if (this.lab.gobusterOutput) {
          return {
            lines: this.lab.gobusterOutput.split('\n').map((t) => ({
              text: t,
              cls: t.includes('/backup') ? 'term-ok' : 'term-out',
            })),
            pulse: 0xf59e0b,
          };
        }
        return { lines: [{ text: 'gobuster: No active web directory wordlist scenario in this lab.', cls: 'term-warn' }] };

      case 'curl': {
        const urlArg = args.find((a) => a.startsWith('http://') || a.startsWith('https://')) || '';
        const normalized = urlArg.replace(/\/$/, '');
        const map = this.lab.curlMap || {};
        const hit = map[normalized] || map[urlArg];
        if (hit) {
          return {
            lines: hit.split('\n').map((t) => ({
              text: t,
              cls: t.includes('CVA{') ? 'term-ok' : t.includes('Error') ? 'term-err' : 'term-out',
            })),
            pulse: 0x38bdf8,
          };
        }
        return {
          lines: [{ text: `HTTP/1.1 404 Not Found (Lab Simulator)\nTip: check quick commands above or run gobuster/nmap first.`, cls: 'term-warn' }],
          pulse: 0x38bdf8,
        };
      }

      case 'sqlmap':
        if (this.lab.sqlmapOutput) {
          return {
            lines: this.lab.sqlmapOutput.split('\n').map((t) => ({
              text: t,
              cls: t.includes('CVA{') || t.includes('[REMEDIATION]') ? 'term-ok' : t.includes('[CRITICAL]') ? 'term-warn' : 'term-out',
            })),
            pulse: 0xf43f5e,
          };
        }
        return { lines: [{ text: 'sqlmap simulator is enabled on Lab 04 (SQL Injection Sandbox).', cls: 'term-warn' }] };

      case 'linpeas':
        if (this.lab.linpeasOutput) {
          return {
            lines: this.lab.linpeasOutput.split('\n').map((t) => ({
              text: t,
              cls: t.includes('CVA{') ? 'term-ok' : t.includes('[+]') ? 'term-warn' : 'term-out',
            })),
            pulse: 0x10d98e,
          };
        }
        return { lines: [{ text: 'LinPEAS simulator is active on Lab 05 (Linux SUID & Sudo PrivEsc).', cls: 'term-warn' }] };

      default:
        return {
          lines: [{ text: `bash: ${cmd}: command not found in safe sandbox. Type 'help' for supported commands.`, cls: 'term-err' }],
        };
    }
  }
}
