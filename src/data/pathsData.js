/**
 * VajraSec Academy — Complete Original Cybersecurity Learning Paths (Part 1)
 * 8 Learning Paths • Deep theory, real examples, tables, defense notes, & quiz checkpoints
 */

export const LEARNING_PATHS = [
  {
    id: 'fundamentals',
    title: 'Pre-Security & Core Ethics',
    shortTitle: 'Fundamentals',
    icon: 'shield',
    color: '#10d98e',
    colorHex: 0x10d98e,
    level: 'Beginner',
    desc: 'CIA Triad, Zero Trust, Cyber Kill Chain, MITRE ATT&CK, legal rules of engagement, and how the web works.',
    coords: [2.4, 1.1, 0.8],
  },
  {
    id: 'networking',
    title: 'Computer Networking Mastery',
    shortTitle: 'Networking',
    icon: 'network',
    color: '#38bdf8',
    colorHex: 0x38bdf8,
    level: 'Beginner',
    desc: 'OSI 7 layers, TCP/IP, 3-way handshake, IPv4/CIDR subnetting, DNS, DHCP, NAT, ARP, routing, and ports.',
    coords: [-2.3, 1.3, 1.0],
  },
  {
    id: 'os-scripting',
    title: 'Linux, Windows & Scripting',
    shortTitle: 'OS & Code',
    icon: 'terminal',
    color: '#f59e0b',
    colorHex: 0xf59e0b,
    level: 'Beginner–Int',
    desc: 'Linux FHS, permissions, systemd, SSH, Windows internals, PowerShell, Active Directory basics, Bash & Python.',
    coords: [0.2, 2.3, -1.2],
  },
  {
    id: 'web-sec',
    title: 'Web App Security (OWASP)',
    shortTitle: 'Web Hacking',
    icon: 'globe',
    color: '#f43f5e',
    colorHex: 0xf43f5e,
    level: 'Intermediate',
    desc: 'Deep dive into SQLi, XSS, CSRF, SSRF, IDOR, JWT flaws, XXE, LFI/RFI, SSTI, Deserialization & API security.',
    coords: [2.1, -1.2, -1.1],
  },
  {
    id: 'red-team',
    title: 'Pentesting & Red Teaming',
    shortTitle: 'Red Team',
    icon: 'radar',
    color: '#fb7185',
    colorHex: 0xfb7185,
    level: 'Int–Advanced',
    desc: 'PTES methodology, Nmap recon, exploitation, Linux/Windows PrivEsc, shells, and Active Directory attacks.',
    coords: [-2.0, -1.3, -1.0],
  },
  {
    id: 'blue-team',
    title: 'SOC, Blue Team & IR',
    shortTitle: 'Blue Team',
    icon: 'shieldCheck',
    color: '#2dd4bf',
    colorHex: 0x2dd4bf,
    level: 'Int–Advanced',
    desc: 'SIEM log triage, Wireshark packet analysis, Snort/Suricata IDS, Sysmon, YARA, Sigma, and PICERL Incident Response.',
    coords: [-0.2, -2.2, 1.3],
  },
  {
    id: 'crypto-dfir',
    title: 'Cryptography & DFIR',
    shortTitle: 'Crypto & DFIR',
    icon: 'fingerprint',
    color: '#60a5fa',
    colorHex: 0x60a5fa,
    level: 'Intermediate',
    desc: 'AES, RSA, ECC, SHA-256, Argon2, HMAC, PKI, disk & memory forensics, steganography, and timeline analysis.',
    coords: [1.5, 0.4, -2.2],
  },
  {
    id: 'cloud-devsec',
    title: 'Cloud, K8s, Mobile & IoT',
    shortTitle: 'Cloud & IoT',
    icon: 'cloud',
    color: '#fbbf24',
    colorHex: 0xfbbf24,
    level: 'Advanced',
    desc: 'AWS/Azure IAM least privilege, S3 misconfigs, Docker & Kubernetes RBAC, CI/CD supply chain, OWASP MASVS & IoT.',
    coords: [-1.4, -0.2, 2.2],
  },
];

