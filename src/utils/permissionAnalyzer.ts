import type { RiskLevel } from './urlAnalyzer';

export type AppCategoryId =
  | 'flashlight_calculator'
  | 'wallpaper_theme'
  | 'photo_editor'
  | 'upi_banking'
  | 'loan_app';

export type AndroidPermissionId =
  | 'BIND_ACCESSIBILITY_SERVICE'
  | 'READ_SMS'
  | 'SYSTEM_ALERT_WINDOW'
  | 'RECORD_AUDIO'
  | 'READ_CONTACTS'
  | 'ACCESS_FINE_LOCATION'
  | 'CAMERA';

export interface AppCategoryOption {
  id: AppCategoryId;
  label: string;
  description: string;
  expectedPermissions: AndroidPermissionId[];
  cautionNote?: string;
}

export interface AndroidPermissionDef {
  id: AndroidPermissionId;
  title: string;
  plainEnglish: string;
  baseRisk: number;
  abuseScenario: string;
}

export interface ToxicComboAlert {
  id: string;
  title: string;
  permissions: AndroidPermissionId[];
  detail: string;
  bonusRisk: number;
}

export interface PermissionAuditResult {
  category: AppCategoryOption;
  selectedPermissions: AndroidPermissionDef[];
  overPrivileged: AndroidPermissionDef[];
  toxicCombos: ToxicComboAlert[];
  riskScore: number;
  verdict: RiskLevel;
  summaryWarning: string;
  recommendations: string[];
}

export const APP_CATEGORIES: AppCategoryOption[] = [
  {
    id: 'flashlight_calculator',
    label: 'Flashlight / Calculator',
    description: 'Simple utility apps that only need basic screen or LED torch control.',
    expectedPermissions: ['CAMERA'],
  },
  {
    id: 'wallpaper_theme',
    label: 'Wallpaper / Theme Pack',
    description: 'Visual customization apps that set lockscreen or homescreen images.',
    expectedPermissions: [],
  },
  {
    id: 'photo_editor',
    label: 'Photo Editor / Scanner',
    description: 'Image editing apps that may reasonably ask for Camera access.',
    expectedPermissions: ['CAMERA'],
  },
  {
    id: 'upi_banking',
    label: 'UPI / Banking App',
    description: 'Official banking and UPI apps may use Camera (QR), Location (fraud checks), or one-time SMS verification.',
    expectedPermissions: ['CAMERA', 'ACCESS_FINE_LOCATION', 'READ_SMS'],
    cautionNote: 'Even genuine banking apps NEVER ask for Accessibility Service or Screen Overlay permissions.',
  },
  {
    id: 'loan_app',
    label: 'Instant Loan App',
    description: 'Unverified instant loan apps frequently harvest contacts and photos for extortion.',
    expectedPermissions: ['CAMERA'],
    cautionNote: 'RBI guidelines strictly prohibit digital lending apps from accessing Contacts, Call Logs, or ongoing SMS.',
  },
];

