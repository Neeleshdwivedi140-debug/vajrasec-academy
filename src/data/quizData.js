/**
 * VajraSec Academy — Multi-Domain Certification-Style Quiz Bank
 */

export const QUIZ_DOMAINS = [
  {
    id: 'core-network',
    title: 'Networking & Core Fundamentals',
    questions: [
      {
        q: 'Which layer of the OSI model handles logical IP addressing and routing decisions?',
        opts: ['Layer 2 (Data Link)', 'Layer 3 (Network)', 'Layer 4 (Transport)', 'Layer 7 (Application)'],
        ans: 1,
        exp: 'Layer 3 (Network) deals with IP packets and routing protocols like OSPF and BGP.',
      },
      {
        q: 'Which port is default for secure HTTPS traffic over TLS?',
        opts: ['80', '22', '443', '8080'],
        ans: 2,
        exp: 'TCP/443 (and UDP/443 for HTTP/3 QUIC) carries encrypted HTTPS traffic.',
      },
      {
        q: 'What does Zero Trust security fundamentally assume?',
        opts: ['Inside LAN traffic is always safe', 'Assume breach and continuously verify every request', 'Firewalls alone stop all threats', 'Passwords never expire'],
        ans: 1,
        exp: 'Zero Trust eliminates implicit network trust and verifies identity, device posture, and least privilege continuously.',
      },
      {
        q: 'How many usable host IPs exist in a /24 subnet?',
        opts: ['256', '254', '128', '510'],
        ans: 1,
        exp: '256 total addresses minus 1 network address and 1 broadcast address = 254 usable hosts.',
      },
      {
        q: 'Which DNS record type is used to publish SPF email authentication rules?',
        opts: ['A', 'MX', 'TXT', 'PTR'],
        ans: 2,
        exp: 'SPF, DKIM, and DMARC policies are stored in DNS TXT records.',
      },
    ],
  },
  {
    id: 'web-owasp',
    title: 'Web Security & OWASP Top 10',
    questions: [
      {
        q: 'What is the cleanest permanent fix for SQL Injection?',
        opts: ['Blacklisting quotes', 'Parameterized queries / prepared statements', 'Base64 encoding inputs', 'Hiding error pages only'],
        ans: 1,
        exp: 'Prepared statements enforce strict separation between SQL syntax and user data.',
      },
      {
        q: 'Which vulnerability happens when an app fetches an attacker-supplied internal URL like 169.254.169.254?',
        opts: ['CSRF', 'SSRF', 'Clickjacking', 'DOM XSS'],
        ans: 1,
        exp: 'Server-Side Request Forgery (SSRF) abuses backend HTTP clients to reach internal/metadata services.',
      },
      {
        q: 'Which HTTP response header defends against clickjacking inside iframes?',
        opts: ['Content-Security-Policy: frame-ancestors \'none\'', 'X-Powered-By', 'Access-Control-Allow-Origin: *', 'Cache-Control'],
        ans: 0,
        exp: 'frame-ancestors (and legacy X-Frame-Options) control who can frame your page.',
      },
      {
        q: 'Changing /api/orders/101 to /api/orders/102 to read another customer order is known as:',
        opts: ['Buffer Overflow', 'IDOR / BOLA', 'DNS Poisoning', 'ARP Spoofing'],
        ans: 1,
        exp: 'Insecure Direct Object Reference (IDOR) / Broken Object Level Authorization lacks ownership checks.',
      },
      {
        q: 'Which security risk arises when Access-Control-Allow-Origin mirrors arbitrary origins WITH Allow-Credentials: true?',
        opts: ['Cross-origin authenticated data theft', 'TCP SYN flood', 'Weak RSA keys', 'DNS amplification'],
        ans: 0,
        exp: 'Reflected origins with credentials allow malicious websites to read private API responses.',
      },
    ],
  },
  {
    id: 'red-blue-ops',
    title: 'Red Team, PrivEsc & SOC Defense',
    questions: [
      {
        q: 'Which Linux command displays binaries allowed to run under sudo for your user?',
        opts: ['sudo -l', 'whoami /priv', 'chmod +x', 'netstat -i'],
        ans: 0,
        exp: 'sudo -l lists permitted sudo commands and NOPASSWD privileges.',
      },
      {
        q: 'In the SANS PICERL lifecycle, what comes right after Identification?',
        opts: ['Lessons Learned', 'Containment', 'Recovery', 'Preparation'],
        ans: 1,
        exp: 'After confirming a true positive incident, teams contain it to halt further damage.',
      },
      {
        q: 'What is the main difference between YARA and Sigma?',
        opts: ['YARA matches files/memory bytes; Sigma defines vendor-agnostic SIEM log rules', 'Sigma is only for Linux', 'YARA replaces TLS', 'They are identical'],
        ans: 0,
        exp: 'YARA targets binary/file artifacts while Sigma targets structured log events in YAML.',
      },
      {
        q: 'Which Windows Event ID records a newly installed system service?',
        opts: ['4624', '7045', '4625', '1102'],
        ans: 1,
        exp: 'System Event ID 7045 logs service installations, a classic persistence/lateral movement signal.',
      },
      {
        q: 'Which cryptographic family is recommended for modern authenticated symmetric encryption?',
        opts: ['DES', 'RC4', 'AES-256-GCM or ChaCha20-Poly1305', 'AES-ECB'],
        ans: 2,
        exp: 'AEAD ciphers provide both confidentiality and tamper-detection integrity simultaneously.',
      },
    ],
  },
];