export const ROOMS_PART_1 = [
  {
    id: 'cia-mitre-ethics',
    pathId: 'fundamentals',
    title: 'CIA Triad, Kill Chain, MITRE ATT&CK & Cyber Law',
    difficulty: 'Beginner',
    duration: '25 min',
    xp: 120,
    summary: 'The bedrock theory behind every offensive and defensive decision, plus strict legal authorization boundaries.',
    linkedLabId: 'linux-first-blood',
    sections: [
      {
        heading: '1. The CIA Triad & Security Pillars (AAA)',
        content: `Every security control on earth protects one or more of three core properties (**CIA Triad**):

- **Confidentiality**: Only authorized identities can read sensitive data. Enforced via encryption (AES-256, TLS 1.3), access controls (RBAC/ABAC), and MFA.
- **Integrity**: Data remains accurate and unaltered during storage or transit. Enforced via cryptographic hashes (SHA-256), HMAC, digital signatures, and immutable audit logs.
- **Availability**: Systems stay reachable when legitimate users need them. Enforced via redundancy, load balancers, DDoS protection, rate limiting, and tested 3-2-1 backups.

Extended security uses **AAA**:
- **Authentication** (Who are you?) — Password + FIDO2/Passkey/TOTP
- **Authorization** (What can you access?) — Least privilege policies
- **Accounting** (What did you do?) — Tamper-evident SIEM audit logs`,
        defense: 'Always map every vulnerability you study back to CIA. For example: Ransomware breaks Availability (and Confidentiality in double-extortion); SQLi often breaks Confidentiality + Integrity.',
      },
      {
        heading: '2. Cyber Kill Chain vs MITRE ATT&CK vs Zero Trust',
        content: `Two classic frameworks help defenders model intrusions:

### Lockheed Martin Cyber Kill Chain (Linear 7 Stages)
1. **Reconnaissance** — Passive/active target gathering
2. **Weaponization** — Pairing exploit with payload
3. **Delivery** — Email phishing, drive-by download, USB, exposed service
4. **Exploitation** — Triggering a code or logic flaw
5. **Installation** — Establishing persistence (cron, service, registry)
6. **Command & Control (C2)** — Covert channel back to operator
7. **Actions on Objectives** — Exfiltration, disruption, or lateral movement

### MITRE ATT&CK Matrix (Non-Linear TTPs)
Maps real-world adversary **Tactics** (the *why*, e.g., Initial Access, Credential Access, Lateral Movement), **Techniques** (the *how*, e.g., T1059 Command & Scripting Interpreter), and **Procedures** (exact tooling/steps).

### Zero Trust Architecture
Core rule: **"Never trust, always verify — assume breach."** Replace flat castle-and-moat VPNs with continuous identity verification, micro-segmentation, device posture checks, and least-privilege JIT access.`,
      },
      {
        heading: '3. Legal Boundaries & Rules of Engagement (Mandatory)',
        content: `Authorized security testing differs from crime by **one decisive document: written permission**.

- **India**: IT Act 2000 **Section 43** (unauthorized access/data extraction penalty) and **Section 66** (criminal hacking up to 3 years imprisonment/fine).
- **USA**: Computer Fraud and Abuse Act (**CFAA**, 18 U.S.C. § 1030).
- **UK**: Computer Misuse Act 1990 (**CMA**).
- **Rules of Engagement (RoE)**: Defines exact IP ranges/domains in scope, allowed testing windows, prohibited actions (no DoS, no data destruction), and emergency contact escalation.
- **Responsible Disclosure / Coordinated Vulnerability Disclosure (CVD)**: Report privately via \`security.txt\` or bug bounty platform (HackerOne, Bugcrowd, Intigriti) with safe proof-of-concept.`,
        warning: 'Never scan, probe, or exploit any IP, website, or Wi-Fi network you do not own or hold explicit written permission to test. Use VajraSec local simulated labs and legal platforms for practice.',
      },
    ],
    quiz: {
      question: 'Which property of the CIA Triad is primarily violated when an attacker silently modifies database account balances without leaking them?',
      options: ['Confidentiality', 'Integrity', 'Availability', 'Non-repudiation only'],
      answerIndex: 1,
      explanation: 'Unauthorized alteration of data violates Integrity.',
    },
  },
  {
    id: 'how-web-works',
    pathId: 'fundamentals',
    title: 'How the Web Works: DNS, HTTP, TLS 1.3 & Sessions',
    difficulty: 'Beginner',
    duration: '25 min',
    xp: 120,
    summary: 'Trace every byte from typing a URL in your browser to encrypted TLS responses, headers, cookies, and REST APIs.',
    linkedLabId: 'hidden-web-dir',
    sections: [
      {
        heading: '1. DNS Resolution Chain',
        content: `When you request \`https://example.com\`, DNS resolves the human-readable domain to an IP address:
1. Browser & OS cache (\`/etc/hosts\`)
2. Recursive Resolver (ISP, \`1.1.1.1\`, \`8.8.8.8\`)
3. Root Nameserver (\`.\`)
4. TLD Nameserver (\`.com\`)
5. Authoritative Nameserver (\`example.com\`)

Key DNS Record Types: \`A\` (IPv4), \`AAAA\` (IPv6), \`CNAME\` (alias), \`MX\` (mail), \`TXT\` (SPF/DKIM/DMARC verification), \`NS\` (delegation), \`PTR\` (reverse lookup).`,
        defense: 'Enable DNSSEC to prevent cache poisoning, and configure strict SPF, DKIM, and DMARC TXT records to stop email spoofing.',
      },
      {
        heading: '2. HTTP Request/Response Anatomy & Security Headers',
        content: `HTTP is stateless text (HTTP/1.1) or multiplexed binary frames (HTTP/2 & HTTP/3 over QUIC).

\`\`\`http
GET /api/v1/profile HTTP/1.1
Host: lab.vajrasec.local
Authorization: Bearer <token>
Cookie: session_id=9f8a7c; HttpOnly; Secure; SameSite=Lax
User-Agent: Mozilla/5.0
\`\`\`

Common Status Codes:
- **2xx** Success (\`200 OK\`, \`201 Created\`, \`204 No Content\`)
- **3xx** Redirect (\`301\`, \`302\`, \`304 Not Modified\`)
- **4xx** Client Error (\`400\`, \`401 Unauthorized\`, \`403 Forbidden\`, \`404\`, \`429 Too Many Requests\`)
- **5xx** Server Error (\`500\`, \`502\`, \`503\`)`,
        table: {
          headers: ['Security Header', 'Protection Purpose'],
          rows: [
            ['Content-Security-Policy', 'Restricts script/style/connect origins to prevent XSS & data exfiltration'],
            ['Strict-Transport-Security', 'Forces browsers to use HTTPS exclusively (prevents downgrade/MITM)'],
            ['X-Content-Type-Options: nosniff', 'Stops MIME-type confusion attacks'],
            ['X-Frame-Options / frame-ancestors', 'Prevents clickjacking inside invisible iframes'],
            ['Referrer-Policy', 'Limits sensitive URL leakage in Referer headers'],
          ],
        },
      },
      {
        heading: '3. TLS 1.3 Handshake & Cookie Attributes',
        content: `Modern **TLS 1.3** completes in **1-RTT** (single round trip):
- ClientHello sends supported cipher suites + ephemeral **ECDHE** key share.
- ServerHello sends its chosen cipher, key share, **X.509 Certificate**, and signature.
- Both derive identical symmetric **session keys** (e.g., AES-256-GCM or ChaCha20-Poly1305) with **Perfect Forward Secrecy (PFS)**.

Cookie flags every defender must verify:
- \`HttpOnly\` — JavaScript (\`document.cookie\`) cannot read the cookie (blunts XSS session theft).
- \`Secure\` — Sent over HTTPS only.
- \`SameSite=Lax\` or \`Strict\` — Mitigates cross-site request forgery (CSRF).`,
      },
    ],
    quiz: {
      question: 'Which cookie flag prevents client-side JavaScript from reading a session cookie during an XSS attack?',
      options: ['Secure', 'HttpOnly', 'Path=/', 'Max-Age'],
      answerIndex: 1,
      explanation: 'HttpOnly hides the cookie from JavaScript APIs like document.cookie.',
    },
  },
  {
    id: 'osi-tcp-ip',
    pathId: 'networking',
    title: 'OSI 7 Layers, TCP/IP Model & 3-Way Handshake',
    difficulty: 'Beginner',
    duration: '30 min',
    xp: 140,
    summary: 'Understand encapsulation, frames vs packets vs segments, TCP flags, UDP tradeoffs, and key ports by heart.',
    linkedLabId: 'nmap-recon-range',
    sections: [
      {
        heading: '1. The OSI 7-Layer Model & Encapsulation',
        content: `Every network packet gets wrapped (**encapsulated**) heading down the stack and unwrapped heading up:`,
        table: {
          headers: ['Layer', 'Name', 'PDU', 'Key Protocols & Security Focus'],
          rows: [
            ['7', 'Application', 'Data', 'HTTP/S, DNS, SSH, SMTP, FTP, SMB — WAF, Auth, Input validation'],
            ['6', 'Presentation', 'Data', 'TLS/SSL, JSON, ASCII, Encryption, Encoding'],
            ['5', 'Session', 'Data', 'RPC, NetBIOS, TLS sessions — Session fixation & timeouts'],
            ['4', 'Transport', 'Segment / Datagram', 'TCP, UDP, Port numbers — Firewall rules, SYN flood defense'],
            ['3', 'Network', 'Packet', 'IPv4/IPv6, ICMP, OSPF, BGP — Routing ACLs, IP spoofing defense'],
            ['2', 'Data Link', 'Frame', 'Ethernet, MAC, ARP, VLAN (802.1Q) — DAI, Port Security'],
            ['1', 'Physical', 'Bits', 'Fiber, Cat6, RF/Wi-Fi — Physical access locks, tempest'],
          ],
        },
      },
      {
        heading: '2. TCP 3-Way Handshake & Flags',
        content: `TCP guarantees reliable, ordered delivery via sequence numbers and flags (**SYN, ACK, FIN, RST, PSH, URG**):

\`\`\`text
Client                        Server
  | ---- SYN (seq=x) ---------> |
  | <--- SYN-ACK (seq=y,ack=x+1)|
  | ---- ACK (ack=y+1) -------> |
  [ Established Bidirectional Stream ]
\`\`\`

**Why Nmap uses SYN scan (\`-sS\`)**: It sends \`SYN\`. If \`SYN-ACK\` returns, port is **open** — Nmap immediately replies \`RST\` instead of completing the handshake (faster & historically stealthier).`,
        defense: 'Enable TCP SYN cookies on Linux kernels (`net.ipv4.tcp_syncookies = 1`) to resist SYN-flood denial of service.',
      },
      {
        heading: '3. Essential Ports & Protocols Reference',
        content: `Memorize these high-value ports for both pentesting and SOC analysis:`,
        table: {
          headers: ['Port', 'Proto', 'Service', 'Typical Security Risk'],
          rows: [
            ['21', 'TCP', 'FTP', 'Cleartext creds, anonymous login'],
            ['22', 'TCP', 'SSH', 'Weak passwords, exposed keys'],
            ['23', 'TCP', 'Telnet', 'Unencrypted remote shell (always disable)'],
            ['25 / 587', 'TCP', 'SMTP', 'Open relay, user enum (VRFY)'],
            ['53', 'UDP/TCP', 'DNS', 'Zone transfer (AXFR), tunneling'],
            ['80 / 443', 'TCP', 'HTTP / HTTPS', 'Web app OWASP Top 10 flaws'],
            ['88', 'TCP/UDP', 'Kerberos', 'AS-REP / Kerberoasting in AD'],
            ['139 / 445', 'TCP', 'SMB', 'Null sessions, EternalBlue, shares'],
            ['161', 'UDP', 'SNMP', 'Default community strings (public/private)'],
            ['389 / 636', 'TCP', 'LDAP / LDAPS', 'AD enumeration, cleartext bind'],
            ['1433 / 3306 / 5432', 'TCP', 'MSSQL / MySQL / PG', 'Exposed DBs, weak creds, SQLi'],
            ['3389', 'TCP', 'RDP', 'Brute force, BlueKeep, lateral move'],
            ['6379', 'TCP', 'Redis', 'Unauthenticated RCE / data dump'],
          ],
        },
      },
    ],
    quiz: {
      question: 'In a TCP 3-way handshake, what flags does the server reply with after receiving an initial SYN packet on an open port?',
      options: ['ACK only', 'SYN-ACK', 'FIN-ACK', 'RST-SYN'],
      answerIndex: 1,
      explanation: 'The server acknowledges the client SYN and sends its own SYN via SYN-ACK.',
    },
  },
  {
    id: 'subnetting-nat-arp',
    pathId: 'networking',
    title: 'IPv4, CIDR Subnetting, NAT, ARP & Routing',
    difficulty: 'Beginner',
    duration: '25 min',
    xp: 130,
    summary: 'Master CIDR math quickly, understand RFC 1918 private networks, ARP spoofing mechanics, and firewall segmentation.',
    sections: [
      {
        heading: '1. Private IP Ranges (RFC 1918) & CIDR Cheat Sheet',
        content: `Private non-routable IPv4 spaces used inside LANs, labs, and cloud VPCs:
- \`10.0.0.0/8\` (16.7 million addresses — enterprise & VPN labs)
- \`172.16.0.0/12\` (1 million addresses — Docker & internal nets)
- \`192.168.0.0/16\` (65,536 addresses — home & small office)
- \`127.0.0.0/8\` (Loopback — \`localhost\`)

**Quick CIDR Formula**:
Total IPs = \`2^(32 - prefix)\` • Usable Host IPs = \`Total - 2\` (subtract network & broadcast).`,
        table: {
          headers: ['CIDR', 'Subnet Mask', 'Total IPs', 'Usable Hosts'],
          rows: [
            ['/32', '255.255.255.255', '1', '1 (single host)'],
            ['/28', '255.255.255.240', '16', '14'],
            ['/26', '255.255.255.192', '64', '62'],
            ['/24', '255.255.255.0', '256', '254'],
            ['/16', '255.255.0.0', '65,536', '65,534'],
          ],
        },
      },
      {
        heading: '2. ARP, Switching & VLAN Segmentation',
        content: `**ARP (Address Resolution Protocol)** maps IPv4 addresses to Layer 2 MAC addresses inside a local broadcast domain. Because ARP is stateless and unauthenticated, an attacker on the same LAN can send forged ARP replies (**ARP Spoofing / Poisoning**) to position themselves as a Man-in-the-Middle (MITM).

**NAT (Network Address Translation)** rewrites private source IPs to a shared public IP at the router edge (PAT uses unique source ports to track flows).`,
        defense: 'Defend Layer 2 using Dynamic ARP Inspection (DAI), DHCP Snooping, IEEE 802.1X port authentication, and strict VLAN segmentation (separate Guest, IoT, User, Server, and Management networks).',
      },
    ],
    quiz: {
      question: 'How many usable host IP addresses are inside a /26 IPv4 subnet?',
      options: ['64', '62', '30', '126'],
      answerIndex: 1,
      explanation: '2^(32-26) = 64 total addresses minus network and broadcast = 62 usable hosts.',
    },
  },
  {
    id: 'linux-deep',
    pathId: 'os-scripting',
    title: 'Linux Internals, FHS, Permissions, SUID & Logs',
    difficulty: 'Beginner',
    duration: '35 min',
    xp: 160,
    summary: 'Everything from navigating the filesystem hierarchy to understanding octal permissions, processes, cron, and audit logs.',
    linkedLabId: 'suid-privesc-lab',
    sections: [
      {
        heading: '1. Linux Filesystem Hierarchy (FHS) Essentials',
        content: `Key directories you live inside during labs and incident response:
- \`/etc\` — System configs (\`/etc/passwd\`, \`/etc/shadow\`, \`/etc/ssh/sshd_config\`, \`/etc/crontab\`)
- \`/var/log\` — Logs (\`auth.log\`, \`syslog\`, \`nginx/access.log\`, \`audit/audit.log\`)
- \`/home\` & \`/root\` — User home directories & SSH keys (\`~/.ssh/authorized_keys\`)
- \`/tmp\` & \`/dev/shm\` — World-writable temporary & RAM-backed dirs (often watched by EDR!)
- \`/proc\` — Virtual runtime process info (\`/proc/PID/cmdline\`, \`/proc/net/tcp\`)
- \`/opt\` — Custom third-party apps & tools`,
      },
      {
        heading: '2. Permissions, Octal Math & Special Bits (SUID/SGID/Sticky)',
        content: `Every file has \`owner : group : other\` with \`r=4, w=2, x=1\`:

\`\`\`text
-rwsr-xr-x 1 root root 54K /usr/bin/passwd
   ^
   s in owner execute slot = SUID bit (runs with file OWNER's privileges!)
\`\`\`

- **SUID (4000)**: Executable runs as its file owner (often \`root\`). Dangerous if misconfigured on binaries like \`find\`, \`vim\`, \`python3\`, \`tar\`, \`bash\`.
- **SGID (2000)**: Runs with group privilege (or inherits directory group).
- **Sticky Bit (1000)**: Used on \`/tmp\` so only the file owner or root can delete files.

Common inspection commands:
\`\`\`bash
find / -perm -4000 -type f 2>/dev/null
chmod 600 ~/.ssh/id_rsa
ls -la /etc/cron.d /var/spool/cron/crontabs
\`\`\``,
        defense: 'Remove unnecessary SUID bits, mount `/tmp` and `/var/tmp` with `noexec,nosuid,nodev`, enforce AppArmor/SELinux, and log privileged executions with `auditd`.',
      },
    ],
    quiz: {
      question: 'What does the numeric permission mode 600 grant on an SSH private key file?',
      options: ['Read/Write/Execute for everyone', 'Read/Write for owner only, nothing for group/others', 'Read-only for owner', 'Read/Execute for owner and group'],
      answerIndex: 1,
      explanation: '6 = r(4)+w(2) for owner; 0 for group; 0 for others. SSH rejects private keys with looser permissions.',
    },
  },
  {
    id: 'windows-ad-basics',
    pathId: 'os-scripting',
    title: 'Windows Internals, PowerShell & Active Directory Core',
    difficulty: 'Intermediate',
    duration: '30 min',
    xp: 160,
    summary: 'NTFS ACLs, Registry hives, Event IDs, Services, Kerberos vs NTLM, and why 90% of enterprises run Active Directory.',
    sections: [
      {
        heading: '1. Windows Security Architecture',
        content: `Key Windows concepts for both Red and Blue teams:
- **SAM & SYSTEM Hives**: Store local account NTLM password hashes (protected by LSASS & SysKey).
- **UAC (User Account Control)**: Splits administrator login tokens into filtered standard vs elevated tokens.
- **Registry Hives**: \`HKLM\` (machine-wide), \`HKCU\` (current user), \`HKCR\`, \`HKU\`, \`HKCC\`. Persistence often hides in \`Run\` / \`RunOnce\` keys.
- **NTFS & ACLs**: Granular permissions checked via \`icacls\`.`,
      },
      {
        heading: '2. Active Directory (AD) Objects & Kerberos Auth',
        content: `Active Directory organizes corporate identities into **Forests → Domains → Organizational Units (OUs) → Users, Computers, Groups, GPOs**.

- **Domain Controller (DC)**: Runs LDAP (389/636), Kerberos (88), DNS (53), and stores \`NTDS.dit\`.
- **Kerberos Flow (Simplified)**:
  1. **AS-REQ / AS-REP**: User authenticates to KDC and receives a **TGT** (Ticket Granting Ticket).
  2. **TGS-REQ / TGS-REP**: User presents TGT to ask for a **Service Ticket (TGS)** for a specific SPN (e.g., MSSQL/HTTP).
  3. **AP-REQ**: Service validates the encrypted ticket — password never crosses the wire!

Critical Windows Security Event IDs to memorize:
- \`4624\` Successful logon • \`4625\` Failed logon • \`4672\` Special privileges assigned
- \`4688\` Process creation • \`4720\` Account created • \`4769\` Kerberos TGS requested • \`7045\` New service installed`,
        defense: 'Enable PowerShell Script Block Logging (Event ID 4104), Constrained Language Mode, Credential Guard, and tiered admin models (Tier 0 DC isolation).',
      },
    ],
    quiz: {
      question: 'Which Windows Security Event ID indicates a failed logon attempt?',
      options: ['4624', '4625', '7045', '4769'],
      answerIndex: 1,
      explanation: '4624 is successful logon; 4625 is failed logon (crucial for spotting brute force / password spraying).',
    },
  },
  {
    id: 'bash-python-sec',
    pathId: 'os-scripting',
    title: 'Bash & Python for Security Automation',
    difficulty: 'Beginner',
    duration: '25 min',
    xp: 140,
    summary: 'Write fast one-liners to triage logs, parse IPs, validate hashes, and build safe defensive automation scripts.',
    sections: [
      {
        heading: '1. Essential Bash Pipeline Patterns',
        content: `In security labs and SOC investigations, Unix pipes replace expensive GUIs:

\`\`\`bash
# Top 10 source IPs hitting an Nginx server
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -n 10

# Find all failed SSH logins with source IP
grep "Failed password" /var/log/auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -rn

# Search recursively for accidentally committed secrets (safe audit)
grep -rnE "(API_KEY|SECRET|PASSWORD)=" ./src/
\`\`\``,
      },
      {
        heading: '2. Python Security Scripting Hygiene',
        content: `Always use safe libraries and avoid dangerous sinks like \`eval()\`, \`exec()\`, \`pickle.loads()\`, or \`os.system(user_input)\`.

\`\`\`python
import hashlib, hmac

def verify_integrity(data: bytes, expected_hex: str) -> bool:
    actual = hashlib.sha256(data).hexdigest()
    # Constant-time compare prevents timing side-channel attacks
    return hmac.compare_digest(actual, expected_hex)
\`\`\``,
        defense: 'Always pass command arguments as a list to `subprocess.run(["ls", path], shell=False)` instead of interpolating strings with `shell=True`.',
      },
    ],
    quiz: {
      question: 'Why should developers use hmac.compare_digest() instead of == when verifying cryptographic hashes or tokens?',
      options: ['It compresses strings faster', 'It prevents timing side-channel attacks', 'It encrypts the comparison', 'It bypasses UTF-8 checks'],
      answerIndex: 1,
      explanation: 'Constant-time comparison avoids leaking how many leading characters matched via microsecond timing differences.',
    },
  },
  {
    id: 'owasp-sqli-injection',
    pathId: 'web-sec',
    title: 'Injection Mastery: SQLi, Command Injection & SSTI',
    difficulty: 'Intermediate',
    duration: '35 min',
    xp: 180,
    summary: 'Understand how untrusted input breaks interpreter boundaries and how parameterized queries eradicate SQLi permanently.',
    linkedLabId: 'sqli-sandbox-lab',
    sections: [
      {
        heading: '1. SQL Injection (SQLi) Types & Mechanics',
        content: `SQLi occurs when user data is concatenated directly into a SQL statement:
\`\`\`sql
-- Vulnerable query pattern (never write this!)
SELECT id, name FROM users WHERE email = '$input';
\`\`\`

Major SQLi Classes:
- **In-Band (Union-Based)**: Merges attacker-controlled \`UNION SELECT\` rows directly into the HTTP response.
- **In-Band (Error-Based)**: Triggers verbose database syntax errors leaking schema/version data.
- **Blind Boolean-Based**: Infers data 1 bit at a time via true/false page differences.
- **Blind Time-Based**: Uses \`SLEEP(5)\` / \`pg_sleep(5)\` to infer data from response latency.
- **Out-of-Band (OOB)**: Forces DB server to emit DNS/HTTP callbacks.`,
        defense: 'Use **Parameterized Queries (Prepared Statements)** everywhere — input is bound strictly as data, never executable SQL grammar. Apply least-privilege DB accounts and disable verbose errors.',
      },
      {
        heading: '2. OS Command Injection & SSTI',
        content: `**OS Command Injection**: Happens when apps pass user input into a shell (\`ping -c 1 $host\`). Metacharacters like \`;\`, \`&&\`, \`|\`, and \`$(...)\` chain arbitrary shell commands.

**Server-Side Template Injection (SSTI)**: Occurs when user input is compiled directly as a template (Jinja2, Twig, Freemarker) instead of passed as a template variable. E.g., rendering \`{{7*7}}\` outputting \`49\` signals template evaluation.`,
        defense: 'Avoid invoking shells completely (use native APIs/SDKs). For templates, always pass user data strictly as context variables (`render_template("hello.html", name=user_name)`) and sandbox template engines.',
      },
    ],
    quiz: {
      question: 'Which remediation completely eliminates SQL Injection at its root cause?',
      options: ['Stripping the word SELECT with regex', 'Parameterized queries / prepared statements', 'Client-side JavaScript validation', 'Switching from HTTP to HTTPS'],
      answerIndex: 1,
      explanation: 'Prepared statements cleanly separate SQL query structure from untrusted parameter values.',
    },
  },
  {
    id: 'owasp-xss-csrf-cors',
    pathId: 'web-sec',
    title: 'Client-Side Web: XSS, CSRF, Clickjacking & CORS',
    difficulty: 'Intermediate',
    duration: '30 min',
    xp: 170,
    summary: 'Deep breakdown of Reflected, Stored, and DOM XSS, Same-Origin Policy, CSRF tokens, and CORS misconfigurations.',
    sections: [
      {
        heading: '1. Cross-Site Scripting (XSS) — 3 Variants',
        content: `- **Reflected XSS**: Payload lives in the HTTP request (query param) and bounces back unsanitized in the immediate response.
- **Stored (Persistent) XSS**: Payload is saved in a database (comment, username, bio) and executes for every visitor viewing that record.
- **DOM-Based XSS**: Client-side JavaScript reads an untrusted **Source** (\`location.hash\`, \`location.search\`, \`postMessage\`) and writes it to a dangerous **Sink** (\`innerHTML\`, \`document.write\`, \`eval\`).`,
        defense: 'Context-aware **output encoding**, always prefer `textContent` over `innerHTML`, sanitize rich HTML via DOMPurify, set `HttpOnly` on session cookies, and enforce a strict **Content-Security-Policy (CSP)**.',
      },
      {
        heading: '2. CSRF, Clickjacking & CORS Misconfigurations',
        content: `- **CSRF (Cross-Site Request Forgery)**: Tricks a logged-in victim's browser into sending an authenticated state-changing request. Fixed with **unpredictable anti-CSRF tokens** + \`SameSite=Lax/Strict\` cookies + checking \`Origin\` headers.
- **Clickjacking**: Overlays a transparent iframe of the target site under a decoy button. Fixed with \`CSP frame-ancestors 'none'\`.
- **CORS Misconfiguration**: Dangerously reflecting arbitrary \`Origin\` headers together with \`Access-Control-Allow-Credentials: true\` lets malicious sites read authenticated API responses.`,
      },
    ],
    quiz: {
      question: 'Which DOM property safely inserts plain user text without parsing HTML or executing scripts?',
      options: ['innerHTML', 'outerHTML', 'textContent', 'document.write'],
      answerIndex: 2,
      explanation: 'textContent treats the value strictly as raw text nodes, neutralizing HTML/script injection.',
    },
  },
  {
    id: 'owasp-auth-idor-jwt',
    pathId: 'web-sec',
    title: 'Broken Access Control: IDOR, JWT & OAuth Flaws',
    difficulty: 'Intermediate',
    duration: '30 min',
    xp: 180,
    summary: 'Master OWASP A01 — horizontal vs vertical privilege escalation, insecure direct object references, and JWT audits.',
    linkedLabId: 'jwt-auth-audit',
    sections: [
      {
        heading: '1. IDOR & Broken Object Level Authorization (BOLA)',
        content: `**IDOR** happens when changing an identifier (\`/api/invoices/1042\` → \`/api/invoices/1043\`) returns another user's record because the backend checked *authentication* ("is user logged in?") without checking *ownership authorization* ("does this invoice belong to this user?").

- **Horizontal Escalation**: User A accesses User B's data.
- **Vertical Escalation**: Normal User accesses Admin-only actions.`,
        defense: 'Check object ownership server-side on EVERY request (`WHERE id = ? AND owner_id = current_user.id`). Prefer non-sequential UUIDv4 IDs as defense-in-depth (never as sole protection).',
      },
      {
        heading: '2. JWT (JSON Web Token) Security Pitfalls',
        content: `JWT structure: \`BASE64URL(Header).BASE64URL(Payload).Signature\`. Note: **Base64URL is encoding, NOT encryption!** Anyone can decode payload claims.

Classic JWT Vulnerabilities:
1. **\`alg: none\` Bypass**: Server trusts an unsigned header declaring \`none\`.
2. **Algorithm Confusion (RS256 → HS256)**: Attacker signs with the server's public key using symmetric HMAC.
3. **Weak HMAC Secret**: Offline cracking via \`hashcat -m 16500\` or \`jwt_tool\`.
4. **Missing \`exp\` / \`aud\` / \`iss\` validation** or storing secrets inside payload claims.`,
        defense: 'Hardcode allowed algorithms (`RS256`/`EdDSA`), use high-entropy secrets (>= 256-bit), keep access token lifetimes short (5–15 min), and rotate refresh tokens.',
      },
    ],
    quiz: {
      question: 'Is the payload section of a standard signed JWT (JWS) encrypted against reading by clients?',
      options: ['Yes, using AES-256', 'No, it is only Base64URL-encoded and readable by anyone', 'Only if exp is set', 'Yes, using RSA'],
      answerIndex: 1,
      explanation: 'Signed JWTs guarantee integrity, not confidentiality — never store passwords or secrets inside payload claims.',
    },
  },
  {
    id: 'owasp-ssrf-xxe-lfi',
    pathId: 'web-sec',
    title: 'Server-Side Flaws: SSRF, XXE, LFI/RFI & Deserialization',
    difficulty: 'Hard',
    duration: '35 min',
    xp: 210,
    summary: 'Deep dive into cloud metadata SSRF, XML external entities, path traversal, insecure uploads, and race conditions.',
    sections: [
      {
        heading: '1. SSRF (Server-Side Request Forgery)',
        content: `When a backend fetches a user-supplied URL (webhooks, PDF converters, URL previews), attackers redirect it to internal services or cloud metadata endpoints such as \`http://169.254.169.254/latest/meta-data/\`.`,
        defense: 'Enforce strict allowlists of domains/ports, resolve DNS and block RFC 1918 + link-local (`169.254.0.0/16`) + loopback (`127.0.0.0/8`) IPs, disable HTTP redirects, and require **AWS IMDSv2** session tokens.',
      },
      {
        heading: '2. Path Traversal (LFI), File Upload & XXE',
        content: `- **LFI / Path Traversal**: \`../../../../etc/passwd\` escapes the intended folder. Fixed by resolving canonical paths (\`realpath\`) and verifying the prefix remains inside the base directory.
- **Unsafe File Upload**: Validate extension allowlists, check magic bytes, strip metadata, rename to random UUIDs, store outside webroot/S3 with \`Content-Disposition: attachment\`, and serve from a cookieless domain.
- **XXE (XML External Entity)**: Disable DTD processing and external entity resolution in XML parsers (\`defusedxml\` in Python).
- **Insecure Deserialization**: Never deserialize untrusted binary blobs (\`pickle\`, Java \`ObjectInputStream\`, PHP \`unserialize\`). Use strict JSON schemas.`,
      },
    ],
    quiz: {
      question: 'Which AWS EC2 feature significantly reduces credential theft from SSRF vulnerabilities?',
      options: ['Enabling FTP', 'Requiring IMDSv2 with session-oriented PUT tokens', 'Using public S3 buckets', 'Disabling TLS'],
      answerIndex: 1,
      explanation: 'IMDSv2 requires a custom PUT request and HTTP header token that simple GET-based SSRF cannot forge.',
    },
  },
];
