export type RiskLevel = 'Safe' | 'Suspicious' | 'High Risk';

export interface RedFlag {
  code: string;
  label: string;
  detail: string;
  weight: number;
  severity: 'low' | 'medium' | 'high';
}

export interface UrlAnalysisResult {
  normalizedUrl: string;
  hostname: string;
  protocol: string;
  riskScore: number;
  verdict: RiskLevel;
  redFlags: RedFlag[];
  positiveSignals: string[];
  explanation: string;
  aiSource: 'gemini' | 'local-fallback';
  analyzedAt: string;
}

export interface SampleUrl {
  label: string;
  url: string;
  expected: RiskLevel;
  note: string;
}

export const SAMPLE_URLS: SampleUrl[] = [
  {
    label: 'Official SBI Portal',
    url: 'https://www.sbi.co.in',
    expected: 'Safe',
    note: 'Verified official Indian bank domain over HTTPS',
  },
  {
    label: 'National Cyber Crime Portal',
    url: 'https://cybercrime.gov.in',
    expected: 'Safe',
    note: 'Official Government of India reporting portal',
  },
  {
    label: 'Fake Paytm KYC Lure',
    url: 'http://paytm-kyc-update.xyz/verify-account-now',
    expected: 'High Risk',
    note: 'No HTTPS, suspicious .xyz TLD, brand impersonation & urgent KYC lure',
  },
  {
    label: 'Fake SBI IP Login',
    url: 'http://192.168.45.12/sbi-verify/urgent-unlock-pin',
    expected: 'High Risk',
    note: 'Raw IP host, unencrypted HTTP, banking typosquatting & urgency',
  },
  {
    label: 'Deep Subdomain Lookalike',
    url: 'https://login.secure.hdfc.account-check.top/refund-claim',
    expected: 'High Risk',
    note: 'Excessive subdomains masquerading as HDFC on a .top domain',
  },
  {
    label: 'Suspicious Short / Lure Link',
    url: 'https://reward-claim-bonus.info/offer',
    expected: 'Suspicious',
    note: 'Prize/reward lure keywords on an unfamiliar domain',
  },
];

const SUSPICIOUS_TLDS = new Set([
  'xyz',
  'top',
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'buzz',
  'click',
  'loan',
  'work',
  'rest',
  'monster',
  'icu',
  'cam',
  'vip',
]);

const BRAND_TARGETS: { brand: string; officialDomains: string[] }[] = [
  { brand: 'sbi', officialDomains: ['sbi.co.in', 'onlinesbi.sbi', 'sbi.bank.in'] },
  { brand: 'hdfc', officialDomains: ['hdfcbank.com', 'hdfc.com'] },
  { brand: 'icici', officialDomains: ['icicibank.com'] },
  { brand: 'axisbank', officialDomains: ['axisbank.com'] },
  { brand: 'paytm', officialDomains: ['paytm.com', 'paytmbank.com'] },
  { brand: 'phonepe', officialDomains: ['phonepe.com'] },
  { brand: 'gpay', officialDomains: ['pay.google.com'] },
  { brand: 'npci', officialDomains: ['npci.org.in'] },
  { brand: 'rbi', officialDomains: ['rbi.org.in'] },
  { brand: 'uidai', officialDomains: ['uidai.gov.in'] },
  { brand: 'aadhaar', officialDomains: ['uidai.gov.in'] },
  { brand: 'incometax', officialDomains: ['incometax.gov.in'] },
  { brand: 'epfo', officialDomains: ['epfindia.gov.in'] },
  { brand: 'amazon', officialDomains: ['amazon.in', 'amazon.com'] },
  { brand: 'flipkart', officialDomains: ['flipkart.com'] },
  { brand: 'whatsapp', officialDomains: ['whatsapp.com'] },
  { brand: 'trai', officialDomains: ['trai.gov.in'] },
  { brand: 'cybercrime', officialDomains: ['cybercrime.gov.in'] },
];

const TRUSTED_EXACT_SUFFIXES = [
  'gov.in',
  'nic.in',
  'edu.in',
  'ac.in',
  'sbi.co.in',
  'onlinesbi.sbi',
  'hdfcbank.com',
  'icicibank.com',
  'axisbank.com',
  'paytm.com',
  'phonepe.com',
  'npci.org.in',
  'rbi.org.in',
  'google.com',
  'apple.com',
  'microsoft.com',
];

const URGENT_LURE_KEYWORDS = [
  'kyc',
  'verify',
  'urgent',
  'suspend',
  'suspended',
  'blocked',
  'unlock',
  'refund',
  'claim',
  'prize',
  'lottery',
  'winner',
  'update-account',
  'account-update',
  'expire',
  'deactivate',
  'otp',
  'pin',
  'reward',
  'bonus',
  'free-gift',
  'penalty',
  'arrest',
  'warrant',
];

