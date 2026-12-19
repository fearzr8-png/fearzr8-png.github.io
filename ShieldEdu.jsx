import { useState, useMemo, useEffect, useRef } from "react";
import {
  Shield, ShieldCheck, Search, Sun, Moon, X, Mail, Lock, KeyRound, Database,
  Code2, Server, Wifi, Eye, ExternalLink, Check, AlertTriangle, Clock, Flag,
} from "lucide-react";

/* ==========================================================================
   DATA  — add new attacks, checklists, articles or resources here.
   All content is defensive and conceptual. No exploit code or attack steps.
   ========================================================================== */

const CATEGORIES = ["Social Engineering", "Malware", "Network Attacks", "Web Vulnerabilities", "Account Attacks"];
const LEVELS = ["Beginner", "Intermediate"];

const ATTACKS = [
  {
    id: "phishing", name: "Phishing and spear phishing", category: "Social Engineering", level: "Beginner", icon: "mail",
    summary: "Fake messages that borrow a trusted name to get you to hand over logins or click something harmful.",
    overview: "Phishing is a message, usually email or text, that pretends to come from a bank, an employer, or a delivery service. Its goal is to get you to enter a password, approve a payment, or open a harmful file. Spear phishing is the targeted version: the sender uses details about you, such as your manager's name or a project you work on, so the message feels routine.",
    flow: [
      { stage: "Lure", text: "A message arrives that looks like it comes from someone you trust and asks for quick action." },
      { stage: "Hook", text: "You are sent to a lookalike sign-in page or asked to open an attachment." },
      { stage: "Capture", text: "Your password, one-time code, or approval is collected by the sender." },
      { stage: "Misuse", text: "The attacker signs in as you, reads mail, or asks your contacts and finance team for money." },
    ],
    signs: ["Sender address does not match the organisation's real domain", "Pressure to act within hours or face a penalty", "Generic greeting on a message that claims to know your account", "Link preview shows a different address than the text suggests", "An unexpected request to skip the normal approval process"],
    protect: ["Check the full sender address, not only the display name", "Open sites from a bookmark or by typing the address yourself", "Turn on passkeys or authenticator-app sign-in", "Confirm unusual money or data requests through a second channel", "Report suspected phishing to your IT team or mail provider"],
    impact: "An accounts-payable clerk at a mid-sized company received an email that appeared to come from the CEO asking for an urgent change to a supplier's bank details. The change was made before anyone phoned the CEO. The company recovered only part of the payment.",
  },
  {
    id: "ransomware", name: "Ransomware", category: "Malware", level: "Intermediate", icon: "lock",
    summary: "Malware that locks your files or devices and demands payment to restore access.",
    overview: "Ransomware is malicious software that encrypts files so you cannot open them, then displays a demand for payment. Many groups also copy data first and threaten to publish it. It commonly arrives through phishing attachments, pirated software, or exposed remote-access services that lack strong sign-in protection.",
    flow: [
      { stage: "Entry", text: "A malicious attachment, download, or weakly protected remote service gives the attacker a foothold." },
      { stage: "Spread", text: "The malware looks for other computers and shared drives it can reach from that foothold." },
      { stage: "Lock", text: "Files are encrypted, and in many cases copied, then a demand appears on screen." },
      { stage: "Pressure", text: "Victims face downtime, a payment decision, and the risk that stolen data is published." },
    ],
    signs: ["Files suddenly have strange new extensions or will not open", "A note appears on the desktop explaining how to pay", "Backup or security software is switched off without explanation", "Unusual network activity or slow file servers outside working hours", "Attachments that ask you to enable macros or editing"],
    protect: ["Keep at least one backup offline or immutable and test restoring it", "Install system and app updates promptly", "Use multi-factor authentication on email and remote access", "Do not enable macros in files from unknown senders", "Disconnect an affected device from the network and call your IT contact right away"],
    impact: "A small dental clinic lost access to appointment records for nine days after a staff member opened a fake invoice. Because the clinic had a recent offline backup, it restored its systems without paying, but it still had to notify patients and reschedule hundreds of visits.",
  },
  {
    id: "mitm", name: "Man-in-the-middle (MitM)", category: "Network Attacks", level: "Intermediate", icon: "eye",
    summary: "An attacker quietly sits between you and a service and can read or change what passes through.",
    overview: "In a man-in-the-middle attack, someone positions themselves between your device and the service you are talking to. Traffic that is not properly encrypted, or connections where you click through certificate warnings, can be read or altered. Weak public networks and unsafe settings make this easier, while modern HTTPS makes it much harder.",
    flow: [
      { stage: "Position", text: "The attacker gets onto the path between you and the destination, often through a shared or fake network." },
      { stage: "Intercept", text: "Your traffic passes through their system before reaching the real service." },
      { stage: "Exploit", text: "Unencrypted data is read, or you are nudged to accept a bad certificate." },
      { stage: "Abuse", text: "Captured session details or credentials are reused to access your accounts." },
    ],
    signs: ["Browser warns that a connection is not private or a certificate is invalid", "A site you normally reach over HTTPS loads without the padlock", "Sudden sign-outs on sites you just used", "A network asks you to install a certificate or profile to connect", "Pages that look slightly different from usual on a shared network"],
    protect: ["Never click through certificate warnings on sign-in or payment pages", "Use a reputable VPN on networks you do not control", "Keep browsers and operating systems updated", "Prefer mobile data over unknown networks for sensitive tasks", "Do not install profiles or certificates a network asks for"],
    impact: "A traveller connected to a free airport network and ignored a certificate warning while checking email. Days later, unfamiliar sign-ins appeared on their account. They changed their password, revoked active sessions, and switched on multi-factor authentication.",
  },
  {
    id: "passwords", name: "Credential stuffing and brute force", category: "Account Attacks", level: "Beginner", icon: "key",
    summary: "Automated guessing, or reuse of leaked passwords, to break into accounts.",
    overview: "Brute force means automatically trying many password guesses. Credential stuffing takes email and password pairs leaked from one breached site and tries them on others, betting that people reuse passwords. Both are cheap and automated, so any account with a short or reused password is a realistic target.",
    flow: [
      { stage: "Collect", text: "Attackers gather leaked login lists or build a list of likely passwords." },
      { stage: "Automate", text: "Software tries those combinations against many sites at high speed." },
      { stage: "Match", text: "Accounts that reuse or use weak passwords let the attacker in." },
      { stage: "Cash in", text: "Accounts are drained, resold, or used to attack your contacts." },
    ],
    signs: ["Login alerts from places or devices you do not recognise", "Many failed sign-in notifications in a short time", "Password reset emails you did not request", "A service tells you that your email appeared in a breach", "Changes to recovery email or phone number"],
    protect: ["Use a unique password for every account, stored in a password manager", "Choose long passphrases rather than short complex strings", "Turn on multi-factor authentication, preferably passkeys or an authenticator app", "Check your email address on Have I Been Pwned and change affected passwords", "Respond to login alerts by changing the password and signing out other devices"],
    impact: "After a hobby forum was breached, one member's shared password was used to access their online shop account the same week. Since they used a password manager elsewhere, only that one reused login was affected, and the damage ended there.",
  },
  {
    id: "sqli", name: "SQL injection (concept)", category: "Web Vulnerabilities", level: "Intermediate", icon: "database",
    summary: "A website flaw where user input is mistaken for database instructions.",
    overview: "SQL injection is a flaw in how a website builds its database requests. If an application mixes what a visitor types with the commands it sends to the database, that input can be treated as part of the command instead of plain data. It is a developer-side problem that can expose stored records, and it is well understood and preventable.",
    flow: [
      { stage: "Input", text: "A site accepts text from a form, search box, or web address." },
      { stage: "Mix-up", text: "The application combines that text directly with its database command without separating the two." },
      { stage: "Misread", text: "The database cannot tell data from instructions and acts on the unexpected input." },
      { stage: "Exposure", text: "Records that should stay private may be read or changed." },
    ],
    signs: ["Unexpected database error messages appear on public pages", "Pages behave oddly when given unusual input", "Logs show strange or very long values in form fields", "Customer data turns up in places it should not be", "Security scanners flag unparameterised queries"],
    protect: ["Developers: use parameterised queries or prepared statements everywhere", "Give the application's database account only the permissions it needs", "Validate input and hide detailed errors from visitors", "Keep frameworks and libraries updated, and review code for risky query building", "Users: use unique passwords so a breach at one site does not spread"],
    impact: "A regional retailer's old product-search page built queries unsafely. A routine security review found it before it was abused, and the team replaced the code with parameterised queries and reduced the database account's permissions.",
  },
  {
    id: "xss", name: "Cross-site scripting (XSS, concept)", category: "Web Vulnerabilities", level: "Intermediate", icon: "code",
    summary: "A website flaw that lets untrusted content run as part of a trusted page.",
    overview: "Cross-site scripting happens when a website displays content from outside, such as a comment or a web address parameter, without handling it safely. The browser then treats that content as part of the page itself. Because the page is trusted, it can affect what you see or what your browser does on that site. Prevention is mostly the site owner's job.",
    flow: [
      { stage: "Submit", text: "Untrusted content is placed somewhere a site will later display it." },
      { stage: "Reflect", text: "The site shows that content to a visitor without safely encoding it." },
      { stage: "Run", text: "The visitor's browser treats the content as part of the trusted page." },
      { stage: "Effect", text: "The page may be altered or the visitor's session on that site put at risk." },
    ],
    signs: ["Pages that show text or banners the site owner did not publish", "Unexpected pop-ups or redirects while on a trusted site", "Very long or oddly formatted links that point to a familiar site", "Comments or profile fields displaying odd formatting", "Security headers missing in scanner reports"],
    protect: ["Developers: encode output and use frameworks that escape content by default", "Set a Content Security Policy to limit what a page may load", "Mark session cookies HttpOnly and Secure", "Users: be wary of unusually long links, even to familiar sites", "Keep your browser updated and sign out of sensitive sites when finished"],
    impact: "A community forum let members post formatted profile text without proper filtering. A volunteer security tester reported it, and the site's maintainers fixed the filtering and reset sessions before any members were affected.",
  },
  {
    id: "ddos", name: "Distributed denial of service (DDoS)", category: "Network Attacks", level: "Intermediate", icon: "server",
    summary: "A flood of traffic from many sources that keeps real users from reaching a service.",
    overview: "A DDoS attack overwhelms a website, game server, or network with traffic from many compromised devices at once, so genuine visitors cannot get through. It does not usually steal data. The goal is disruption, sometimes to extort a payment or to distract from another attack. Ordinary devices such as unsecured cameras can be recruited without their owners knowing.",
    flow: [
      { stage: "Recruit", text: "Attackers gather a large pool of devices, often poorly secured, or rent one." },
      { stage: "Aim", text: "The pool is pointed at a single service or network." },
      { stage: "Flood", text: "Requests arrive faster than the target can handle." },
      { stage: "Outage", text: "Real users see slow pages or errors until the traffic is filtered or stops." },
    ],
    signs: ["Sudden slowdown or timeouts with no change on your side", "Huge traffic spikes from unusual regions", "Services failing while internal systems look healthy", "A message demanding payment to stop an attack", "Smart devices at home behaving oddly or slowing the network"],
    protect: ["Site owners: use a CDN or DDoS protection service and rate limiting", "Prepare an incident plan and contact list before an attack happens", "Change default passwords on routers, cameras, and smart devices", "Install firmware updates for connected devices", "Do not pay extortion demands without advice from your provider and authorities"],
    impact: "A small online ticket seller faced a sustained traffic flood on the morning of a big sale. Because it had already placed its site behind a protection service, most customers noticed only slower pages while the provider filtered the junk traffic.",
  },
  {
    id: "wifi", name: "Public Wi-Fi eavesdropping", category: "Network Attacks", level: "Beginner", icon: "wifi",
    summary: "Watching or imitating shared networks to see what connected people send.",
    overview: "Cafe, hotel, and airport networks are shared with strangers. On a poorly configured network, someone else may be able to observe unprotected traffic. Attackers also create fake networks with believable names so people connect to them by mistake. Most sites now use HTTPS, which limits what can be seen, but caution is still wise.",
    flow: [
      { stage: "Setup", text: "An attacker joins a shared network or creates one with a believable name." },
      { stage: "Connect", text: "People join, often automatically, because the name looks right." },
      { stage: "Observe", text: "Any unprotected data or account details may be watched." },
      { stage: "Reuse", text: "Information that was exposed is used to approach your accounts." },
    ],
    signs: ["Two networks with nearly identical names", "A network that needs no password and asks for personal details on a login page", "Pop-ups asking you to install software to connect", "Browser warnings that a site is not secure", "Your device joining networks automatically without asking"],
    protect: ["Confirm the exact network name with staff before joining", "Turn off automatic joining of open networks", "Use a reputable VPN or your phone's mobile hotspot for sensitive tasks", "Only enter details on sites showing HTTPS and no browser warnings", "Turn off file sharing and sign out when finished"],
    impact: "A conference attendee joined a network called almost the same as the venue's official one. Their phone later warned about security problems on several sites. They disconnected, used mobile data for the rest of the event, and changed key passwords that evening.",
  },
];

