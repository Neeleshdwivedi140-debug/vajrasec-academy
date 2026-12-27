/**
 * VajraSec Academy — 10 Interactive Hands-On Simulated Labs (100% Free & Safe)
 * Everything executes safely inside a client-side virtual filesystem & network simulator.
 * Zero real-world scanning or exploitation ever happens.
 */

export const LABS_DATA = [
  {
    id: 'linux-first-blood',
    title: '01. Linux First Blood',
    category: 'Fundamentals',
    difficulty: 'Beginner',
    xp: 150,
    targetIp: '10.10.14.10',
    hostname: 'vajra-box-01',
    user: 'student',
    brief:
      'You just landed on your first Linux sandbox. Explore hidden files, search configuration clues, decode a Base64 note, and capture the flag.',
    objectives: [
      'List all files including hidden dotfiles (`ls -la`)',
      'Inspect `.secret_note` inside `/home/student`',
      'Check `/var/log/auth.log` or `/etc/motd` for clues',
      'Decode the hidden Base64 token and submit `CVA{...}`',
    ],
    quickCmds: ['ls -la', 'cat .secret_note', 'echo "Q1ZBe2xpbnV4X2ZpbGVzeXN0ZW1fbWFzdGVyfQ==" | base64 -d', 'whoami && id'],
    hints: [
      'Hidden files on Linux start with a dot (.). Run `ls -la` in `/home/student`.',
      'Read `.secret_note` with `cat .secret_note`, then pipe the Base64 string to `base64 -d`.',
    ],
    flag: 'CVA{linux_filesystem_master}',
    topology: {
      nodes: [
        { id: 'attacker', label: 'You (Browser)', role: 'client', color: 0x38bdf8, pos: [-2.6, 0, 0] },
        { id: 'firewall', label: 'SSH Gateway', role: 'gw', color: 0xf59e0b, pos: [0, 0.3, 0] },
        { id: 'target', label: 'vajra-box-01', role: 'target', color: 0x10d98e, pos: [2.6, 0, 0] },
      ],
      edges: [['attacker', 'firewall'], ['firewall', 'target']],
    },
    fs: {
      '/home/student': {
        type: 'dir',
        children: ['readme.txt', '.secret_note', 'notes'],
      },
      '/home/student/readme.txt': {
        type: 'file',
        content: 'Welcome to VajraSec Academy!\nYour mission: locate the hidden dotfile in your home directory and decode the artifact.',
      },
      '/home/student/.secret_note': {
        type: 'file',
        content: '# Encoded onboarding token (Base64):\nQ1ZBe2xpbnV4X2ZpbGVzeXN0ZW1fbWFzdGVyfQ==\n# Hint: decode using base64 -d',
      },
      '/home/student/notes': {
        type: 'dir',
        children: ['commands.txt'],
      },
      '/home/student/notes/commands.txt': {
        type: 'file',
        content: 'Useful Linux commands:\nls -la | pwd | cd <dir> | cat <file> | grep <term> <file> | find / -name <pat>',
      },
      '/etc/passwd': {
        type: 'file',
        content: 'root:x:0:0:root:/root:/bin/bash\nstudent:x:1000:1000:Vajra Student:/home/student:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin',
      },
      '/etc/motd': {
        type: 'file',
        content: 'VajraSec Safe Sandbox — Authorized Training Only.',
      },
    },
  },
  {
    id: 'nmap-recon-range',
    title: '02. Nmap Recon Range',
    category: 'Networking',
    difficulty: 'Beginner',
    xp: 180,
    targetIp: '10.10.14.20',
    hostname: 'recon-op',
    user: 'analyst',
    brief:
      'Perform authorized reconnaissance against target `10.10.14.20` inside the isolated range. Identify open services, inspect the web header/banner, and capture the recon flag.',
    objectives: [
      'Scan `10.10.14.20` using `nmap -sV 10.10.14.20`',
      'Spot the unusual high HTTP port revealed by Nmap',
      'Query that service using `curl -i` to retrieve the flag',
    ],
    quickCmds: ['nmap -sV 10.10.14.20', 'nmap -sV -sC -p- 10.10.14.20', 'curl -i http://10.10.14.20:8080/status'],
    hints: [
      'Start with `nmap -sV -p- 10.10.14.20` to avoid missing non-standard ports.',
      'Check port 8080 using `curl -i http://10.10.14.20:8080/status` or check `robots.txt` on port 80.',
    ],
    flag: 'CVA{nmap_sees_all_ports_8080}',
    topology: {
      nodes: [
        { id: 'attacker', label: 'Analyst Box', role: 'client', color: 0x38bdf8, pos: [-2.8, 0.2, 0] },
        { id: 'firewall', label: 'Lab Switch', role: 'gw', color: 0xf59e0b, pos: [-0.2, -0.3, 0.5] },
        { id: 'target', label: '10.10.14.20', role: 'target', color: 0xf43f5e, pos: [2.5, 0.3, -0.2] },
        { id: 'db', label: 'Internal API', role: 'server', color: 0x10d98e, pos: [2.2, -0.9, 1.0] },
      ],
      edges: [['attacker', 'firewall'], ['firewall', 'target'], ['target', 'db']],
    },
    nmapOutput: `Starting Nmap 7.95 ( https://nmap.org ) — Simulated Safe Range
Nmap scan report for target.vajrasec.lab (10.10.14.20)
Host is up (0.014s latency).
PORT     STATE SERVICE VERSION
22/tcp   open  ssh     OpenSSH 9.6p1 Ubuntu
80/tcp   open  http    nginx 1.24.0 (Vajra Landing)
8080/tcp open  http    Werkzeug 3.0.1 (Python Dev Status API)
Service Info: OS: Linux; CPE: cpe:/o:linux:linux_kernel`,
    curlMap: {
      'http://10.10.14.20': 'HTTP/1.1 200 OK\nServer: nginx/1.24.0\n\n<h1>Vajra Public Portal</h1><p>Try /robots.txt or scan alternate ports.</p>',
      'http://10.10.14.20/robots.txt': 'HTTP/1.1 200 OK\n\nUser-agent: *\nDisallow: /internal-note\n# Dev moved metrics to port 8080 /status',
      'http://10.10.14.20:8080/status': 'HTTP/1.1 200 OK\nX-Vajra-Env: staging\n\n{"service":"metrics","debug":true,"flag":"CVA{nmap_sees_all_ports_8080}"}',
    },
    fs: {
      '/home/analyst': { type: 'dir', children: ['scope.txt'] },
      '/home/analyst/scope.txt': {
        type: 'file',
        content: 'AUTHORIZED SCOPE:\n- 10.10.14.20 (Training Target)\nRULES: No DoS. Document open services and report exposed dev endpoints.',
      },
    },
  },
  {
    id: 'hidden-web-dir',
    title: '03. Hidden Web Directories',
    category: 'Web Security',
    difficulty: 'Beginner',
    xp: 180,
    targetIp: '10.10.14.30',
    hostname: 'web-recon',
    user: 'tester',
    brief:
      'A misconfigured web app left an exposed backup endpoint online. Use `gobuster` and `curl` to enumerate directories and uncover the leaked configuration token.',
    objectives: [
      'Enumerate hidden paths with `gobuster dir -u http://10.10.14.30`',
      'Inspect `/backup` and `/backup/config.bak` using `curl`',
      'Capture the flag and review the remediation note',
    ],
    quickCmds: [
      'gobuster dir -u http://10.10.14.30 -w common.txt',
      'curl -i http://10.10.14.30/backup',
      'curl -s http://10.10.14.30/backup/config.bak',
    ],
    hints: [
      'Run `gobuster dir -u http://10.10.14.30 -w common.txt` to list hidden endpoints.',
      'Fetch `/backup/config.bak` with `curl -s http://10.10.14.30/backup/config.bak`.',
    ],
    flag: 'CVA{never_leave_backup_files_in_webroot}',
    topology: {
      nodes: [
        { id: 'attacker', label: 'Browser Client', role: 'client', color: 0x38bdf8, pos: [-2.6, 0, 0] },
        { id: 'firewall', label: 'Reverse Proxy', role: 'gw', color: 0x2dd4bf, pos: [0, 0, 0] },
        { id: 'target', label: 'Nginx Webroot', role: 'target', color: 0xf43f5e, pos: [2.6, 0, 0] },
      ],
      edges: [['attacker', 'firewall'], ['firewall', 'target']],
    },
    gobusterOutput: `===============================================================
Gobuster v3.6 — VajraSec Safe Simulator
[+] Url: http://10.10.14.30
[+] Wordlist: common.txt
===============================================================
/index.html           (Status: 200) [Size: 1420]
/robots.txt           (Status: 200) [Size: 64]
/assets               (Status: 301) [Size: 178]
/backup               (Status: 301) [Size: 184]
/admin                (Status: 403) [Size: 548]`,
    curlMap: {
      'http://10.10.14.30': 'HTTP/1.1 200 OK\n\n<h1>Apex Training Store</h1>',
      'http://10.10.14.30/robots.txt': 'HTTP/1.1 200 OK\n\nUser-agent: *\nDisallow: /backup/',
      'http://10.10.14.30/backup': 'HTTP/1.1 200 OK\n\nIndex of /backup:\n - config.bak (240 bytes)',
      'http://10.10.14.30/backup/config.bak': 'DB_USER=readonly\nENV=demo\nFLAG=CVA{never_leave_backup_files_in_webroot}\n# FIX: Block .bak/.env/.git in nginx and store backups outside webroot!',
      'http://10.10.14.30/admin': 'HTTP/1.1 403 Forbidden\n\nAccess denied by IP allowlist.',
    },
    fs: {
      '/home/tester': { type: 'dir', children: ['checklist.md'] },
      '/home/tester/checklist.md': {
        type: 'file',
        content: 'Web Recon Checklist:\n1. Check robots.txt & sitemap.xml\n2. Run gobuster/ffuf\n3. Look for .bak, .old, .git, .env exposures',
      },
    },
  },
  {
    id: 'sqli-sandbox-lab',
    title: '04. SQL Injection Sandbox',
    category: 'Web Security',
    difficulty: 'Intermediate',
    xp: 220,
    targetIp: '10.10.14.40',
    hostname: 'sqli-lab',
    user: 'auditor',
    brief:
      'Audit a vulnerable demo lookup endpoint (`/search?id=1`) to confirm improper SQL concatenation, understand how `sqlmap` validates it conceptually, and learn the prepared-statement fix.',
    objectives: [
      'Request normal record with `curl "http://10.10.14.40/search?id=1"`',
      'Run safe diagnostic `sqlmap -u "http://10.10.14.40/search?id=1" --batch --dbs`',
      'Inspect `/home/auditor/remediation.sql` and capture the flag',
    ],
    quickCmds: [
      'curl "http://10.10.14.40/search?id=1"',
      'sqlmap -u "http://10.10.14.40/search?id=1" --batch --dbs',
      'cat remediation.sql',
    ],
    hints: [
      'Test the normal endpoint with `curl` first, then run the simulated `sqlmap` check.',
      'Look closely at the safe `lab_vault` table output reported by the simulator.',
    ],
    flag: 'CVA{parameterized_queries_kill_sqli}',
    topology: {
      nodes: [
        { id: 'attacker', label: 'Auditor', role: 'client', color: 0x38bdf8, pos: [-2.8, 0, 0] },
        { id: 'target', label: 'Web App :80', role: 'target', color: 0xf59e0b, pos: [0, 0.2, 0] },
        { id: 'db', label: 'SQLite / MySQL', role: 'server', color: 0xf43f5e, pos: [2.8, -0.2, 0] },
      ],
      edges: [['attacker', 'target'], ['target', 'db']],
    },
    curlMap: {
      'http://10.10.14.40/search?id=1': 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{"id":1,"product":"Hardware Security Key","price":49}',
      'http://10.10.14.40/search?id=1\'': 'HTTP/1.1 500 Internal Server Error\n\nSQLSyntaxError: near "\'": syntax error (Classic error-based SQLi indicator!)',
    },
    sqlmapOutput: `[INFO] VajraSec Educational SQLi Simulator (no real DB targeted)
[INFO] testing parameter 'id' for dynamic SQL injection
[CRITICAL] parameter 'id' appears vulnerable (string concatenation detected)
[INFO] simulated schema: lab_vault
[INFO] table: demo_flags -> CVA{parameterized_queries_kill_sqli}

[REMEDIATION] Replace:
  cursor.execute(f"SELECT * FROM products WHERE id = '{user_id}'")
With:
  cursor.execute("SELECT * FROM products WHERE id = ?", (user_id,))`,
    fs: {
      '/home/auditor': { type: 'dir', children: ['remediation.sql'] },
      '/home/auditor/remediation.sql': {
        type: 'file',
        content: '-- Always use prepared statements / ORM parameterized binds.\nPREPARE stmt FROM "SELECT id, product, price FROM products WHERE id = ?";\n-- Never trust raw string interpolation from query params!',
      },
    },
  },
  {
    id: 'suid-privesc-lab',
    title: '05. Linux SUID & Sudo PrivEsc',
    category: 'Red Team',
    difficulty: 'Intermediate',
    xp: 240,
    targetIp: '10.10.14.50',
    hostname: 'privesc-node',
    user: 'lowpriv',
    brief:
      'You have low-privilege shell access. Audit SUID binaries, sudo rights, and cron jobs to trace a classic Linux privilege escalation path and read the root proof flag.',
    objectives: [
      'Check `sudo -l` for dangerous NOPASSWD entries',
      'Locate custom SUID binaries with `find / -perm -4000 2>/dev/null`',
      'Run `linpeas` to see the complete hardening summary and flag',
    ],
    quickCmds: ['sudo -l', 'find / -perm -4000 2>/dev/null', 'linpeas', 'cat /etc/crontab'],
    hints: [
      'Try `sudo -l` and `find / -perm -4000 2>/dev/null`.',
      'Inspect `/opt/audit_report.txt` or execute `linpeas` for the verified path.',
    ],
    flag: 'CVA{audit_suid_and_sudoers_rules}',
    topology: {
      nodes: [
        { id: 'attacker', label: 'lowpriv UID 1001', role: 'client', color: 0xf59e0b, pos: [-2.4, 0, 0] },
        { id: 'target', label: 'Kernel / SUID', role: 'target', color: 0xf43f5e, pos: [0, 0.3, 0] },
        { id: 'root', label: 'root UID 0', role: 'server', color: 0x10d98e, pos: [2.4, 0, 0] },
      ],
      edges: [['attacker', 'target'], ['target', 'root']],
    },
    linpeasOutput: `=== VajraSec LinPEAS Safe Audit ===
[+] Checking Sudo permissions:
    (root) NOPASSWD: /usr/bin/find  <-- HIGH RISK (GTFOBins escape!)
[+] Checking unusual SUID files:
    -rwsr-xr-x 1 root root /usr/local/bin/backup_check
[+] Simulated Proof Verified (root context read):
    /root/proof.txt -> CVA{audit_suid_and_sudoers_rules}
[DEFENSE] Remove NOPASSWD on /usr/bin/find and drop custom SUID bit.`,
    fs: {
      '/home/lowpriv': { type: 'dir', children: ['hint.txt'] },
      '/home/lowpriv/hint.txt': {
        type: 'file',
        content: 'Start enumeration: sudo -l, find / -perm -4000 2>/dev/null, cat /etc/crontab, linpeas',
      },
      '/etc/crontab': {
        type: 'file',
        content: '# /etc/crontab\n*/5 * * * * root /usr/local/bin/cleanup.sh (perms: 755 root:root — safe)',
      },
    },
  },
  {
    id: 'soc-log-triage',
    title: '06. SOC Breach Log Investigation',
    category: 'Blue Team',
    difficulty: 'Intermediate',
    xp: 220,
    targetIp: '10.10.14.60',
    hostname: 'siem-ws01',
    user: 'soc_analyst',
    brief:
      'An alert fired for repeated authentication failures and suspicious web requests. Triage `/var/log/auth.log` and `/var/log/nginx/access.log` to identify the attacker IP and compromised IOC flag.',
    objectives: [
      'Inspect `/var/log/auth.log` for brute-force IP patterns',
      'Search `/var/log/nginx/access.log` for suspicious path traversal or encoded payloads',
      'Extract the incident response flag',
    ],
    quickCmds: [
      'cat /var/log/auth.log',
      'grep "Accepted" /var/log/auth.log',
      'grep -E "etc/passwd|flag|union" /var/log/nginx/access.log',
    ],
    hints: [
      'Check who succeeded after multiple failed SSH attempts using `grep "Accepted" /var/log/auth.log`.',
      'Inspect `/var/log/nginx/access.log` for an encoded token in a suspicious request.',
    ],
    flag: 'CVA{siem_log_triage_caught_203_0_113_77}',
    topology: {
      nodes: [
        { id: 'attacker', label: '203.0.113.77', role: 'target', color: 0xf43f5e, pos: [-2.6, 0.3, 0] },
        { id: 'firewall', label: 'WAF / Firewall', role: 'gw', color: 0x38bdf8, pos: [-0.2, 0, 0] },
        { id: 'target', label: 'Web/SSH Host', role: 'server', color: 0xf59e0b, pos: [1.6, 0.2, 0.6] },
        { id: 'siem', label: 'Wazuh SIEM', role: 'client', color: 0x10d98e, pos: [2.6, -0.4, -0.7] },
      ],
      edges: [['attacker', 'firewall'], ['firewall', 'target'], ['target', 'siem']],
    },
    fs: {
      '/home/soc_analyst': { type: 'dir', children: ['playbook.txt'] },
      '/home/soc_analyst/playbook.txt': {
        type: 'file',
        content: 'SOC Triage Playbook:\n1. Check /var/log/auth.log for brute force -> Accepted login\n2. Check /var/log/nginx/access.log for web IOCs\n3. Isolate compromised host & revoke sessions!',
      },
      '/var/log/auth.log': {
        type: 'file',
        content: `Dec 27 09:11:02 web sshd[2201]: Failed password for admin from 203.0.113.77 port 54120 ssh2
Dec 27 09:11:04 web sshd[2203]: Failed password for admin from 203.0.113.77 port 54122 ssh2
Dec 27 09:11:05 web sshd[2205]: Failed password for root from 203.0.113.77 port 54125 ssh2
Dec 27 09:11:12 web sshd[2210]: Accepted password for deploy from 203.0.113.77 port 54130 ssh2`,
      },
      '/var/log/nginx/access.log': {
        type: 'file',
        content: `198.51.100.12 - - [27/Dec/2026:09:10:01] "GET / HTTP/1.1" 200 1420
203.0.113.77 - - [27/Dec/2026:09:10:42] "GET /../../etc/passwd HTTP/1.1" 400 150
203.0.113.77 - - [27/Dec/2026:09:10:55] "GET /api/export?debug_flag=CVA{siem_log_triage_caught_203_0_113_77} HTTP/1.1" 403 188`,
      },
    },
  },
  {
    id: 'jwt-auth-audit',
    title: '07. JWT Auth Security Audit',
    category: 'Web Security',
    difficulty: 'Intermediate',
    xp: 200,
    targetIp: '10.10.14.70',
    hostname: 'api-audit',
    user: 'appsec',
    brief:
      'Inspect a captured demo JWT stored in `token.txt`. Decode its header and payload using Base64 to detect the misconfigured `alg: none` header and secret claim leakage.',
    objectives: [
      'Read `token.txt`',
      'Decode the header & payload chunks with `base64 -d`',
      'Verify the flag inside the decoded payload (also try the Toolkit JWT Inspector!)',
    ],
    quickCmds: [
      'cat token.txt',
      'echo "eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0=" | base64 -d',
      'echo "eyJzdWIiOiJkZW1vX3VzZXIiLCJyb2xlIjoidXNlciIsImZsYWciOiJDVkF7and0X3BheWxvYWRzX2FyZV9ub3RfZW5jcnlwdGVkfSJ9" | base64 -d',
    ],
    hints: [
      'JWT segments are separated by dots: `Header.Payload.Signature`.',
      'Decode the middle segment using `base64 -d` — Base64URL is NOT encryption!',
    ],
    flag: 'CVA{jwt_payloads_are_not_encrypted}',
    topology: {
      nodes: [
        { id: 'attacker', label: 'Client App', role: 'client', color: 0x38bdf8, pos: [-2.6, 0, 0] },
        { id: 'target', label: 'JWT Gateway', role: 'target', color: 0xf59e0b, pos: [0, 0, 0] },
        { id: 'api', label: 'User Service', role: 'server', color: 0x10d98e, pos: [2.6, 0, 0] },
      ],
      edges: [['attacker', 'target'], ['target', 'api']],
    },
    fs: {
      '/home/appsec': { type: 'dir', children: ['token.txt'] },
      '/home/appsec/token.txt': {
        type: 'file',
        content:
          'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0=.eyJzdWIiOiJkZW1vX3VzZXIiLCJyb2xlIjoidXNlciIsImZsYWciOiJDVkF7and0X3BheWxvYWRzX2FyZV9ub3RfZW5jcnlwdGVkfSJ9.',
      },
    },
  },
  {
    id: 'forensics-hunt-lab',
    title: '08. Forensics Artifact Hunt',
    category: 'DFIR & Crypto',
    difficulty: 'Intermediate',
    xp: 200,
    targetIp: '10.10.14.80',
    hostname: 'dfir-box',
    user: 'investigator',
    brief:
      'Analyze a suspect directory containing misleading filenames, compute SHA-256 chain-of-custody hashes, and extract hidden readable strings from a binary blob.',
    objectives: [
      'Inspect `/evidence` directory',
      'Verify integrity hash using `sha256sum /evidence/blob.bin`',
      'Extract the hidden artifact using `strings /evidence/blob.bin`',
    ],
    quickCmds: ['ls -la /evidence', 'sha256sum /evidence/blob.bin', 'strings /evidence/blob.bin'],
    hints: [
      'Use `strings /evidence/blob.bin` to surface printable ASCII artifacts.',
      'Always hash evidence files before analysis to preserve Chain of Custody.',
    ],
    flag: 'CVA{dfir_strings_and_hashes_rule}',
    topology: {
      nodes: [
        { id: 'attacker', label: 'Write Blocker', role: 'gw', color: 0xf59e0b, pos: [-2.4, 0, 0] },
        { id: 'target', label: 'Forensic Copy', role: 'target', color: 0x60a5fa, pos: [0, 0, 0] },
        { id: 'vault', label: 'Custody Vault', role: 'server', color: 0x10d98e, pos: [2.4, 0, 0] },
      ],
      edges: [['attacker', 'target'], ['target', 'vault']],
    },
    fs: {
      '/home/investigator': { type: 'dir', children: ['case_brief.txt'] },
      '/home/investigator/case_brief.txt': {
        type: 'file',
        content: 'CASE #VSA-2026-08: Examine /evidence/blob.bin using file, sha256sum, and strings.',
      },
      '/evidence': { type: 'dir', children: ['blob.bin', 'manifest.txt'] },
      '/evidence/manifest.txt': {
        type: 'file',
        content: 'Evidence copied read-only via hardware write blocker. Verify SHA-256 before reporting.',
      },
      '/evidence/blob.bin': {
        type: 'file',
        content: 'ELF_HEADER_MOCK\x00\x00RANDOM_BYTES\x00EXFIL_NOTE:CVA{dfir_strings_and_hashes_rule}\x00END_OF_BLOB',
      },
    },
  },
  {
    id: 'crypto-vault-lab',
    title: '09. Crypto & Encoding Vault',
    category: 'DFIR & Crypto',
    difficulty: 'Beginner',
    xp: 160,
    targetIp: '10.10.14.90',
    hostname: 'crypto-lab',
    user: 'cryptonaut',
    brief:
      'Break a layered obfuscation chain (ROT13 → Base64) used improperly in place of real encryption, then review why AES-256-GCM and Argon2id exist.',
    objectives: [
      'Read `vault_note.txt`',
      'Identify the encoding layers (Encoding != Encryption!)',
      'Decode using the terminal or Security Toolkit Encoder tab',
    ],
    quickCmds: ['cat vault_note.txt', 'echo "Q1ZBe2VuY29kaW5nX2lzX25vdF9lbmNyeXB0aW9ufQ==" | base64 -d'],
    hints: [
      'Decode `Q1ZBe2VuY29kaW5nX2lzX25vdF9lbmNyeXB0aW9ufQ==` with `base64 -d`.',
    ],
    flag: 'CVA{encoding_is_not_encryption}',
    topology: {
      nodes: [
        { id: 'attacker', label: 'Plaintext', role: 'client', color: 0x38bdf8, pos: [-2.5, 0, 0] },
        { id: 'target', label: 'AES-256-GCM', role: 'server', color: 0x10d98e, pos: [0, 0.3, 0] },
        { id: 'vault', label: 'Ciphertext Vault', role: 'target', color: 0xf59e0b, pos: [2.5, 0, 0] },
      ],
      edges: [['attacker', 'target'], ['target', 'vault']],
    },
    fs: {
      '/home/cryptonaut': { type: 'dir', children: ['vault_note.txt'] },
      '/home/cryptonaut/vault_note.txt': {
        type: 'file',
        content: 'Developer stored secret using Base64 thinking it was "encrypted":\nQ1ZBe2VuY29kaW5nX2lzX25vdF9lbmNyeXB0aW9ufQ==\nNever confuse encoding with encryption!',
      },
    },
  },
  {
    id: 'ad-enum-simulator',
    title: '10. Active Directory Enum Range',
    category: 'Red Team',
    difficulty: 'Hard',
    xp: 260,
    targetIp: '10.10.14.100',
    hostname: 'dc-range',
    user: 'domain_user',
    brief:
      'Analyze an enterprise Active Directory domain snapshot to spot an SPN service account vulnerable to Kerberoasting and an AS-REP roastable account, then recommend gMSA hardening.',
    objectives: [
      'Inspect `ad_users.txt` and `spn_list.txt`',
      'Identify the misconfigured service account & review `hardening.md`',
      'Retrieve the Domain Audit Flag',
    ],
    quickCmds: ['ls -la', 'cat ad_users.txt', 'cat spn_list.txt', 'cat hardening.md'],
    hints: [
      'Read `spn_list.txt` to inspect the exposed service account note.',
    ],
    flag: 'CVA{use_gmsa_to_defeat_kerberoasting}',
    topology: {
      nodes: [
        { id: 'attacker', label: 'Workstation', role: 'client', color: 0x38bdf8, pos: [-2.8, 0, 0] },
        { id: 'firewall', label: 'Kerberos KDC :88', role: 'gw', color: 0xf59e0b, pos: [-0.2, 0.4, 0.5] },
        { id: 'target', label: 'DC01 (NTDS.dit)', role: 'target', color: 0xf43f5e, pos: [2.6, 0.1, -0.3] },
        { id: 'sql', label: 'MSSQL SPN', role: 'server', color: 0x10d98e, pos: [1.6, -0.9, 1.0] },
      ],
      edges: [['attacker', 'firewall'], ['firewall', 'target'], ['firewall', 'sql']],
    },
    fs: {
      '/home/domain_user': { type: 'dir', children: ['ad_users.txt', 'spn_list.txt', 'hardening.md'] },
      '/home/domain_user/ad_users.txt': {
        type: 'file',
        content: 'DOMAIN: CORP.VAJRASEC.LOCAL\n- svc_backup (DONT_REQ_PREAUTH = TRUE!) <-- AS-REP Risk\n- svc_mssql (SPN registered, weak password policy)\n- alice.soc (MFA enabled, standard user)',
      },
      '/home/domain_user/spn_list.txt': {
        type: 'file',
        content: 'MSSQLSvc/sql01.corp.vajrasec.local:1433  -> svc_mssql\nAUDIT_FLAG: CVA{use_gmsa_to_defeat_kerberoasting}',
      },
      '/home/domain_user/hardening.md': {
        type: 'file',
        content: 'Fix:\n1. Migrate service accounts to gMSA (120+ char auto-rotating passwords)\n2. Re-enable Kerberos Pre-Authentication on svc_backup\n3. Enforce Tier 0 isolation for Domain Controllers',
      },
    },
  },
];