const IPV4_REGEX = /^(?:\d{1,3}\.){3}\d{1,3}$/;
const IPV6_REGEX = /^\[?[0-9a-fA-F:]+\]?$/;

function matchesOfficialDomain(hostname: string, domain: string): boolean {
  return hostname === domain || hostname.endsWith(`.${domain}`);
}

export function normalizeInputUrl(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error('Please enter a URL to analyze.');
  }
  if (trimmed.length > 2048) {
    throw new Error('URL is too long (maximum 2,048 characters).');
  }
  const lowered = trimmed.toLowerCase();
  if (
    lowered.startsWith('javascript:') ||
    lowered.startsWith('data:') ||
    lowered.startsWith('vbscript:') ||
    lowered.startsWith('file:')
  ) {
    throw new Error('Unsafe non-web URL scheme detected. Never open javascript:, data:, or file: links.');
  }

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(withProtocol);
  } catch {
    throw new Error('Invalid URL format. Example: https://www.sbi.co.in or http://example.xyz/login');
  }

  if (!parsed.hostname || (!parsed.hostname.includes('.') && !IPV4_REGEX.test(parsed.hostname))) {
    throw new Error('Please enter a valid web domain or IP address (for example, sbi.co.in).');
  }

  return parsed.toString();
}

export function scoreToVerdict(score: number): RiskLevel {
  if (score >= 60) return 'High Risk';
  if (score >= 25) return 'Suspicious';
  return 'Safe';
}

export function buildLocalExplanation(
  hostname: string,
  riskScore: number,
  verdict: RiskLevel,
  redFlags: RedFlag[]
): string {
  if (verdict === 'Safe') {
    return `This link (${hostname}) uses secure HTTPS encryption and shows no common phishing, typosquatting, or urgent lure patterns. Even when a link scores Safe (${riskScore}/100), always double-check the exact spelling in your browser address bar before entering passwords, OTPs, or UPI PINs.`;
  }

  const topReasons = redFlags
    .slice(0, 3)
    .map((f) => f.label.toLowerCase())
    .join(', ');

  if (verdict === 'High Risk') {
    return `Do NOT open, sign in, or share OTPs on "${hostname}". It scored ${riskScore}/100 (High Risk) because it exhibits strong scam indicators including ${topReasons}. Fraudsters create lookalike links like this to steal banking credentials or trick users into approving UPI transfers. Close the message and report it via 1930 or cybercrime.gov.in.`;
  }

  return `Proceed with caution on "${hostname}" (Risk Score ${riskScore}/100 — Suspicious). Our checks noticed ${topReasons}. Avoid entering personal details, card numbers, or OTPs unless you independently verify the website through an official bank app or bookmarked address.`;
}