const CHECKLISTS = [
  { id: "accounts", title: "Account security", items: [
    { t: "I use a password manager with unique passwords", tip: "Pick a manager from a reputable vendor and move your most important accounts first: email, banking, and work." },
    { t: "Multi-factor authentication is on for email and banking", tip: "Your email account resets everything else, so protect it first. Prefer an authenticator app or passkey over text messages." },
    { t: "I have set up passkeys where they are offered", tip: "Look under security settings for 'passkey'. They resist phishing because they only work on the real site." },
    { t: "My recovery email and phone number are current", tip: "Outdated recovery details can lock you out or let someone else in. Review them twice a year." },
    { t: "I check where my accounts are signed in", tip: "Most services list active devices. Sign out any you do not recognise." },
  ]},
  { id: "devices", title: "Device protection", items: [
    { t: "Automatic updates are on for my phone and computer", tip: "Updates fix known flaws that attackers actively use. Turn on automatic installs and restart when prompted." },
    { t: "My devices lock with a PIN, password, or biometrics", tip: "Use a screen lock of six digits or more and a short auto-lock time." },
    { t: "Disk or device encryption is enabled", tip: "Phones usually encrypt by default. On computers, check BitLocker or FileVault in system settings." },
    { t: "I keep an up-to-date backup that is stored separately", tip: "Aim for three copies, on two kinds of storage, with one offline or off-site. Test a restore once a year." },
    { t: "I only install apps from official stores or vendors", tip: "Avoid cracked software and unknown download sites. They are a common source of malware." },
  ]},
  { id: "habits", title: "Browsing and email habits", items: [
    { t: "I check the sender and link address before clicking", tip: "Hover over links on a computer and press and hold on a phone to preview where they lead." },
    { t: "I verify urgent requests using a different channel", tip: "If a message asks for money or credentials, call the person using a number you already have." },
    { t: "I open important sites from bookmarks, not email links", tip: "Bookmarking your bank and work sign-in pages avoids lookalike sites." },
    { t: "I know how to report a phishing message", tip: "Use the report button in your mail app or forward to your IT team. Reports help protect others." },
    { t: "I limit browser extensions to ones I need", tip: "Remove unused extensions and check permissions. Extensions can read what you view." },
  ]},
  { id: "network", title: "Network safety", items: [
    { t: "My home router uses WPA3 or WPA2 and a strong password", tip: "Open your router's settings and look for the wireless security mode. Avoid WEP or open networks." },
    { t: "I changed the router's default admin password", tip: "Default admin logins are widely known. Set a unique one and turn off remote administration." },
    { t: "Router firmware is updated", tip: "Check the router's admin page or app for updates, and turn on automatic updates if available." },
    { t: "I use a VPN or mobile data on public Wi-Fi", tip: "A reputable VPN encrypts traffic between your device and the VPN provider on shared networks." },
    { t: "Smart home devices are on a guest or separate network", tip: "Putting cameras and speakers on a guest network keeps them away from your computers and files." },
  ]},
];

