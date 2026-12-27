/**
 * VajraSec Academy — Complete Original Cybersecurity Learning Paths (Part 2)
 * Red Teaming, PrivEsc, Active Directory, SOC/Blue Team, DFIR, Crypto, Cloud & Mobile
 */
import { LEARNING_PATHS, ROOMS_PART_1 } from './pathsData.js';

export const ROOMS_PART_2 = [
  {
    id: 'pentest-methodology-nmap',
    pathId: 'red-team',
    title: 'Pentesting Methodology & Deep Network Reconnaissance',
    difficulty: 'Intermediate',
    duration: '30 min',
    xp: 170,
    summary: 'Follow the PTES lifecycle from scoping to actionable reporting, mastering Nmap, service enumeration, and SMB/SNMP.',
    linkedLabId: 'nmap-recon-range',
    sections: [
      {
        heading: '1. The 7 Phases of PTES (Penetration Testing Execution Standard)',
        content: `1. **Pre-Engagement Interactions** — Scope, RoE, legal authorization, timelines
2. **Intelligence Gathering (OSINT)** — Passive DNS, WHOIS, certs (\`crt.sh\`), tech stack
3. **Threat Modeling** — Mapping crown-jewel assets & trust boundaries
4. **Vulnerability Analysis** — Version correlation (CVEs/NVD), misconfigs, manual validation
5. **Exploitation** — Safe, minimal proof-of-concept demonstrating real impact
6. **Post-Exploitation** — Privilege assessment, lateral risk mapping (within scope)
7. **Reporting & Retesting** — Executive summary + technical PoC + prioritized remediation`,
      },
      {
        heading: '2. High-Signal Enumeration Checklist',
        content: `\`\`\`bash
# Fast initial full port discovery, then targeted deep scripts
nmap -sV -sC -p 22,80,443,445,8080 -oA scans/target 10.10.14.20

# SMB share & anonymous enumeration (authorized lab only)
smbclient -L //10.10.14.20 -N

# DNS zone transfer check
dig axfr @10.10.14.20 lab.vajrasec.local
\`\`\``,
        defense: 'Close unused ports, enforce host-based firewalls (`ufw`/`nftables`), disable anonymous SMB/FTP/SNMPv1-v2c, and trigger IDS alerts on rapid horizontal/vertical port sweeps.',
      },
    ],
    quiz: {
      question: 'Which phase must ALWAYS occur before running any active network scan during a penetration test?',
      options: ['Exploitation', 'Post-Exploitation', 'Pre-Engagement written scope & RoE approval', 'Writing the final report'],
      answerIndex: 2,
      explanation: 'Written Rules of Engagement and authorization strictly precede any active scanning.',
    },
  },
  {
    id: 'linux-privesc-deep',
    pathId: 'red-team',
    title: 'Linux Privilege Escalation: SUID, Sudo, Cron & Capabilities',
    difficulty: 'Hard',
    duration: '35 min',
    xp: 220,
    summary: 'Systematically audit Linux hosts for misconfigured sudo rules, SUID binaries, writable cron jobs, capabilities, and kernel flaws.',
    linkedLabId: 'suid-privesc-lab',
    sections: [
      {
        heading: '1. Top 7 Linux PrivEsc Vectors',
        content: `1. **Sudo Misconfigurations (\`sudo -l\`)**: Entries allowing \`NOPASSWD\` on interpreters (\`vim\`, \`less\`, \`find\`, \`python3\`, \`tar\`, \`env\`) allow shell escapes (documented in GTFOBins).
2. **SUID/SGID Binaries**: Custom or unintended root-owned SUID binaries (\`find / -perm -4000 2>/dev/null\`).
3. **Cron Jobs**: Scheduled root scripts that are world-writable or call binaries without absolute paths (**PATH hijacking**).
4. **Linux Capabilities**: e.g., \`cap_setuid+ep\` on \`python3\` lets a normal user switch UID to 0 without full SUID! (\`getcap -r / 2>/dev/null\`).
5. **Writable \`/etc/passwd\` or \`/etc/shadow\`**: Allows adding or modifying privileged users.
6. **Exposed Credentials / Keys**: \`~/.bash_history\`, \`.env\`, \`config.php\`, SSH private keys.
7. **Unpatched Kernel / Container Escapes**: Privileged Docker socket (\`/var/run/docker.sock\`) mount.`,
        defense: 'Run automated hardening checks (Lynis, CIS Benchmarks), patch kernels promptly, never grant `NOPASSWD: ALL` or wildcard sudo entries, and monitor `auditd` for privilege escalation patterns.',
      },
    ],
    quiz: {
      question: 'Which command lists Linux file capabilities that might allow privilege escalation without setting the SUID bit?',
      options: ['getcap -r / 2>/dev/null', 'lsusb -v', 'df -h', 'uname -r'],
      answerIndex: 0,
      explanation: 'getcap recursively inspects POSIX capabilities like cap_setuid+ep assigned to binaries.',
    },
  },
  {
    id: 'windows-privesc-ad-red',
    pathId: 'red-team',
    title: 'Windows PrivEsc & Active Directory Attack Concepts',
    difficulty: 'Hard',
    duration: '35 min',
    xp: 220,
    summary: 'Unquoted service paths, token impersonation, Kerberoasting, AS-REP Roasting, Pass-the-Hash, and BloodHound defense.',
    sections: [
      {
        heading: '1. Windows Local Privilege Escalation Vectors',
        content: `- **Unquoted Service Paths**: \`C:\\Program Files\\My App\\svc.exe\` with writable parent folder lets Windows execute \`My.exe\` first.
- **Weak Service Permissions**: Low-priv user can modify binary path via \`sc config\`.
- **Token Impersonation**: Service accounts with \`SeImpersonatePrivilege\` (IIS/SQL) exploited via Potato-family techniques.
- **AlwaysInstallElevated**: Both HKLM & HKCU registry keys set to \`1\` allow MSI packages to install as SYSTEM.
- **Stored Creds / Autologon**: Cleartext remnants in registry, \`Unattend.xml\`, or \`cmdkey /list\`.`,
      },
      {
        heading: '2. Active Directory Enterprise Attack Concepts',
        content: `- **AS-REP Roasting**: Accounts with *"Do not require Kerberos preauthentication"* leak crackable AS-REP hashes.
- **Kerberoasting**: Any domain user can request TGS tickets for Service Principal Names (SPNs) and crack weak service account passwords offline.
- **Pass-the-Hash (PtH)**: Authenticating via NTLM hash without knowing the plaintext password.
- **Golden Ticket**: Compromising the \`krbtgt\` hash allows forging arbitrary domain-admin TGTs.`,
        defense: 'Use **Group Managed Service Accounts (gMSA)** with 120+ char auto-rotating passwords, enforce Kerberos pre-auth, protect Tier 0 (`krbtgt` double-reset on breach), and monitor BloodHound/AD ACL paths with PingCastle.',
      },
    ],
    quiz: {
      question: 'Which Active Directory feature automatically rotates long complex passwords for service accounts, defeating Kerberoasting?',
      options: ['NTLM v1', 'Group Managed Service Accounts (gMSA)', 'Local Guest Account', 'Anonymous LDAP Bind'],
      answerIndex: 1,
      explanation: 'gMSA provides managed 120+ character random passwords that cannot be realistically cracked offline.',
    },
  },
  {
    id: 'soc-siem-triage',
    pathId: 'blue-team',
    title: 'SOC Operations, SIEM Correlation & Alert Triage',
    difficulty: 'Intermediate',
    duration: '30 min',
    xp: 170,
    summary: 'Learn how L1/L2 SOC analysts investigate alerts in Splunk, ELK, or Wazuh, tune false positives, and escalate real incidents.',
    linkedLabId: 'soc-log-triage',
    sections: [
      {
        heading: '1. Inside a Modern SOC Tier Structure',
        content: `- **Tier 1 (Triage)**: Monitors SIEM queues, enriches alerts (IP reputation, hashes, user context), closes verified false positives, escalates true positives with timeline.
- **Tier 2 (Incident Responder)**: Deep forensics, endpoint containment, memory/disk acquisition, root-cause eradication.
- **Tier 3 (Threat Hunter / Engineer)**: Proactive hypothesis-driven hunting, writing Sigma/YARA detections, tuning SIEM rules.`,
      },
      {
        heading: '2. Essential Detection Queries (Conceptual KQL / SPL)',
        content: `\`\`\`text
# Detect 10+ failed SSH/logon events followed by success from same IP
event.outcome:("failure" OR "success") | stats count by source.ip, user.name

# Detect suspicious PowerShell encoded commands
process.name:("powershell.exe" OR "pwsh.exe") AND command_line:(*-enc* OR *-EncodedCommand*)
\`\`\`

**Key Alert Triage Checklist**:
1. Identify **Who, What, When, Where, How**
2. Check **True Positive vs False Positive** (authorized scan? admin task?)
3. Determine **Blast Radius** (single host vs lateral movement)
4. Preserve volatile evidence **before** wiping or rebooting!`,
        defense: 'Deploy open-source free SIEM/XDR stacks like **Wazuh** or **ELK Stack** alongside **Sysmon** to practice real alert triage at zero cost.',
      },
    ],
    quiz: {
      question: 'When a compromised server is identified, why should analysts capture volatile memory/logs before rebooting it?',
      options: ['Rebooting deletes RAM-resident malware, network connections, and keys', 'Rebooting upgrades the firewall', 'SIEM only reads powered-off disks', 'Memory is only used for graphics'],
      answerIndex: 0,
      explanation: 'Volatile evidence (RAM processes, sockets, injected DLLs, decryption keys) disappears immediately on reboot.',
    },
  },
  {
    id: 'wireshark-ids-yara',
    pathId: 'blue-team',
    title: 'Packet Analysis (Wireshark), IDS/IPS, YARA & Sigma',
    difficulty: 'Intermediate',
    duration: '30 min',
    xp: 180,
    summary: 'Spot C2 beacons, cleartext exfiltration, and anomalies in PCAPs, and author portable YARA and Sigma detection rules.',
    sections: [
      {
        heading: '1. Essential Wireshark Display Filters',
        content: `\`\`\`text
ip.addr == 10.10.14.20 && tcp.port == 443
http.request.method == "POST"
dns.qry.name contains "exfil"
tcp.flags.syn == 1 && tcp.flags.ack == 0
frame contains "password"
\`\`\`

**Blue Team Beacon Signs**: Regular periodic callbacks (low jitter), odd User-Agent strings, high-entropy long DNS subdomains (DNS tunneling), self-signed TLS certs with weird subjects.`,
      },
      {
        heading: '2. YARA (Malware Signatures) vs Sigma (SIEM Rules)',
        content: `\`\`\`yara
rule Suspicious_Macro_Dropper {
  meta:
    author = "VajraSec Lab"
    description = "Detects suspicious PowerShell download cradle strings"
  strings:
    $s1 = "DownloadString" nocase
    $s2 = "IEX(" nocase
    $s3 = "-EncodedCommand" nocase
  condition:
    2 of ($s*)
}
\`\`\`

- **YARA**: Matches binary/file/memory patterns to classify malware families.
- **Sigma**: Vendor-neutral YAML detection format convertible to Splunk, Elastic, Sentinel, or Wazuh queries.
- **Snort / Suricata**: Network IDS/IPS inspecting live traffic against signature rules.`,
      },
    ],
    quiz: {
      question: 'Which open standard lets security engineers write vendor-agnostic log detection rules in YAML?',
      options: ['HTML5', 'Sigma', 'BGP', 'SNMP'],
      answerIndex: 1,
      explanation: 'Sigma rules convert seamlessly across Splunk, Elastic, Microsoft Sentinel, QRadar, and Wazuh.',
    },
  },
  {
    id: 'incident-response-picerl',
    pathId: 'blue-team',
    title: 'Incident Response (PICERL) & Malware Analysis Basics',
    difficulty: 'Intermediate',
    duration: '25 min',
    xp: 160,
    summary: 'Follow the SANS PICERL playbook from Preparation to Lessons Learned, plus safe static vs dynamic malware triage.',
    sections: [
      {
        heading: '1. SANS 6-Phase Incident Response Lifecycle (PICERL)',
        content: `1. **Preparation** — Backups, playbooks, call trees, logging, EDR deployed
2. **Identification** — Verify IOC, scope impacted accounts/hosts, open incident ticket
3. **Containment** — Short-term (network isolate host, disable compromised account) & long-term
4. **Eradication** — Remove malware, persistence, rogue admins; patch root cause
5. **Recovery** — Restore clean systems from verified immutable backups, monitor closely
6. **Lessons Learned** — Blameless post-mortem within 1–2 weeks to harden controls`,
      },
      {
        heading: '2. Safe Malware Triage Hierarchy',
        content: `Never run unknown binaries on your personal OS! Work inside isolated snapshots:
- **Static Analysis (Basic)**: Compute SHA-256 hash, check strings, PE headers, entropy (packed?), imports (\`VirtualAlloc\`, \`CreateRemoteThread\`).
- **Dynamic Analysis**: Execute inside an isolated sandbox VM with fake DNS (INetSim), capturing Procmon, Regshot, and Wireshark traffic.
- **Advanced Static**: Disassembly/decompilation in Ghidra or x64dbg.`,
      },
    ],
    quiz: {
      question: 'In the PICERL Incident Response lifecycle, which phase immediately follows Containment?',
      options: ['Preparation', 'Eradication', 'Identification', 'Reconnaissance'],
      answerIndex: 1,
      explanation: 'Once contained to stop further spread, responders proceed to Eradication.',
    },
  },
  {
    id: 'cryptography-deep',
    pathId: 'crypto-dfir',
    title: 'Cryptography Deep Dive: AES, RSA, ECC, Hashing & PKI',
    difficulty: 'Intermediate',
    duration: '30 min',
    xp: 170,
    summary: 'Stop confusing encoding, hashing, and encryption. Master symmetric vs asymmetric math, Argon2, HMAC, and TLS trust chains.',
    linkedLabId: 'crypto-vault-lab',
    sections: [
      {
        heading: '1. Encoding vs Hashing vs Encryption',
        content: `- **Encoding (Base64, Hex, URL)**: Reversible format translation. **ZERO security.**
- **Hashing (SHA-256, BLAKE3)**: One-way fixed-length digest for integrity. For **passwords**, ALWAYS use slow memory-hard KDFs: **Argon2id**, **bcrypt**, or **scrypt** with unique per-user random salts!
- **Encryption**: Reversible confidentiality using a secret key:
  - **Symmetric**: Same key encrypts & decrypts (**AES-256-GCM**, **ChaCha20-Poly1305**). Fast for bulk data.
  - **Asymmetric**: Public/Private keypair (**RSA-3072+**, **ECC Ed25519 / X25519**). Used for key exchange and digital signatures.`,
        warning: 'Never use MD5, SHA-1, DES, RC4, or AES-ECB in new systems. Always use Authenticated Encryption (AEAD) like AES-GCM or ChaCha20-Poly1305.',
      },
      {
        heading: '2. Digital Signatures & PKI Trust Chain',
        content: `**Digital Signature**: Sender hashes the message and signs the hash with their **Private Key**. Anyone verifies using the sender's **Public Key** → guarantees **Integrity + Authenticity + Non-repudiation**.

**PKI**: Root Certificate Authority (CA) → Intermediate CA → Leaf Domain Certificate. Browsers trust certificates signed by CAs inside their OS/browser trust store.`,
      },
    ],
    quiz: {
      question: 'Which algorithm is strongly recommended by OWASP for securely hashing user passwords?',
      options: ['Base64', 'MD5', 'Argon2id', 'AES-ECB'],
      answerIndex: 2,
      explanation: 'Argon2id is a modern, memory-hard password hashing function resilient to GPU/ASIC cracking.',
    },
  },
  {
    id: 'dfir-forensics-deep',
    pathId: 'crypto-dfir',
    title: 'Digital Forensics: Disk, Memory (Volatility) & Stego',
    difficulty: 'Intermediate',
    duration: '30 min',
    xp: 170,
    summary: 'Preserve chain of custody, verify forensic hashes, extract artifacts from RAM dumps, EXIF metadata, and hidden files.',
    linkedLabId: 'forensics-hunt-lab',
    sections: [
      {
        heading: '1. Forensic Principles & Order of Volatility',
        content: `**Chain of Custody**: Document who collected, hashed, transferred, and analyzed every piece of evidence. Always work on a **verified forensic copy** using a write blocker — never the original drive.

Order of Volatility (RFC 3227 — collect fastest-disappearing first):
1. CPU registers / cache → 2. RAM / routing / processes → 3. Swap / temp files → 4. Hard disk / SSD → 5. Remote logs → 6. Offline backups`,
      },
      {
        heading: '2. High-Value DFIR Tools',
        content: `- **Memory**: \`Volatility 3\` (\`windows.pslist\`, \`windows.netscan\`, \`windows.malfind\`)
- **Disk/Files**: \`Autopsy\`, \`Sleuth Kit (fls/icat)\`, \`FTK Imager\`, \`foremost\`
- **Metadata & Carving**: \`exiftool\`, \`binwalk -e\`, \`strings\`, \`file\`, \`steghide\``,
      },
    ],
    quiz: {
      question: 'Why do forensic investigators always compute SHA-256 hashes immediately after imaging a disk?',
      options: ['To compress disk space', 'To prove evidence integrity was never altered', 'To decrypt BitLocker', 'To speed up searching'],
      answerIndex: 1,
      explanation: 'Matching hashes before and after analysis prove the forensic image remained bit-for-bit identical.',
    },
  },
  {
    id: 'cloud-k8s-devsecops',
    pathId: 'cloud-devsec',
    title: 'Cloud Security (AWS/IAM), Docker, K8s & DevSecOps',
    difficulty: 'Advanced',
    duration: '35 min',
    xp: 210,
    summary: 'Shared Responsibility Model, IAM least privilege, S3 misconfigs, container escapes, Kubernetes RBAC, and CI/CD pipelines.',
    sections: [
      {
        heading: '1. Shared Responsibility & Cloud IAM Pitfalls',
        content: `- **IaaS / PaaS / SaaS**: Cloud provider secures the *cloud itself* (physical, hypervisor). **You** always secure data, IAM policies, identities, network rules, and application code!
- **Top Cloud Mistakes**: Public S3 buckets, wildcard IAM policies (\`"Action": "*", "Resource": "*"\`), hardcoded access keys in GitHub repos, open \`0.0.0.0/0\` security groups on port 22/3389, disabled CloudTrail logging.`,
      },
      {
        heading: '2. Containers, Kubernetes & Supply Chain Security',
        content: `- **Docker Hardening**: Run as non-root \`USER\`, minimal distroless/alpine images, read-only root filesystem, drop Linux capabilities (\`--cap-drop ALL\`), never mount \`/var/run/docker.sock\`.
- **Kubernetes Security**: Enforce strict **RBAC**, NetworkPolicies, Pod Security Standards, Secrets encrypted at rest (KMS), and scan images with **Trivy**.
- **CI/CD Supply Chain**: SAST (Semgrep), DAST (OWASP ZAP), SCA (Dependabot/Snyk), Secret Scanning (Gitleaks), SBOM generation, signed artifacts (Sigstore Cosign).`,
      },
    ],
    quiz: {
      question: 'In a Dockerfile, which practice reduces blast radius if a container process is compromised?',
      options: ['Running with --privileged', 'Running as a dedicated non-root USER with minimal image', 'Mounting /var/run/docker.sock', 'Storing API keys in ENV layers'],
      answerIndex: 1,
      explanation: 'Non-root execution and minimal packages greatly limit post-exploitation impact and escape risk.',
    },
  },
  {
    id: 'mobile-iot-sec',
    pathId: 'cloud-devsec',
    title: 'Mobile (OWASP MASVS), API Top 10 & IoT Security',
    difficulty: 'Advanced',
    duration: '25 min',
    xp: 180,
    summary: 'Secure Android/iOS apps, defend modern REST/GraphQL APIs, and harden embedded IoT devices against default creds and insecure MQTT.',
    sections: [
      {
        heading: '1. Mobile App Security (OWASP MASVS)',
        content: `- Never hardcode secrets, API keys, or crypto keys inside APKs/IPAs (trivially inspected via \`jadx\` or \`apktool\`).
- Enforce TLS with certificate pinning where warranted, secure Keystore/Keychain storage, server-side authorization checks, and root/jailbreak risk signals for high-value finance apps.`,
      },
      {
        heading: '2. API & IoT Security Essentials',
        content: `- **API Risks**: BOLA/IDOR, Mass Assignment, Unrestricted Resource Consumption (no rate limiting), GraphQL introspection/query depth DoS.
- **IoT Hardening**: Change default firmware credentials, disable Telnet/UART debug headers in production, sign OTA firmware updates cryptographically, enforce TLS + auth on **MQTT** brokers (port 8883 instead of 1883).`,
      },
    ],
    quiz: {
      question: 'Which port is used for encrypted MQTT-over-TLS communication in hardened IoT deployments?',
      options: ['23', '80', '1883', '8883'],
      answerIndex: 3,
      explanation: 'Port 1883 is plaintext MQTT; port 8883 uses TLS encryption.',
    },
  },
];

export const ALL_ROOMS = [...ROOMS_PART_1, ...ROOMS_PART_2];
export { LEARNING_PATHS };