export function analyzeUrlLocally(rawInput: string): UrlAnalysisResult {
  const normalizedUrl = normalizeInputUrl(rawInput);
  const parsed = new URL(normalizedUrl);
  const hostname = parsed.hostname.toLowerCase();
  const fullLower = `${hostname}${parsed.pathname.toLowerCase()}${parsed.search.toLowerCase()}`;
  const redFlags: RedFlag[] = [];
  const positiveSignals: string[] = [];

  // 1. HTTPS encryption check
  if (parsed.protocol !== 'https:') {
    redFlags.push({
      code: 'NO_HTTPS',
      label: 'Missing HTTPS Encryption',
      detail: 'Connection uses unencrypted HTTP, allowing attackers to intercept passwords or fake legitimate sites easily.',
      weight: 22,
      severity: 'high',
    });
  } else {
    positiveSignals.push('Uses encrypted HTTPS protocol');
  }

  // 2. Raw IP address host check
  const isIpHost = IPV4_REGEX.test(hostname) || (hostname.includes(':') && IPV6_REGEX.test(hostname));
  if (isIpHost) {
    redFlags.push({
      code: 'IP_HOST',
      label: 'IP Address Used Instead of Domain Name',
      detail: `Legitimate banks and government agencies never ask citizens to log in using a raw numeric IP (${hostname}).`,
      weight: 35,
      severity: 'high',
    });
  }

  // 3. Suspicious TLD check
  const labels = hostname.split('.').filter(Boolean);
  const tld = !isIpHost && labels.length >= 2 ? labels[labels.length - 1] : '';
  if (tld && SUSPICIOUS_TLDS.has(tld)) {
    redFlags.push({
      code: 'SUSPICIOUS_TLD',
      label: `High-Abuse Top-Level Domain (.${tld})`,
      detail: `The ".${tld}" domain extension is frequently exploited in bulk phishing and fake KYC campaigns.`,
      weight: 26,
      severity: 'high',
    });
  }

  // 4. Typosquatting / Brand impersonation check
  const impersonatedBrands: string[] = [];
  for (const target of BRAND_TARGETS) {
    const isOfficial = target.officialDomains.some((dom) => matchesOfficialDomain(hostname, dom));
    if (!isOfficial) {
      const brandPattern = new RegExp(`(^|[^a-z0-9])${target.brand}([^a-z0-9]|$)`, 'i');
      const compactMatch = hostname.includes(target.brand) || parsed.pathname.toLowerCase().includes(target.brand);
      if (brandPattern.test(fullLower) || compactMatch) {
        impersonatedBrands.push(target.brand.toUpperCase());
      }
    }
  }

  if (impersonatedBrands.length > 0) {
    redFlags.push({
      code: 'TYPOSQUATTING',
      label: `Brand Impersonation (${impersonatedBrands.slice(0, 2).join(', ')})`,
      detail: `The link mentions trusted brand name(s) (${impersonatedBrands.join(', ')}) while hosted on an unofficial domain "${hostname}".`,
      weight: 38,
      severity: 'high',
    });
  }

  // 5. Excessive subdomains check
  if (!isIpHost && labels.length >= 4) {
    const isCommonMultiPart = hostname.endsWith('.co.in') || hostname.endsWith('.gov.in') || hostname.endsWith('.org.in');
    const threshold = isCommonMultiPart ? 5 : 4;
    if (labels.length >= threshold) {
      redFlags.push({
        code: 'EXCESSIVE_SUBDOMAINS',
        label: `Excessive Subdomains (${labels.length} domain levels)`,
        detail: 'Scammers chain fake brand names as subdomains (e.g., login.secure.bank.fake.top) to hide the real root domain.',
        weight: 20,
        severity: 'medium',
      });
    }
  }

  // 6. Urgent lure / social engineering keywords
  const matchedKeywords = URGENT_LURE_KEYWORDS.filter((kw) => fullLower.includes(kw));
  if (matchedKeywords.length > 0) {
    const weight = Math.min(28, 12 + matchedKeywords.length * 6);
    redFlags.push({
      code: 'URGENT_LURE',
      label: `Urgent Lure Keywords (${matchedKeywords.slice(0, 3).join(', ')})`,
      detail: 'Contains high-pressure or reward terms designed to make victims act hastily without verifying.',
      weight,
      severity: matchedKeywords.length >= 2 ? 'high' : 'medium',
    });
  }

  // 7. Hyphen-heavy or obfuscated domain (@ symbol or punycode xn--)
  if (parsed.username || normalizedUrl.includes('@')) {
    redFlags.push({
      code: 'AT_OBFUSCATION',
      label: 'Embedded "@" Redirect Trick',
      detail: 'Browsers ignore text before the "@" symbol, letting attackers disguise the real destination.',
      weight: 30,
      severity: 'high',
    });
  }

  if (hostname.includes('xn--')) {
    redFlags.push({
      code: 'PUNYCODE',
      label: 'Punycode Lookalike Characters (xn--)',
      detail: 'Uses encoded international characters that can visually mimic letters of a real bank domain.',
      weight: 26,
      severity: 'high',
    });
  }

  const hyphenCount = (hostname.match(/-/g) || []).length;
  if (hyphenCount >= 2) {
    redFlags.push({
      code: 'EXCESSIVE_HYPHENS',
      label: `Multiple Hyphens in Domain (${hyphenCount})`,
      detail: 'Phishing sites frequently string keywords together with hyphens (such as paytm-kyc-update).',
      weight: 14,
      severity: 'medium',
    });
  }

  // Trusted official domain bonus signal
  const isKnownTrusted = TRUSTED_EXACT_SUFFIXES.some((suffix) => matchesOfficialDomain(hostname, suffix));
  if (isKnownTrusted && parsed.protocol === 'https:' && redFlags.length === 0) {
    positiveSignals.push('Matches a recognized official Indian government, banking, or global platform domain');
  } else if (redFlags.length === 0) {
    positiveSignals.push('No raw IP host, brand typosquatting, or high-abuse TLD patterns detected');
    positiveSignals.push('Domain structure and path length appear normal');
  }

  const rawScore = redFlags.reduce((sum, flag) => sum + flag.weight, 0);
  const riskScore = Math.max(0, Math.min(100, rawScore));
  const verdict = scoreToVerdict(riskScore);

  return {
    normalizedUrl,
    hostname,
    protocol: parsed.protocol,
    riskScore,
    verdict,
    redFlags,
    positiveSignals,
    explanation: buildLocalExplanation(hostname, riskScore, verdict, redFlags),
    aiSource: 'local-fallback',
    analyzedAt: new Date().toISOString(),
  };
}
