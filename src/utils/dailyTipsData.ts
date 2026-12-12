export type AudienceGroup = 'All' | 'Students' | 'Senior Citizens' | 'Banking Customers';

export interface DailySafetyTip {
  id: string;
  audience: Exclude<AudienceGroup, 'All'>;
  title: string;
  summary: string;
  actionStep: string;
  riskTag: 'Safe' | 'Suspicious' | 'High Risk';
  readTime: string;
}

export const DAILY_SAFETY_TIPS: DailySafetyTip[] = [
  {
    id: 'tip-senior-1',
    audience: 'Senior Citizens',
    title: 'Hang Up on Video-Call "Police" or "CBI" Officers',
    summary:
      'No government agency conducts arrests or court hearings over WhatsApp or Skype video calls. If a caller orders you to lock your door or keep secrets from family, disconnect immediately.',
    actionStep: 'Call a trusted family member and dial 1930 to report the caller number.',
    riskTag: 'High Risk',
    readTime: '1 min read',
  },
  {
    id: 'tip-senior-2',
    audience: 'Senior Citizens',
    title: 'Never Install Screen-Sharing Apps for Pension or KYC Help',
    summary:
      'Fraudsters posing as bank staff ask seniors to install AnyDesk, TeamViewer, or QuickSupport to "complete Life Certificate or KYC". Once installed, they see every OTP and PIN on your screen.',
    actionStep: 'Visit your local bank branch in person or use only official government portals.',
    riskTag: 'High Risk',
    readTime: '1 min read',
  },
  {
    id: 'tip-banking-1',
    audience: 'Banking Customers',
    title: 'You Never Enter a UPI PIN to Receive Money',
    summary:
      'Entering a UPI PIN or scanning a QR code always sends money OUT of your account. Fraudsters disguise debit collect requests as "cashback", "refund", or "buyer advance".',
    actionStep: 'Decline unknown UPI Collect Requests immediately and check transaction direction carefully.',
    riskTag: 'High Risk',
    readTime: '1 min read',
  },
  {
    id: 'tip-banking-2',
    audience: 'Banking Customers',
    title: 'Ignore "KYC Suspended in 2 Hours" SMS Links',
    summary:
      'Scammers use urgency and lookalike domains (like sbi-kyc-update.xyz) to capture internet banking logins and debit card CVVs.',
    actionStep: 'Always inspect suspicious links in the Phishing Analyzer or open your official bank app directly.',
    riskTag: 'Suspicious',
    readTime: '1 min read',
  },
  {
    id: 'tip-student-1',
    audience: 'Students',
    title: 'Beware of Fake Part-Time Job & "Like-for-Pay" Telegram Tasks',
    summary:
      'Task scams pay ₹150–₹300 initially to build trust, then demand prepaid "merchant deposits" of ₹5,000–₹50,000 that you can never withdraw.',
    actionStep: 'Never pay upfront fees or "security deposits" for internships, scholarships, or online tasks.',
    riskTag: 'High Risk',
    readTime: '1 min read',
  },
  {
    id: 'tip-student-2',
    audience: 'Students',
    title: 'Avoid Sideloaded Cracked APKs & Modded Apps',
    summary:
      'Unofficial APK files shared on Telegram or gaming forums often hide spyware that requests Accessibility Service and steals saved browser passwords and UPI sessions.',
    actionStep: 'Install apps only from Google Play Store / Apple App Store and audit permissions regularly.',
    riskTag: 'Suspicious',
    readTime: '1 min read',
  },
  {
    id: 'tip-banking-3',
    audience: 'Banking Customers',
    title: 'Set Daily UPI & Card Transaction Limits',
    summary:
      'Lowering your default daily UPI, domestic card, and international transaction limits inside your official banking app dramatically caps financial damage if credentials are ever compromised.',
    actionStep: 'Review your card and UPI limits once a month and disable international usage when not traveling.',
    riskTag: 'Safe',
    readTime: '1 min read',
  },
  {
    id: 'tip-student-3',
    audience: 'Students',
    title: 'Turn On App-Based 2FA for Email & Social Accounts',
    summary:
      'Your primary email is the master key to password resets across banking, college portals, and cloud storage. Enabling authenticator-app 2FA blocks account takeovers.',
    actionStep: 'Enable 2-Step Verification on your primary email and never share login codes with anyone.',
    riskTag: 'Safe',
    readTime: '1 min read',
  },
  {
    id: 'tip-senior-3',
    audience: 'Senior Citizens',
    title: 'Save Official Bank & Helpline Numbers in Your Contacts',
    summary:
      'Scammers place fake customer-care numbers in search ads. Saving your real bank helpline and 1930 in your phone prevents accidentally calling a fraudster.',
    actionStep: 'Save "Cyber Helpline 1930" and the customer care number printed on the back of your bank card.',
    riskTag: 'Safe',
    readTime: '1 min read',
  },
];

export const THREAT_SUMMARY_CARDS = [
  {
    label: 'National Cyber Helpline',
    value: '1930',
    context: '24×7 Golden-Hour financial fraud freeze',
    risk: 'High Risk' as const,
  },
  {
    label: 'Top Rising Threat',
    value: 'Digital Arrest',
    context: 'Fake Police, CBI, Customs & TRAI video calls',
    risk: 'High Risk' as const,
  },
  {
    label: 'Most Abused Android Combo',
    value: '3 Permissions',
    context: 'Accessibility + Overlay + Read SMS spyware',
    risk: 'Suspicious' as const,
  },
  {
    label: 'Core Defense Readiness',
    value: '6 Domains',
    context: 'Interactive quiz & downloadable certificate',
    risk: 'Safe' as const,
  },
];