const ARTICLES = [
  { id: "a1", title: "How to spot a phishing email in 30 seconds", category: "Social Engineering", read: 4, date: "Nov 18, 2026",
    excerpt: "Four quick checks that catch most fake messages before you click.",
    body: [
      "Most phishing messages share a few habits. You do not need technical skill to catch them, only a short routine you run every time a message asks you to do something.",
      "## Check the sender",
      "Look at the full address, not just the display name. A message from 'Northwind Bank' sent from a domain that is not the bank's own is a warning sign. Small spelling changes, extra words, and unusual endings are common.",
      "## Look at the pressure",
      "Phishing leans on urgency and fear: your account will close, a package will be returned, a manager needs help right now. Real organisations still give time and offer a way to verify.",
      "## Preview the link",
      "Hover over links on a computer, or press and hold on a phone, to see where they go. If it is not the address you would expect, do not open it. Go to the site yourself instead.",
      "## Verify another way",
      "If a message asks for money, a password, or a code, contact the sender using a phone number or app you already trust. Two minutes of checking is cheap compared with recovering from a compromised account.",
    ]},
  { id: "a2", title: "Why passkeys are replacing passwords", category: "Accounts", read: 5, date: "Nov 4, 2026",
    excerpt: "Passkeys are easier to use and much harder to phish. Here is how they work.",
    body: [
      "A passkey replaces your password with a pair of cryptographic keys. One stays on your device, and the other is stored by the website. You prove it is you by unlocking your device with a fingerprint, face, or PIN.",
      "## Why they resist phishing",
      "A passkey is tied to the real website's address. If you land on a lookalike page, your device simply will not offer the passkey, so there is nothing for you to type into the wrong place.",
      "## Why they help with leaks",
      "Websites store only the public half. If a site is breached, attackers get nothing they can reuse on other sites. There is no password to guess or stuff elsewhere.",
      "## Getting started",
      "Open the security settings on your email, banking, or social accounts and look for 'passkey' or 'sign in with your device'. Keep a recovery method available, and check that your passkeys sync through a trusted account so you are not locked out if a phone is lost.",
    ]},
  { id: "a3", title: "Setting up a secure home Wi-Fi router", category: "Network", read: 6, date: "Oct 22, 2026",
    excerpt: "A 20-minute checklist to harden the device that every other device depends on.",
    body: [
      "Your router connects everything in your home to the internet, so its settings matter. Most improvements take a few minutes and need no special tools.",
      "## Change the admin login",
      "Sign in to the router's admin page and replace the default admin password with a long, unique one. Turn off remote administration unless you truly need it.",
      "## Pick strong wireless security",
      "Choose WPA3 if your devices support it, otherwise WPA2 with AES. Set a long passphrase for the Wi-Fi password that you do not use elsewhere. Avoid WEP and open networks.",
      "## Update the firmware",
      "Check for firmware updates and enable automatic updates when offered. Older routers that no longer receive updates should be replaced.",
      "## Separate your devices",
      "Turn on the guest network for visitors and smart home gadgets. This keeps them away from laptops and file storage. Turn off WPS, which can weaken your protection.",
    ]},
  { id: "a4", title: "Ransomware-proof backups: the 3-2-1 rule", category: "Malware", read: 5, date: "Oct 9, 2026",
    excerpt: "A reliable backup is the single best way to recover without paying anyone.",
    body: [
      "Ransomware works because losing your files hurts. A good backup removes that leverage. The 3-2-1 rule is a simple way to build one.",
      "## What it means",
      "Keep three copies of important data: the original and two backups. Store them on two different kinds of storage, such as your computer and an external drive or cloud service. Keep one copy off-site or offline.",
      "## Why the offline copy matters",
      "Ransomware can encrypt anything that stays connected to your device, including a plugged-in backup drive. An offline or immutable copy stays out of reach.",
      "## Test your restore",
      "A backup you have never restored is a guess. Once or twice a year, restore a few files and confirm they open. Note how long a full restore would take so you can plan for it.",
    ]},
  { id: "a5", title: "Your first week with a password manager", category: "Accounts", read: 4, date: "Sep 26, 2026",
    excerpt: "A calm, step-by-step way to switch without changing everything at once.",
    body: [
      "Moving to a password manager feels big, but you can do it in small pieces. The goal is a unique password for each account, without having to remember them all.",
      "## Day one: set up and protect",
      "Install a manager from a reputable provider. Create a long master passphrase that you use nowhere else, and save the recovery information in a safe place.",
      "## Days two to four: start with what matters",
      "Change passwords for your email, banking, and work accounts first. Let the manager generate them. Each time you sign in elsewhere, save or update the entry.",
      "## Days five to seven: tighten up",
      "Turn on multi-factor authentication for the manager itself and for your email. Check the built-in breach report and fix any reused or exposed passwords it flags.",
    ]},
  { id: "a6", title: "What to do after a data breach notice", category: "Response", read: 4, date: "Sep 12, 2026",
    excerpt: "A breach email is stressful. These steps help you act in the right order.",
    body: [
      "Receiving a breach notice is common, and the right response is calm and methodical. First, confirm the notice is real by going to the company's official site or app rather than clicking the email.",
      "## Secure the account",
      "Change the password for that account and any other place you reused it. Turn on multi-factor authentication and sign out of other devices.",
      "## Think about what was exposed",
      "If the notice mentions payment details, contact your bank about monitoring or replacing the card. If identity details such as dates of birth were involved, consider a credit freeze where your country offers one.",
      "## Watch for follow-up scams",
      "Breaches are often followed by phishing that mentions the real incident. Treat any message about the breach with extra care and verify it independently.",
    ]},
];

