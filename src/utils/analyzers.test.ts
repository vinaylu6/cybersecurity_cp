import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeUrlLocally, normalizeInputUrl } from './urlAnalyzer';
import { analyzeAndroidPermissions } from './permissionAnalyzer';
import { evaluateQuizAnswers, generateCertificateId, QUIZ_QUESTIONS } from './quizData';
import { generateTrackingId, validateReportInput } from './reportHelpers';

test('URL analyzer marks verified official HTTPS banking portal as Safe', () => {
  const result = analyzeUrlLocally('https://www.sbi.co.in');
  assert.equal(result.verdict, 'Safe');
  assert.equal(result.riskScore, 0);
  assert.equal(result.redFlags.length, 0);
});

test('URL analyzer flags fake Paytm KYC phishing URL as High Risk', () => {
  const result = analyzeUrlLocally('http://paytm-kyc-update.xyz/verify-account');
  assert.equal(result.verdict, 'High Risk');
  assert.ok(result.riskScore >= 70, `Expected high risk score, got ${result.riskScore}`);
  const codes = result.redFlags.map((f) => f.code);
  assert.ok(codes.includes('NO_HTTPS'));
  assert.ok(codes.includes('SUSPICIOUS_TLD'));
  assert.ok(codes.includes('TYPOSQUATTING'));
  assert.ok(codes.includes('URGENT_LURE'));
});

test('URL analyzer flags raw IP host and rejects javascript: URLs', () => {
  const ipResult = analyzeUrlLocally('http://192.168.45.12/sbi-verify/urgent');
  assert.equal(ipResult.verdict, 'High Risk');
  assert.ok(ipResult.redFlags.some((f) => f.code === 'IP_HOST'));

  assert.throws(() => normalizeInputUrl('javascript:alert(1)'), /Unsafe non-web URL scheme/);
});

test('Android permission analyzer detects toxic banking trojan combination', () => {
  const audit = analyzeAndroidPermissions('flashlight_calculator', [
    'BIND_ACCESSIBILITY_SERVICE',
    'SYSTEM_ALERT_WINDOW',
    'READ_SMS',
  ]);
  assert.equal(audit.verdict, 'High Risk');
  assert.ok(audit.riskScore >= 85);
  assert.ok(audit.toxicCombos.some((c) => c.id === 'BANKING_TROJAN_TRIFECTA'));
  assert.equal(audit.overPrivileged.length, 3);
});

test('Android permission analyzer allows expected Camera permission on Photo Editor as Safe', () => {
  const audit = analyzeAndroidPermissions('photo_editor', ['CAMERA']);
  assert.equal(audit.verdict, 'Safe');
  assert.equal(audit.overPrivileged.length, 0);
  assert.equal(audit.toxicCombos.length, 0);
});

test('6-domain quiz scoring evaluates perfect and partial scores accurately', () => {
  assert.equal(QUIZ_QUESTIONS.length, 6);
  const allCorrect: Record<number, number> = {};
  for (const q of QUIZ_QUESTIONS) {
    allCorrect[q.id] = q.correctIndex;
  }
  const perfect = evaluateQuizAnswers(allCorrect);
  assert.equal(perfect.correctCount, 6);
  assert.equal(perfect.percentage, 100);
  assert.equal(perfect.passed, true);

  const partial = evaluateQuizAnswers({ 1: QUIZ_QUESTIONS[0].correctIndex, 2: 0 });
  assert.equal(partial.correctCount, 1);
  assert.equal(partial.passed, false);

  const certId = generateCertificateId(4210);
  assert.match(certId, /^CS-CERT-2026-\d{4}[A-Z]{2}$/);
});

test('Incident report validator rejects empty fields and formats tracking IDs', () => {
  const invalid = validateReportInput({
    category: 'Phishing URL',
    indicator: 'ab',
    description: 'short',
  });
  assert.equal(invalid.valid, false);

  const valid = validateReportInput({
    category: 'Fraudulent UPI ID',
    indicator: 'scammer99@okaxis',
    description: 'Caller sent a fake cashback collect request asking for my UPI PIN.',
  });
  assert.equal(valid.valid, true);

  const trackingId = generateTrackingId(3821);
  assert.match(trackingId, /^CS-2026-\d{4}$/);
});