export const ANDROID_PERMISSIONS: AndroidPermissionDef[] = [
  {
    id: 'BIND_ACCESSIBILITY_SERVICE',
    title: 'Accessibility Service',
    plainEnglish: 'Can read everything on your screen and tap buttons on your behalf.',
    baseRisk: 34,
    abuseScenario: 'Banking trojans use Accessibility to read UPI PINs, silently click "Approve", and block uninstallation.',
  },
  {
    id: 'READ_SMS',
    title: 'Read SMS Messages',
    plainEnglish: 'Can read all incoming text messages, including bank OTPs and transaction alerts.',
    baseRisk: 24,
    abuseScenario: 'Steals one-time banking passwords (OTPs) automatically in the background.',
  },
  {
    id: 'SYSTEM_ALERT_WINDOW',
    title: 'Display Over Other Apps (Overlay)',
    plainEnglish: 'Can draw invisible or fake screens on top of your real banking apps.',
    baseRisk: 24,
    abuseScenario: 'Places a fake bank login box over your real app to capture passwords and PINs.',
  },
  {
    id: 'RECORD_AUDIO',
    title: 'Microphone / Record Audio',
    plainEnglish: 'Can listen to and record conversations around your phone.',
    baseRisk: 18,
    abuseScenario: 'Spyware can eavesdrop on private calls or spoken OTPs.',
  },
  {
    id: 'READ_CONTACTS',
    title: 'Read Contacts',
    plainEnglish: 'Can copy your entire phonebook of family, friends, and coworkers.',
    baseRisk: 18,
    abuseScenario: 'Predatory loan apps download contact lists to harass relatives and friends.',
  },
  {
    id: 'ACCESS_FINE_LOCATION',
    title: 'Precise GPS Location',
    plainEnglish: 'Tracks your exact real-time home, school, or workplace location.',
    baseRisk: 14,
    abuseScenario: 'Stalkerware tracks daily routines without legitimate functional need.',
  },
  {
    id: 'CAMERA',
    title: 'Camera Access',
    plainEnglish: 'Can take photos or record video through front and rear cameras.',
    baseRisk: 12,
    abuseScenario: 'Suspicious when combined with microphone/SMS on non-camera apps.',
  },
];

const TOXIC_COMBO_RULES: ToxicComboAlert[] = [
  {
    id: 'BANKING_TROJAN_TRIFECTA',
    title: 'Banking Trojan Spyware Combination',
    permissions: ['BIND_ACCESSIBILITY_SERVICE', 'SYSTEM_ALERT_WINDOW', 'READ_SMS'],
    detail:
      'Accessibility + Overlay + Read SMS is the classic signature of mobile banking malware. It can draw a fake login screen, steal your OTP silently, and tap "Transfer" without your consent.',
    bonusRisk: 30,
  },
  {
    id: 'SCREEN_HIJACK_PAIR',
    title: 'Screen Hijack & Auto-Click Risk',
    permissions: ['BIND_ACCESSIBILITY_SERVICE', 'SYSTEM_ALERT_WINDOW'],
    detail:
      'Combining Accessibility with Screen Overlay allows an app to disguise malicious buttons and take full remote control of your device.',
    bonusRisk: 22,
  },
  {
    id: 'OTP_INTERCEPT_PAIR',
    title: 'Automated OTP & Credential Theft',
    permissions: ['BIND_ACCESSIBILITY_SERVICE', 'READ_SMS'],
    detail:
      'Allows malware to watch your banking session and steal incoming SMS OTPs simultaneously.',
    bonusRisk: 20,
  },
  {
    id: 'LOAN_HARASSMENT_KIT',
    title: 'Predatory Loan Extortion Profile',
    permissions: ['READ_CONTACTS', 'READ_SMS'],
    detail:
      'Predatory loan apps pair Contacts and SMS access to scrape personal financial messages and blackmail family members.',
    bonusRisk: 18,
  },
  {
    id: 'COVERT_SURVEILLANCE_KIT',
    title: 'Covert Audio & Location Spyware Profile',
    permissions: ['RECORD_AUDIO', 'ACCESS_FINE_LOCATION'],
    detail:
      'Simultaneous microphone and precise GPS tracking is a strong indicator of stalkerware when not required by the app.',
    bonusRisk: 16,
  },
];