const RESOURCES = [
  { name: "CISA: Secure Our World", type: "Government", url: "https://www.cisa.gov/secure-our-world", desc: "Plain-language tips from the US cybersecurity agency on passwords, updates, phishing, and multi-factor authentication." },
  { name: "CISA: Stop Ransomware", type: "Government", url: "https://www.cisa.gov/stopransomware", desc: "Guidance, alerts, and response checklists for preventing and recovering from ransomware." },
  { name: "NCSC (UK) guidance", type: "Government", url: "https://www.ncsc.gov.uk", desc: "Practical advice for individuals and small organisations from the UK's National Cyber Security Centre." },
  { name: "OWASP", type: "Framework", url: "https://owasp.org", desc: "The Open Worldwide Application Security Project, home of the Top 10 web application risks and free learning material." },
  { name: "NIST Cybersecurity Framework", type: "Framework", url: "https://www.nist.gov/cyberframework", desc: "A widely used structure for managing cyber risk, helpful for small teams planning a security programme." },
  { name: "Have I Been Pwned", type: "Tool", url: "https://haveibeenpwned.com", desc: "Check whether your email address has appeared in known data breaches and sign up for alerts." },
  { name: "No More Ransom", type: "Tool", url: "https://www.nomoreransom.org", desc: "A collaboration of law enforcement and security companies offering free decryption tools for some ransomware." },
  { name: "EFF Surveillance Self-Defense", type: "Learning", url: "https://ssd.eff.org", desc: "Step-by-step guides on protecting your privacy and communications, from the Electronic Frontier Foundation." },
  { name: "Stay Safe Online", type: "Learning", url: "https://staysafeonline.org", desc: "Educational resources from the National Cybersecurity Alliance for families, workplaces, and students." },
  { name: "FTC ReportFraud", type: "Government", url: "https://reportfraud.ftc.gov", desc: "Report scams and fraud, and read what to do if you have already shared information." },
];
const RES_TYPES = ["Government", "Framework", "Tool", "Learning"];
const ICONS = { mail: Mail, lock: Lock, eye: Eye, key: KeyRound, database: Database, code: Code2, server: Server, wifi: Wifi };

const PHISH_FLAGS = [
  { id: "sender", label: "alerts@northwind-secure-login.co", why: "The domain is not the bank's own. Lookalike domains that add words such as 'secure' or 'login' are a classic sign." },
  { id: "urgent", label: "Your account will be suspended in 24 hours", why: "Artificial deadlines push you to act before you think. Real banks do not threaten sudden closure by email." },
  { id: "greeting", label: "Dear Customer", why: "A genuine message about your account usually uses your name. Generic greetings suggest a mass mailing." },
  { id: "link", label: "Verify my account", why: "The button's real destination is a different address from the bank's site. Preview a link before clicking, or go to the site directly." },
];

/* ==========================================================================
   STYLES — colour tokens for both themes. Dark is the default.
   ========================================================================== */
const CSS = `
.se { --bg:#0b1324; --surface:#121c33; --surface2:#19264a; --line:#2a3b63; --text:#e9eef8; --muted:#a3b3d0;
      --safe:#34d399; --cyan:#22d3ee; --warn:#fbbf24; --risk:#f87171; --onsafe:#052e24;
      background:var(--bg); color:var(--text); min-height:100vh;
      font-family: system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; line-height:1.55; }
.se.light { --bg:#f3f6fb; --surface:#ffffff; --surface2:#e9eff8; --line:#c8d4e6; --text:#0e1a33; --muted:#44567a;
      --safe:#047857; --cyan:#0e7490; --warn:#92400e; --risk:#b91c1c; --onsafe:#ffffff; }
.se h1,.se h2,.se h3 { font-family:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif; letter-spacing:-0.01em; line-height:1.15; }
.se .surface { background:var(--surface); border:1px solid var(--line); }
.se .surface2 { background:var(--surface2); }
.se .muted { color:var(--muted); }
.se .card { background:var(--surface); border:1px solid var(--line); border-radius:10px; transition:border-color .15s, transform .15s; }
.se button.card:hover { border-color:var(--cyan); }
.se .btn { border-radius:6px; padding:.65rem 1.1rem; font-weight:600; border:1px solid var(--line); background:var(--surface2); color:var(--text); cursor:pointer; }
.se .btn:hover { border-color:var(--cyan); }
.se .btn-safe { background:var(--safe); color:var(--onsafe); border-color:var(--safe); }
.se .btn-safe:hover { filter:brightness(1.08); border-color:var(--safe); }
.se .pill { border-radius:999px; padding:.3rem .8rem; font-size:.85rem; border:1px solid var(--line); background:transparent; color:var(--muted); cursor:pointer; }
.se .pill[aria-pressed="true"] { background:var(--cyan); color:#04202a; border-color:var(--cyan); font-weight:600; }
.se.light .pill[aria-pressed="true"] { color:#fff; }
.se .tag { border-radius:4px; padding:.1rem .5rem; font-size:.78rem; border:1px solid var(--line); color:var(--muted); }
.se input { background:var(--surface2); border:1px solid var(--line); color:var(--text); border-radius:6px; padding:.55rem .8rem; width:100%; }
.se input::placeholder { color:var(--muted); }
.se a, .se button, .se input { outline-offset:2px; }
.se :focus-visible { outline:2px solid var(--cyan); }
.se .bar { height:10px; border-radius:999px; background:var(--surface2); overflow:hidden; border:1px solid var(--line); }
.se .bar > div { height:100%; background:linear-gradient(90deg,var(--warn),var(--safe)); transition:width .3s; }
.se .slide { animation: slidein .22s ease-out; }
@keyframes slidein { from { transform:translateX(24px); opacity:0; } to { transform:none; opacity:1; } }
.se .pop { animation: popin .18s ease-out; }
@keyframes popin { from { transform:scale(.98); opacity:0; } to { transform:none; opacity:1; } }
.se .flag { border:1px dashed var(--risk); border-radius:4px; background:transparent; color:inherit; cursor:pointer; padding:0 .25rem; font:inherit; text-align:left; }
.se .flag[aria-pressed="true"] { border-style:solid; background:color-mix(in srgb, var(--risk) 18%, transparent); }
.se .timeline { border-left:2px solid var(--line); margin-left:.9rem; }
@media (prefers-reduced-motion: reduce) { .se .slide, .se .pop { animation:none; } .se * { transition:none !important; } }
`;

