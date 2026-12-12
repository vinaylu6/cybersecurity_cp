export interface QuizQuestion {
  id: number;
  domain: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizScoreSummary {
  correctCount: number;
  totalQuestions: number;
  percentage: number;
  gradeLabel: string;
  passed: boolean;
  domainBreakdown: { domain: string; correct: boolean }[];
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    domain: 'Phishing Links',
    prompt:
      'You receive an SMS saying: "Your SBI KYC expires in 2 hours. Update immediately at http://sbi-kyc-verify.xyz". What is the safest action?',
    options: [
      'Click the link quickly so your bank account is not frozen',
      'Delete the message and check your official YONO/SBI app or call the bank helpline directly',
      'Reply to the SMS asking for the officer’s employee ID',
      'Forward the link to family members to check if it opens for them',
    ],
    correctIndex: 1,
    explanation:
      'Banks never send unencrypted HTTP links on ".xyz" domains or threaten 2-hour account suspension. Always verify inside your official bank app or by calling the number printed on the back of your debit card.',
  },
  {
    id: 2,
    domain: 'Digital Arrest Scams',
    prompt:
      'Someone in a police uniform calls you on WhatsApp Video claiming your Aadhaar is linked to a parcel with illegal items and orders you to stay on camera under "Digital Arrest" until you transfer a verification deposit. What is true?',
    options: [
      'Stay on the video call and transfer the deposit because it is refundable',
      'Real Indian Police, CBI, and Customs NEVER conduct "Digital Arrest" over video calls or ask for money to verify innocence—hang up and dial 1930',
      'Share your Aadhaar and bank balance screenshot to clear your name quickly',
      'Keep the call secret from family members as instructed by the caller',
    ],
    correctIndex: 1,
    explanation:
      '"Digital Arrest" does not exist under Indian law. Law enforcement never arrests citizens via Skype/WhatsApp video or demands money transfers to "RBI safe accounts". Disconnect immediately and report at 1930.',
  },
  {
    id: 3,
    domain: 'Android App Permissions',
    prompt:
      'A free Flashlight app downloaded from a WhatsApp link asks for Accessibility Service, Display Over Other Apps, and Read SMS permissions. What does this indicate?',
    options: [
      'Normal permissions needed to make the flashlight brighter',
      'A high-risk banking trojan/spyware combination that can hijack your screen and steal OTPs',
      'Standard Android Play Store verification settings',
      'Safe as long as you only use the flashlight at night',
    ],
    correctIndex: 1,
    explanation:
      'A flashlight has zero reason to read SMS OTPs, draw over banking apps, or control Accessibility Service. That exact trio is a classic banking trojan signature—uninstall immediately.',
  },
  {
    id: 4,
    domain: 'UPI & Banking Safety',
    prompt:
      'A buyer on an online marketplace sends you a QR code and says: "Scan this and enter your UPI PIN to receive ₹5,000 immediately." What happens if you enter your UPI PIN?',
    options: [
      '₹5,000 is credited safely to your bank account',
      'Money is DEBITED from your account—you NEVER need a UPI PIN or QR scan to receive money',
      'The buyer’s identity gets verified by NPCI',
      'The payment is held in escrow until delivery',
    ],
    correctIndex: 1,
    explanation:
      'Your UPI PIN is ONLY required to send money out of your account. Receiving funds never requires scanning a QR code, approving a Collect Request, or entering your PIN.',
  },
  {
    id: 5,
    domain: 'Passwords & 2FA',
    prompt:
      'Which approach best protects your email, student portal, and online banking accounts?',
    options: [
      'Using your date of birth and mobile number across all websites so you never forget',
      'Using a unique 12+ character passphrase for every important account plus Two-Factor Authentication (2FA)',
      'Writing your passwords in a public notes folder and turning off 2FA for faster login',
      'Sharing your email password with a friend as a backup',
    ],
    correctIndex: 1,
    explanation:
      'Unique long passphrases stop a breach on one website from unlocking your bank or email, while 2FA adds a second lock even if someone guesses your password.',
  },
  {
    id: 6,
    domain: 'Social Engineering',
    prompt:
      'A caller claiming to be from your bank’s fraud desk reads out the last 4 digits of your card and asks you to read back the 6-digit OTP just sent to your phone to "cancel a fake transaction". What should you do?',
    options: [
      'Share the OTP because they already knew the last 4 digits of your card',
      'Refuse to share the OTP and end the call—OTPs authorize transactions, they never cancel them',
      'Install the screen-sharing app (AnyDesk/TeamViewer) they recommend so they can cancel it for you',
      'Give them your CVV number instead of the OTP',
    ],
    correctIndex: 1,
    explanation:
      'Scammers use partial leaked details to build false trust. Never share an OTP or install remote screen-sharing apps for any caller—an OTP is used to approve a payment, never to reverse one.',
  },
];

export function evaluateQuizAnswers(answers: Record<number, number>): QuizScoreSummary {
  const domainBreakdown = QUIZ_QUESTIONS.map((q) => ({
    domain: q.domain,
    correct: answers[q.id] === q.correctIndex,
  }));

  const correctCount = domainBreakdown.filter((item) => item.correct).length;
  const totalQuestions = QUIZ_QUESTIONS.length;
  const percentage = Math.round((correctCount / totalQuestions) * 100);

  let gradeLabel = 'Keep Practicing';
  if (percentage === 100) gradeLabel = 'Cyber Guardian (Distinction)';
  else if (percentage >= 83) gradeLabel = 'Cyber Vigilant';
  else if (percentage >= 67) gradeLabel = 'Cyber Aware';

  return {
    correctCount,
    totalQuestions,
    percentage,
    gradeLabel,
    passed: correctCount >= 4,
    domainBreakdown,
  };
}

export function generateCertificateId(seed?: number): string {
  const randomNum =
    typeof seed === 'number'
      ? Math.abs(Math.floor(seed)) % 9000 + 1000
      : Math.floor(1000 + Math.random() * 9000);
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const suffix =
    chars[randomNum % chars.length] + chars[Math.floor(randomNum / 7) % chars.length];
  return `CS-CERT-2026-${randomNum}${suffix}`;
}