export function analyzeAndroidPermissions(
  categoryId: AppCategoryId,
  selectedIds: AndroidPermissionId[]
): PermissionAuditResult {
  const category = APP_CATEGORIES.find((c) => c.id === categoryId) ?? APP_CATEGORIES[0];
  const uniqueIds = Array.from(new Set(selectedIds));
  const selectedSet = new Set(uniqueIds);

  const selectedPermissions = ANDROID_PERMISSIONS.filter((p) => selectedSet.has(p.id));
  const expectedSet = new Set(category.expectedPermissions);
  const overPrivileged = selectedPermissions.filter((p) => !expectedSet.has(p.id));

  let score = 0;

  for (const perm of selectedPermissions) {
    if (expectedSet.has(perm.id)) {
      // Expected permissions carry minimal baseline caution
      score += Math.round(perm.baseRisk * 0.2);
    } else {
      // Over-privileged permission mismatch adds full base risk + mismatch penalty
      const mismatchPenalty = categoryId === 'flashlight_calculator' || categoryId === 'wallpaper_theme' ? 14 : 8;
      score += perm.baseRisk + mismatchPenalty;
    }
  }

  // Loan apps asking for Contacts or SMS get an extra predatory-lending penalty
  if (categoryId === 'loan_app' && (selectedSet.has('READ_CONTACTS') || selectedSet.has('READ_SMS'))) {
    score += 18;
  }

  // Detect toxic spyware combinations
  const matchedCombos: ToxicComboAlert[] = [];
  for (const rule of TOXIC_COMBO_RULES) {
    const hasAll = rule.permissions.every((req) => selectedSet.has(req));
    if (hasAll) {
      // Avoid double-counting subset combos when the full Banking Trojan Trifecta already matched
      if (
        (rule.id === 'SCREEN_HIJACK_PAIR' || rule.id === 'OTP_INTERCEPT_PAIR') &&
        matchedCombos.some((c) => c.id === 'BANKING_TROJAN_TRIFECTA')
      ) {
        continue;
      }
      matchedCombos.push(rule);
      score += rule.bonusRisk;
    }
  }

  const riskScore = uniqueIds.length === 0 ? 0 : Math.max(0, Math.min(100, score));
  const verdict: RiskLevel =
    riskScore >= 60 ? 'High Risk' : riskScore >= 25 ? 'Suspicious' : 'Safe';

  let summaryWarning: string;
  if (uniqueIds.length === 0) {
    summaryWarning = 'Select the permissions requested by an Android app to check whether they match its stated purpose.';
  } else if (verdict === 'High Risk') {
    summaryWarning = `High Risk (${riskScore}/100): A "${category.label}" app has no legitimate reason to request ${overPrivileged.length} sensitive permission(s)${matchedCombos.length > 0 ? ` and triggers ${matchedCombos[0].title}` : ''}. Do NOT install or grant these permissions—uninstall immediately if already installed.`;
  } else if (verdict === 'Suspicious') {
    summaryWarning = `Suspicious (${riskScore}/100): Some requested permissions exceed what a typical "${category.label}" needs. Deny unnecessary permissions in Android Settings > Apps > Permissions before continuing.`;
  } else {
    summaryWarning = `Safe (${riskScore}/100): The selected permissions align with normal behavior for a "${category.label}" app. Always download apps exclusively from the official Google Play Store and keep Google Play Protect turned on.`;
  }

  const recommendations: string[] = [];
  if (selectedSet.has('BIND_ACCESSIBILITY_SERVICE')) {
    recommendations.push('Never enable Accessibility Service for APK files received over WhatsApp, Telegram, or SMS.');
  }
  if (selectedSet.has('READ_SMS')) {
    recommendations.push('Revoke SMS access for non-messaging apps so bank OTPs stay private.');
  }
  if (categoryId === 'loan_app') {
    recommendations.push('Verify any lending app against the official RBI NBFC/Bank register before sharing KYC documents.');
  }
  if (overPrivileged.length > 0) {
    recommendations.push('Open Android Settings > Privacy > Permission Manager to deny or set permissions to "Only while using the app".');
  }
  if (recommendations.length === 0) {
    recommendations.push('Keep Google Play Protect active and avoid installing sideloaded .apk files.');
  }

  return {
    category,
    selectedPermissions,
    overPrivileged,
    toxicCombos: matchedCombos,
    riskScore,
    verdict,
    summaryWarning,
    recommendations,
  };
}