/* ==========================================================================
   HELPERS
   ========================================================================== */
function useDialog(onClose) {
  const ref = useRef(null);
  useEffect(() => {
    const prev = document.activeElement;
    const el = ref.current;
    const focusable = () => [...el.querySelectorAll('button,[href],input,[tabindex]:not([tabindex="-1"])')];
    focusable()[0]?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") { onClose(); return; }
      if (e.key !== "Tab") return;
      const f = focusable();
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); prev?.focus?.(); };
    // eslint-disable-next-line
  }, []);
  return ref;
}

const levelColor = (l) => (l === "Beginner" ? "var(--safe)" : "var(--warn)");

function Pills({ label, options, value, onChange }) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={label}>
      <span className="muted text-sm mr-1">{label}</span>
      {["All", ...options].map((o) => (
        <button key={o} className="pill" aria-pressed={value === o} onClick={() => onChange(o)}>{o}</button>
      ))}
    </div>
  );
}

/* ==========================================================================
   NAVBAR with search
   ========================================================================== */
function Navbar({ view, setView, dark, setDark, onOpenAttack, onOpenArticle }) {
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    const hit = (...f) => f.some((x) => x.toLowerCase().includes(s));
    return [
      ...ATTACKS.filter((a) => hit(a.name, a.summary, a.category)).map((a) => ({ kind: "Attack", label: a.name, go: () => onOpenAttack(a.id) })),
      ...ARTICLES.filter((a) => hit(a.title, a.excerpt, a.category)).map((a) => ({ kind: "Article", label: a.title, go: () => onOpenArticle(a.id) })),
      ...RESOURCES.filter((r) => hit(r.name, r.desc, r.type)).map((r) => ({ kind: "Resource", label: r.name, go: () => setView("blog") })),
    ].slice(0, 7);
  }, [q]);

  const links = [["home", "Home"], ["attacks", "Attack Library"], ["defense", "Defense Guide"], ["blog", "Blog & Resources"]];
  return (
    <header className="sticky top-0 z-30 surface" style={{ borderWidth: "0 0 1px 0" }}>
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4 flex-wrap">
        <button className="flex items-center gap-2 font-bold text-lg" onClick={() => setView("home")} aria-label="ShieldEdu home" style={{ background: "none", border: 0, color: "inherit", cursor: "pointer" }}>
          <Shield size={22} style={{ color: "var(--safe)" }} /> ShieldEdu
        </button>
        <nav aria-label="Main" className="hidden md:flex gap-1">
          {links.map(([k, l]) => (
            <button key={k} onClick={() => setView(k)} aria-current={view === k ? "page" : undefined}
              className="px-3 py-1.5 rounded-md text-sm" style={{ background: view === k ? "var(--surface2)" : "transparent", color: view === k ? "var(--text)" : "var(--muted)", border: 0, cursor: "pointer", fontWeight: view === k ? 600 : 400 }}>
              {l}
            </button>
          ))}
        </nav>
        <div className="relative flex-1" style={{ minWidth: 160, maxWidth: 340, marginLeft: "auto" }}>
          <Search size={16} className="muted" style={{ position: "absolute", left: 10, top: 12 }} />
          <input aria-label="Search attacks, articles and resources" placeholder="Search the site" value={q}
            onChange={(e) => setQ(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setTimeout(() => setFocused(false), 150)}
            style={{ paddingLeft: 32 }} />
          {focused && q.trim() && (
            <ul className="card absolute left-0 right-0 mt-1 overflow-hidden" style={{ listStyle: "none", padding: 0, margin: 0, top: "100%" }}>
              {results.length === 0 && <li className="p-3 text-sm muted">Nothing found for "{q}". Try a topic like phishing or passwords.</li>}
              {results.map((r, i) => (
                <li key={i}>
                  <button className="w-full text-left px-3 py-2 text-sm flex justify-between gap-2" style={{ background: "none", border: 0, color: "inherit", cursor: "pointer" }}
                    onMouseDown={(e) => e.preventDefault()} onClick={() => { r.go(); setQ(""); }}>
                    <span>{r.label}</span><span className="tag">{r.kind}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <button className="btn" style={{ padding: ".5rem" }} onClick={() => setDark(!dark)} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
      <nav aria-label="Main mobile" className="md:hidden flex gap-1 overflow-x-auto px-4 pb-2">
        {links.map(([k, l]) => (
          <button key={k} onClick={() => setView(k)} aria-current={view === k ? "page" : undefined} className="px-3 py-1.5 rounded-md text-sm whitespace-nowrap"
            style={{ background: view === k ? "var(--surface2)" : "transparent", color: view === k ? "var(--text)" : "var(--muted)", border: 0 }}>{l}</button>
        ))}
      </nav>
    </header>
  );
}

/* ==========================================================================
   HOME: hero with an interactive "spot the red flags" email
   ========================================================================== */
function PhishDemo() {
  const [found, setFound] = useState([]);
  const toggle = (id) => setFound((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  const flag = (id) => PHISH_FLAGS.find((f) => f.id === id);
  const F = ({ id, children }) => (
    <button className="flag" aria-pressed={found.includes(id)} onClick={() => toggle(id)}>{children}</button>
  );
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <h2 className="text-xl font-bold">Spot the red flags</h2>
        <span className="text-sm" style={{ color: found.length === 4 ? "var(--safe)" : "var(--muted)" }} aria-live="polite">{found.length} of 4 found</span>
      </div>
      <p className="muted text-sm mb-3">This email is fake. Select the parts that look suspicious.</p>
      <div className="surface2 rounded-lg p-4 text-sm" style={{ border: "1px solid var(--line)" }}>
        <p className="mb-1"><span className="muted">From: </span>Northwind Bank Security &lt;<F id="sender">alerts@northwind-secure-login.co</F>&gt;</p>
        <p className="mb-3"><span className="muted">Subject: </span><F id="urgent">Your account will be suspended in 24 hours</F></p>
        <p className="mb-2"><F id="greeting">Dear Customer</F>,</p>
        <p className="mb-3">We noticed unusual activity on your account. Please confirm your details to keep your account open.</p>
        <span className="btn btn-safe" style={{ display: "inline-block", padding: 0, border: 0, background: "none" }}><F id="link">Verify my account</F></span>
      </div>
      <div className="mt-3 flex flex-col gap-2" aria-live="polite">
        {found.length === 0 && <p className="muted text-sm">Explanations appear here as you find each flag.</p>}
        {found.map((id) => (
          <p key={id} className="text-sm pop" style={{ borderLeft: "3px solid var(--risk)", paddingLeft: 10 }}>
            <strong>{flag(id).label}.</strong> {flag(id).why}
          </p>
        ))}
        {found.length === 4 && <p className="text-sm font-semibold" style={{ color: "var(--safe)" }}>You found them all. Browse the Attack Library to see how other attacks work.</p>}
      </div>
    </div>
  );
}

function Home({ setView, onOpenAttack }) {
  const totalItems = CHECKLISTS.reduce((n, c) => n + c.items.length, 0);
  const stats = [[ATTACKS.length, "attack types covered"], [totalItems, "actionable checklist items"], [RESOURCES.length + ARTICLES.length, "curated resources and articles"]];
  return (
    <>
      <section className="max-w-6xl mx-auto px-4 pt-12 pb-8 grid gap-10 lg:grid-cols-2 items-start">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold">Understand how attacks work, then make them fail.</h1>
          <p className="muted mt-5 text-lg" style={{ maxWidth: "34rem" }}>
            ShieldEdu explains common cyber threats in plain language and gives you practical checklists for protecting your accounts, devices, and network. Everything here is defensive and built for learning.
          </p>
          <div className="flex flex-wrap gap-3 mt-7">
            <button className="btn btn-safe" onClick={() => setView("attacks")}>Explore Attack Library</button>
            <button className="btn" onClick={() => setView("defense")}>Read Defense Guides</button>
          </div>
        </div>
        <PhishDemo />
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-10" aria-label="Site statistics">
        <dl className="card grid grid-cols-1 sm:grid-cols-3 text-center">
          {stats.map(([n, l], i) => (
            <div key={l} className="p-5" style={{ borderLeft: i ? "1px solid var(--line)" : 0 }}>
              <dt className="text-3xl font-bold" style={{ fontFamily: "Georgia,serif", color: "var(--cyan)" }}>{n}</dt>
              <dd className="muted text-sm">{l}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-16">
        <h2 className="text-2xl font-bold mb-4">Where most people get hurt first</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {ATTACKS.filter((a) => ["phishing", "passwords", "wifi"].includes(a.id)).map((a) => {
            const Icon = ICONS[a.icon];
            return (
              <button key={a.id} className="card p-5 text-left" onClick={() => onOpenAttack(a.id)} style={{ color: "inherit", cursor: "pointer" }}>
                <Icon size={22} style={{ color: "var(--risk)" }} />
                <h3 className="text-lg font-bold mt-3">{a.name}</h3>
                <p className="muted text-sm mt-1">{a.summary}</p>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}

/* ==========================================================================
   ATTACK LIBRARY + slide-over panel
   ========================================================================== */
function AttackLibrary({ onOpen }) {
  const [cat, setCat] = useState("All");
  const [lvl, setLvl] = useState("All");
  const list = ATTACKS.filter((a) => (cat === "All" || a.category === cat) && (lvl === "All" || a.level === lvl));
  return (
    <section className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Attack Library</h1>
      <p className="muted mt-2" style={{ maxWidth: "40rem" }}>Concept-level explanations of how common attacks unfold and what stops them. Select a card to open the full breakdown.</p>
      <div className="flex flex-col gap-3 mt-6">
        <Pills label="Category" options={CATEGORIES} value={cat} onChange={setCat} />
        <Pills label="Level" options={LEVELS} value={lvl} onChange={setLvl} />
      </div>
      {list.length === 0 ? (
        <div className="card p-8 mt-6 text-center">
          <p className="font-semibold">No attacks match these filters.</p>
          <p className="muted text-sm mt-1">Try a different category or level.</p>
          <button className="btn mt-4" onClick={() => { setCat("All"); setLvl("All"); }}>Clear filters</button>
        </div>
      ) : (
        <div className="grid gap-4 mt-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((a) => {
            const Icon = ICONS[a.icon];
            return (
              <button key={a.id} className="card p-5 text-left flex flex-col" onClick={() => onOpen(a.id)} style={{ color: "inherit", cursor: "pointer" }}>
                <div className="flex items-center justify-between">
                  <Icon size={22} style={{ color: "var(--risk)" }} />
                  <span className="tag" style={{ color: levelColor(a.level), borderColor: levelColor(a.level) }}>{a.level}</span>
                </div>
                <h3 className="text-lg font-bold mt-3">{a.name}</h3>
                <p className="muted text-sm mt-1 flex-1">{a.summary}</p>
                <span className="tag mt-4 self-start">{a.category}</span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

function AttackPanel({ attack, onClose, checks, toggle }) {
  const ref = useDialog(onClose);
  const done = attack.protect.filter((_, i) => checks[`${attack.id}:${i}`]).length;
  return (
    <div className="fixed inset-0 z-40 flex justify-end" style={{ background: "rgba(3,8,20,.6)" }} onClick={onClose}>
      <aside ref={ref} role="dialog" aria-modal="true" aria-labelledby="attack-title" onClick={(e) => e.stopPropagation()}
        className="slide surface w-full overflow-y-auto" style={{ maxWidth: 560, height: "100%", borderWidth: "0 0 0 1px" }}>
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="attack-title" className="text-2xl font-bold">{attack.name}</h2>
              <div className="flex gap-2 mt-2">
                <span className="tag">{attack.category}</span>
                <span className="tag" style={{ color: levelColor(attack.level), borderColor: levelColor(attack.level) }}>{attack.level}</span>
              </div>
            </div>
            <button className="btn" style={{ padding: ".4rem" }} onClick={onClose} aria-label="Close panel"><X size={18} /></button>
          </div>

          <h3 className="text-lg font-bold mt-6 mb-2">Overview</h3>
          <p>{attack.overview}</p>

          <h3 className="text-lg font-bold mt-6 mb-3">How it happens</h3>
          <ol className="timeline" style={{ listStyle: "none", paddingLeft: 0 }}>
            {attack.flow.map((s, i) => (
              <li key={s.stage} className="relative pl-6 pb-4">
                <span className="absolute flex items-center justify-center text-xs font-bold rounded-full"
                  style={{ left: -12, top: 0, width: 22, height: 22, background: i === attack.flow.length - 1 ? "var(--risk)" : "var(--warn)", color: "#1b1405" }}>{i + 1}</span>
                <p className="font-semibold">{s.stage}</p>
                <p className="muted text-sm">{s.text}</p>
              </li>
            ))}
          </ol>

          <h3 className="text-lg font-bold mt-4 mb-2">Warning signs</h3>
          <ul className="flex flex-col gap-2">
            {attack.signs.map((s) => (
              <li key={s} className="flex gap-2 text-sm"><AlertTriangle size={16} style={{ color: "var(--warn)", flexShrink: 0, marginTop: 3 }} />{s}</li>
            ))}
          </ul>

          <div className="flex items-center justify-between mt-6 mb-2">
            <h3 className="text-lg font-bold">How to protect yourself</h3>
            <span className="text-sm muted" aria-live="polite">{done} of {attack.protect.length} done</span>
          </div>
          <ul className="flex flex-col gap-2">
            {attack.protect.map((p, i) => {
              const k = `${attack.id}:${i}`;
              return (
                <li key={k}>
                  <label className="flex gap-3 items-start text-sm cursor-pointer card p-3">
                    <input type="checkbox" checked={!!checks[k]} onChange={() => toggle(k)} style={{ width: 18, height: 18, marginTop: 2, accentColor: "#34d399" }} />
                    <span style={{ textDecoration: checks[k] ? "line-through" : "none", opacity: checks[k] ? 0.7 : 1 }}>{p}</span>
                  </label>
                </li>
              );
            })}
          </ul>

          <h3 className="text-lg font-bold mt-6 mb-2">Real-world impact</h3>
          <p className="text-sm surface2 rounded-lg p-4" style={{ borderLeft: "3px solid var(--risk)" }}>{attack.impact}</p>
          <p className="muted text-xs mt-2">Anonymised and illustrative, shown to explain why the topic matters.</p>
        </div>
      </aside>
    </div>
  );
}

/* ==========================================================================
   DEFENSE GUIDE
   ========================================================================== */
function DefenseGuide({ checks, toggle, reset }) {
  const total = CHECKLISTS.reduce((n, c) => n + c.items.length, 0);
  const done = CHECKLISTS.reduce((n, c) => n + c.items.filter((_, i) => checks[`${c.id}:${i}`]).length, 0);
  const pct = Math.round((done / total) * 100);
  const missing = CHECKLISTS.flatMap((c) => c.items.map((it, i) => ({ ...it, cat: c.title, k: `${c.id}:${i}` }))).filter((x) => !checks[x.k]);
  const grade = pct >= 80 ? "Strong foundation" : pct >= 50 ? "Good progress" : pct > 0 ? "Getting started" : "Not started yet";
  return (
    <section className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Personal Defense Guide</h1>
      <p className="muted mt-2" style={{ maxWidth: "40rem" }}>Check off what you already do. Your readiness score updates as you go, and tips appear for anything left.</p>

      <div className="card p-5 mt-6">
        <div className="flex items-end justify-between flex-wrap gap-2 mb-3">
          <div>
            <p className="text-sm muted">Security readiness</p>
            <p className="text-3xl font-bold" style={{ fontFamily: "Georgia,serif", color: pct >= 50 ? "var(--safe)" : "var(--warn)" }}>{pct}%</p>
          </div>
          <div className="text-right">
            <p className="font-semibold">{grade}</p>
            <p className="muted text-sm">{done} of {total} habits in place</p>
          </div>
        </div>
        <div className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Security readiness"><div style={{ width: `${pct}%` }} /></div>
        {done > 0 && <button className="btn mt-4" onClick={reset}>Reset checklist</button>}
      </div>

      <div className="grid gap-5 mt-6 md:grid-cols-2">
        {CHECKLISTS.map((c) => (
          <fieldset key={c.id} className="card p-5" style={{ margin: 0 }}>
            <legend className="text-lg font-bold px-2">{c.title}</legend>
            <ul className="flex flex-col gap-2 mt-1">
              {c.items.map((it, i) => {
                const k = `${c.id}:${i}`;
                return (
                  <li key={k}>
                    <label className="flex gap-3 items-start text-sm cursor-pointer p-2 rounded-md" style={{ background: checks[k] ? "var(--surface2)" : "transparent" }}>
                      <input type="checkbox" checked={!!checks[k]} onChange={() => toggle(k)} style={{ width: 18, height: 18, marginTop: 2, accentColor: "#34d399" }} />
                      <span>{it.t}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        ))}
      </div>

      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-3">{missing.length === 0 ? "Everything is checked" : "Tips for what is left"}</h2>
        {missing.length === 0 ? (
          <p className="card p-5" style={{ borderColor: "var(--safe)" }}><Check size={16} className="inline mr-2" style={{ color: "var(--safe)" }} />Nice work. Revisit this list every few months, since settings and habits drift over time.</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {missing.slice(0, 6).map((m) => (
              <div key={m.k} className="card p-4">
                <p className="font-semibold text-sm">{m.t.replace(/^I /, "Start: ")}</p>
                <p className="muted text-sm mt-1">{m.tip}</p>
                <span className="tag mt-2 inline-block">{m.cat}</span>
              </div>
            ))}
          </div>
        )}
        {missing.length > 6 && <p className="muted text-sm mt-3">Showing 6 of {missing.length}. Complete a few and the next tips will appear.</p>}
      </div>
    </section>
  );
}

/* ==========================================================================
   BLOG + RESOURCES
   ========================================================================== */
function ArticleModal({ article, onClose }) {
  const ref = useDialog(onClose);
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4" style={{ background: "rgba(3,8,20,.65)" }} onClick={onClose}>
      <article ref={ref} role="dialog" aria-modal="true" aria-labelledby="art-title" onClick={(e) => e.stopPropagation()}
        className="pop surface rounded-xl w-full overflow-y-auto" style={{ maxWidth: 680, maxHeight: "90vh" }}>
        <div className="p-6 md:p-8">
          <div className="flex justify-between gap-4 items-start">
            <div>
              <span className="tag">{article.category}</span>
              <h2 id="art-title" className="text-3xl font-bold mt-3">{article.title}</h2>
              <p className="muted text-sm mt-2">{article.date}, {article.read} min read</p>
            </div>
            <button className="btn" style={{ padding: ".4rem" }} onClick={onClose} aria-label="Close article"><X size={18} /></button>
          </div>
          <div className="mt-6" style={{ fontFamily: "Georgia,serif", fontSize: "1.05rem", lineHeight: 1.75 }}>
            {article.body.map((p, i) => p.startsWith("## ")
              ? <h3 key={i} className="text-xl font-bold mt-6 mb-1">{p.slice(3)}</h3>
              : <p key={i} className="mb-3">{p}</p>)}
          </div>
        </div>
      </article>
    </div>
  );
}

function BlogResources({ onOpenArticle }) {
  const [type, setType] = useState("All");
  const [q, setQ] = useState("");
  const res = RESOURCES.filter((r) => (type === "All" || r.type === type) && (!q.trim() || (r.name + r.desc).toLowerCase().includes(q.trim().toLowerCase())));
  return (
    <section className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold">Blog</h1>
      <p className="muted mt-2">Short, practical reads you can finish over coffee.</p>
      <div className="grid gap-4 mt-6 sm:grid-cols-2 lg:grid-cols-3">
        {ARTICLES.map((a) => (
          <button key={a.id} className="card p-5 text-left flex flex-col" onClick={() => onOpenArticle(a.id)} style={{ color: "inherit", cursor: "pointer" }}>
            <span className="tag self-start">{a.category}</span>
            <h3 className="text-lg font-bold mt-3">{a.title}</h3>
            <p className="muted text-sm mt-1 flex-1">{a.excerpt}</p>
            <p className="muted text-xs mt-4 flex items-center gap-1"><Clock size={13} /> {a.read} min read, {a.date}</p>
          </button>
        ))}
      </div>

      <h2 className="text-3xl font-bold mt-14">Trusted resources</h2>
      <p className="muted mt-2">Official guidance, frameworks, and free tools. Links open in a new tab.</p>
      <div className="flex flex-col gap-3 mt-5">
        <Pills label="Type" options={RES_TYPES} value={type} onChange={setType} />
        <div style={{ maxWidth: 360 }}><input aria-label="Filter resources" placeholder="Filter resources" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </div>
      {res.length === 0 ? (
        <div className="card p-8 mt-6 text-center">
          <p className="font-semibold">No resources match.</p>
          <p className="muted text-sm mt-1">Try another type or clear the text filter.</p>
          <button className="btn mt-4" onClick={() => { setType("All"); setQ(""); }}>Clear filters</button>
        </div>
      ) : (
        <ul className="grid gap-4 mt-6 md:grid-cols-2" style={{ listStyle: "none", padding: 0 }}>
          {res.map((r) => (
            <li key={r.name} className="card p-5">
              <div className="flex justify-between gap-3 items-start">
                <h3 className="text-lg font-bold">{r.name}</h3>
                <span className="tag">{r.type}</span>
              </div>
              <p className="muted text-sm mt-2">{r.desc}</p>
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 mt-3 text-sm font-semibold" style={{ color: "var(--cyan)" }}>
                Visit site <ExternalLink size={14} />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ==========================================================================
   FOOTER (mock newsletter)
   ========================================================================== */
function Footer({ setView }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle");
  const submit = () => setState(/^\S+@\S+\.\S+$/.test(email) ? "done" : "error");
  return (
    <footer className="surface mt-8" style={{ borderWidth: "1px 0 0 0" }}>
      <div className="max-w-6xl mx-auto px-4 py-10 grid gap-8 md:grid-cols-3">
        <div>
          <p className="flex items-center gap-2 font-bold text-lg"><ShieldCheck size={20} style={{ color: "var(--safe)" }} /> ShieldEdu</p>
          <p className="muted text-sm mt-2">All content on this site is for defensive learning and awareness only. It does not contain instructions for attacking systems, and you should only test security on systems you own or have permission to assess.</p>
        </div>
        <nav aria-label="Footer">
          <p className="font-semibold mb-2">Explore</p>
          <ul className="flex flex-col gap-1 text-sm" style={{ listStyle: "none", padding: 0 }}>
            {[["attacks", "Attack Library"], ["defense", "Defense Guide"], ["blog", "Blog & Resources"]].map(([k, l]) => (
              <li key={k}><button onClick={() => { setView(k); window.scrollTo(0, 0); }} className="muted" style={{ background: "none", border: 0, cursor: "pointer", padding: 0 }}>{l}</button></li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="font-semibold mb-2">Get one tip a week</p>
          {state === "done" ? (
            <p className="text-sm" style={{ color: "var(--safe)" }} role="status"><Check size={14} className="inline mr-1" />Thanks. A confirmation would be sent to {email}. This demo does not store addresses.</p>
          ) : (
            <>
              <div className="flex gap-2">
                <input type="email" aria-label="Email address" placeholder="you@example.com" value={email} onChange={(e) => { setEmail(e.target.value); setState("idle"); }}
                  onKeyDown={(e) => e.key === "Enter" && submit()} />
                <button className="btn btn-safe" onClick={submit}>Subscribe</button>
              </div>
              {state === "error" && <p className="text-sm mt-2" style={{ color: "var(--risk)" }} role="alert">Enter a valid email address, like name@example.com.</p>}
            </>
          )}
        </div>
      </div>
    </footer>
  );
}

/* ==========================================================================
   APP
   ========================================================================== */
export default function App() {
  const [dark, setDark] = useState(true);
  const [view, setViewRaw] = useState("home");
  const [attackId, setAttackId] = useState(null);
  const [articleId, setArticleId] = useState(null);
  const [attackChecks, setAttackChecks] = useState({});
  const [defChecks, setDefChecks] = useState({});

  const setView = (v) => { setViewRaw(v); window.scrollTo?.(0, 0); };
  const flip = (setter) => (k) => setter((c) => ({ ...c, [k]: !c[k] }));

  const attack = ATTACKS.find((a) => a.id === attackId);
  const article = ARTICLES.find((a) => a.id === articleId);

  return (
    <div className={`se ${dark ? "" : "light"}`}>
      <style>{CSS}</style>
      <a href="#main" className="sr-only">Skip to content</a>
      <Navbar view={view} setView={setView} dark={dark} setDark={setDark} onOpenAttack={setAttackId} onOpenArticle={setArticleId} />
      <main id="main">
        {view === "home" && <Home setView={setView} onOpenAttack={setAttackId} />}
        {view === "attacks" && <AttackLibrary onOpen={setAttackId} />}
        {view === "defense" && <DefenseGuide checks={defChecks} toggle={flip(setDefChecks)} reset={() => setDefChecks({})} />}
        {view === "blog" && <BlogResources onOpenArticle={setArticleId} />}
      </main>
      <Footer setView={setView} />
      {attack && <AttackPanel attack={attack} onClose={() => setAttackId(null)} checks={attackChecks} toggle={flip(setAttackChecks)} />}
      {article && <ArticleModal article={article} onClose={() => setArticleId(null)} />}
    </div>
  );
}
