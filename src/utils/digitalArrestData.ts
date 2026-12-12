export interface ScenarioChoice {
  id: string;
  text: string;
  isSafe: boolean;
  feedbackTitle: string;
  feedbackBody: string;
}

export interface ArrestScenarioStep {
  stepNumber: number;
  title: string;
  callerLine: string;
  pressureTactic: string;
  choices: ScenarioChoice[];
}

export interface ClaimVsReality {
  id: string;
  scammerClaim: string;
  legalReality: string;
}

export interface ActionChecklistStep {
  step: number;
  title: string;
  detail: string;
}

export const DIGITAL_ARREST_SCENARIOS: ArrestScenarioStep[] = [
  {
    stepNumber: 1,
    title: 'The Initial Threat Call',
    callerLine:
      '"Hello, I am calling from TRAI / Mumbai Customs. A courier parcel booked with your Aadhaar was seized with illegal passports. Your mobile number will be disconnected in 2 hours unless we connect you to Cyber Police right now."',
    pressureTactic: 'Urgency + Fear of Authority (2-hour cutoff threat)',
    choices: [
      {
        id: 's1-a',
        text: 'Press 1 immediately to speak to their "Cyber Police officer" and explain you are innocent',
        isSafe: false,
        feedbackTitle: 'Risky Choice — That connects you to the scam studio',
        feedbackBody:
          'Automated IVR calls claiming to be TRAI, FedEx, or Customs are a known gateway to fake police video calls. Never press keys or stay on the line to "clear your name".',
      },
      {
        id: 's1-b',
        text: 'Disconnect the call immediately without sharing your Aadhaar or personal info',
        isSafe: true,
        feedbackTitle: 'Safe Response — You broke the scam script early',
        feedbackBody:
          'TRAI never disconnects numbers via automated warning calls, and Customs does not transfer phone calls directly to Police on WhatsApp or Skype. Hanging up immediately protects you.',
      },
      {
        id: 's1-c',
        text: 'Read out your Aadhaar number so they can check if it was a mistake',
        isSafe: false,
        feedbackTitle: 'Risky Choice — Never confirm identity details to unknown callers',
        feedbackBody:
          'Scammers use any details you provide to fabricate realistic fake FIRs and arrest warrants with your real name and address.',
      },
    ],
  },
  {
    stepNumber: 2,
    title: 'The Fake Police Video Call',
    callerLine:
      '"We have issued a non-bailable warrant against you. Turn on your camera, lock your room door, and do NOT tell your family—you are now under Digital Arrest. Show your Aadhaar card to the camera."',
    pressureTactic: 'Isolation + Uniform Intimidation + Secrecy Order',
    choices: [
      {
        id: 's2-a',
        text: 'Lock the door and stay on camera so they do not send police to your home',
        isSafe: false,
        feedbackTitle: 'Risky Choice — Isolation is how scammers maintain psychological control',
        feedbackBody:
          'No Indian law authorizes "Digital Arrest" or requires locking yourself alone on a video call. Scammers forbid calling relatives because a second person immediately recognizes the fraud.',
      },
      {
        id: 's2-b',
        text: 'End the video call, block the number, and tell a family member or friend right away',
        isSafe: true,
        feedbackTitle: 'Safe Response — Breaking isolation stops the scam',
        feedbackBody:
          'Real police, CBI, or ED officers never conduct interrogations or arrests on WhatsApp/Skype video calls. Ending the call and involving a trusted family member immediately neutralizes the threat.',
      },
      {
        id: 's2-c',
        text: 'Ask them to send the arrest warrant PDF on WhatsApp to verify if it looks real',
        isSafe: false,
        feedbackTitle: 'Risky Choice — Scammers keep forged court seals ready',
        feedbackBody:
          'Fraudsters routinely send fake Supreme Court, CBI, and RBI PDFs with forged stamps. Official summons are never served via WhatsApp video calls.',
      },
    ],
  },
  {
    stepNumber: 3,
    title: 'The "Verification Deposit" Demand',
    callerLine:
      '"To prove your savings are not linked to money laundering, transfer ₹2,50,000 to this RBI Safe Verification Account via RTGS. Once cleared in 30 minutes, the court will refund every rupee."',
    pressureTactic: 'Fake Legal Clearance + False Refund Promise',
    choices: [
      {
        id: 's3-a',
        text: 'Transfer a smaller amount first to test if they refund it',
        isSafe: false,
        feedbackTitle: 'Risky Choice — Any transferred money goes straight to mule accounts',
        feedbackBody:
          'There is no such thing as an "RBI Safe Verification Account". Money transferred to scammers is moved across mule accounts within minutes.',
      },
      {
        id: 's3-b',
        text: 'Refuse any transfer, preserve screenshots of the caller ID, and dial 1930 or report at cybercrime.gov.in',
        isSafe: true,
        feedbackTitle: 'Safe Response — Zero money lost and threat reported',
        feedbackBody:
          'No court, police officer, or RBI official will ever ask you to transfer money to prove your innocence. Reporting the caller ID to 1930 helps authorities freeze scam networks.',
      },
    ],
  },
];

export const CLAIM_VS_REALITY: ClaimVsReality[] = [
  {
    id: 'cr-1',
    scammerClaim: '"You are under Digital Arrest. Stay on WhatsApp/Skype video until investigation ends."',
    legalReality:
      'There is NO concept of "Digital Arrest" in Indian law. Police, CBI, ED, and Customs never arrest or interrogate citizens over video calls.',
  },
  {
    id: 'cr-2',
    scammerClaim: '"Transfer your bank balance to an RBI verification account; it will be refunded after audit."',
    legalReality:
      'The Reserve Bank of India (RBI) and courts NEVER ask individuals to transfer funds to verify legality. Any demand for money is 100% a scam.',
  },
  {
    id: 'cr-3',
    scammerClaim: '"This is a national security matter—do not inform your family or visit a local police station."',
    legalReality:
      'Legitimate officers never forbid you from consulting family, a lawyer, or verifying in person at your nearest local police station.',
  },
  {
    id: 'cr-4',
    scammerClaim: '"Look at my police uniform and this Supreme Court arrest warrant PDF I sent on WhatsApp."',
    legalReality:
      'Scammers use rented studio backdrops, fake uniforms, AI voice cloning, and forged PDF letterheads. Real warrants are never executed over chat apps.',
  },
];

export const IMMEDIATE_ACTION_CHECKLIST: ActionChecklistStep[] = [
  {
    step: 1,
    title: 'Disconnect Immediately',
    detail: 'Hang up the phone or video call right away. Do not argue, apologize, or attempt to "prove your innocence" to the caller.',
  },
  {
    step: 2,
    title: 'Do Not Transfer Money or Share OTPs',
    detail: 'Never initiate UPI, NEFT, or RTGS transfers, and never share Aadhaar, PAN, bank statements, or screen-sharing access.',
  },
  {
    step: 3,
    title: 'Talk to Family & Preserve Evidence',
    detail: 'Tell a family member immediately to break panic. Save screenshots of the caller’s phone number, WhatsApp profile, bank account details, and fake documents.',
  },
  {
    step: 4,
    title: 'Dial 1930 & Report at cybercrime.gov.in',
    detail: 'If money was sent, call the National Cyber Crime Helpline (1930) within the Golden Hour to freeze fraudulent accounts and file a report at cybercrime.gov.in.',
  },
];
