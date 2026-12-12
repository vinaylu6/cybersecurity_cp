export type IncidentCategory =
  | 'Phishing URL'
  | 'Digital Arrest Scam'
  | 'Fraudulent UPI ID'
  | 'Scam Phone Number'
  | 'Malicious Android App'
  | 'Banking / OTP Fraud';

export type ReportSeverity = 'Suspicious' | 'High Risk';

export interface ThreatReport {
  id: string;
  category: IncidentCategory;
  indicator: string;
  description: string;
  severity: ReportSeverity;
  reportedAt: string;
  source: 'server' | 'local';
}

export interface ReportInput {
  category: IncidentCategory;
  indicator: string;
  description: string;
}

export const INCIDENT_CATEGORIES: IncidentCategory[] = [
  'Phishing URL',
  'Digital Arrest Scam',
  'Fraudulent UPI ID',
  'Scam Phone Number',
  'Malicious Android App',
  'Banking / OTP Fraud',
];

export const SEEDED_REPORTS: ThreatReport[] = [
  {
    id: 'CS-2026-4812',
    category: 'Phishing URL',
    indicator: 'http://sbi-kyc-update-alert.xyz/login',
    description: 'Fake SMS claiming SBI account KYC will expire tonight and asking for internet banking password and OTP.',
    severity: 'High Risk',
    reportedAt: '2026-12-11T14:20:00.000Z',
    source: 'server',
  },
  {
    id: 'CS-2026-4795',
    category: 'Digital Arrest Scam',
    indicator: '+91-98XXXXXX14 (WhatsApp Video Impersonation)',
    description: 'Caller wearing fake police uniform claimed an international parcel contained illegal documents and demanded ₹1.5 Lakh transfer for "RBI verification".',
    severity: 'High Risk',
    reportedAt: '2026-12-11T11:05:00.000Z',
    source: 'server',
  },
  {
    id: 'CS-2026-4761',
    category: 'Fraudulent UPI ID',
    indicator: 'cashback.refund882@okaxis-fake',
    description: 'Sent a UPI Collect Request disguised as a ₹4,999 cashback reward to a senior citizen.',
    severity: 'High Risk',
    reportedAt: '2026-12-10T18:45:00.000Z',
    source: 'server',
  },
  {
    id: 'CS-2026-4730',
    category: 'Malicious Android App',
    indicator: 'ElectricityBill_Update_v4.apk (WhatsApp forward)',
    description: 'Sideloaded APK requesting Accessibility Service and SMS read permissions immediately after installation.',
    severity: 'High Risk',
    reportedAt: '2026-12-10T09:30:00.000Z',
    source: 'server',
  },
];

const LOCAL_STORAGE_KEY = 'cyber_shield_reports_v1';

export function validateReportInput(input: ReportInput): { valid: boolean; error?: string } {
  if (!INCIDENT_CATEGORIES.includes(input.category)) {
    return { valid: false, error: 'Please select a valid threat category.' };
  }
  const indicator = input.indicator.trim();
  const description = input.description.trim();

  if (indicator.length < 4) {
    return {
      valid: false,
      error: 'Please enter the suspicious URL, phone number, UPI ID, or app name (at least 4 characters).',
    };
  }
  if (indicator.length > 300) {
    return { valid: false, error: 'Suspicious indicator must be 300 characters or fewer.' };
  }
  if (description.length < 15) {
    return {
      valid: false,
      error: 'Please provide a brief description of what happened (at least 15 characters).',
    };
  }
  if (description.length > 1000) {
    return { valid: false, error: 'Description must be 1,000 characters or fewer.' };
  }
  return { valid: true };
}

export function generateTrackingId(seed?: number): string {
  const num =
    typeof seed === 'number'
      ? Math.abs(Math.floor(seed)) % 9000 + 1000
      : Math.floor(1000 + Math.random() * 9000);
  return `CS-2026-${num}`;
}

export function inferReportSeverity(category: IncidentCategory, description: string): ReportSeverity {
  const lower = description.toLowerCase();
  if (
    category === 'Digital Arrest Scam' ||
    category === 'Malicious Android App' ||
    category === 'Banking / OTP Fraud' ||
    lower.includes('otp') ||
    lower.includes('pin') ||
    lower.includes('transfer') ||
    lower.includes('kyc') ||
    lower.includes('arrest')
  ) {
    return 'High Risk';
  }
  return 'Suspicious';
}

export function loadLocalReports(): ThreatReport[] {
  if (typeof window === 'undefined') return SEEDED_REPORTS;
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return SEEDED_REPORTS;
    const parsed = JSON.parse(raw) as ThreatReport[];
    if (!Array.isArray(parsed) || parsed.length === 0) return SEEDED_REPORTS;
    return parsed;
  } catch {
    return SEEDED_REPORTS;
  }
}

export function saveLocalReports(reports: ThreatReport[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(reports.slice(0, 50)));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
