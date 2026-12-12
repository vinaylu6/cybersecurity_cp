import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  evaluateQuizAnswers,
  generateCertificateId,
  QUIZ_QUESTIONS,
} from '../utils/quizData';
import {
  downloadCanvasAsPng,
  renderCertificateToCanvas,
} from '../utils/certificateCanvas';
import { RiskBadge } from './RiskBadge';

export function QuizCertificateView() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);

  const [participantName, setParticipantName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [certificateReady, setCertificateReady] = useState(false);
  const [verificationId, setVerificationId] = useState(() => generateCertificateId());

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const currentQuestion = QUIZ_QUESTIONS[currentIndex];
  const selectedOption = answers[currentQuestion.id];
  const hasAnsweredCurrent = typeof selectedOption === 'number';
  const answeredTotal = Object.keys(answers).length;

  const summary = useMemo(() => evaluateQuizAnswers(answers), [answers]);

  const formattedDate = useMemo(
    () =>
      new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    []
  );

  useEffect(() => {
    if (certificateReady && canvasRef.current) {
      renderCertificateToCanvas(canvasRef.current, {
        participantName: participantName.trim(),
        correctCount: summary.correctCount,
        totalQuestions: summary.totalQuestions,
        percentage: summary.percentage,
        gradeLabel: summary.gradeLabel,
        issueDate: formattedDate,
        verificationId,
      });
    }
  }, [certificateReady, participantName, summary, formattedDate, verificationId]);

  function handleAnswer(optionIndex: number) {
    if (hasAnsweredCurrent) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));
  }

  function handleNext() {
    if (currentIndex < QUIZ_QUESTIONS.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setShowResults(true);
    }
  }

  function handleRetake() {
    setCurrentIndex(0);
    setAnswers({});
    setShowResults(false);
    setCertificateReady(false);
    setNameError(null);
    setVerificationId(generateCertificateId());
  }

  function handleGenerateCertificate(e: FormEvent) {
    e.preventDefault();
    const cleaned = participantName.trim();
    if (cleaned.length < 2) {
      setNameError('Please enter your full name (at least 2 characters) to print on the certificate.');
      return;
    }
    setNameError(null);
    setCertificateReady(true);
  }

  function handleDownloadPng() {
    if (!canvasRef.current) return;
    const safeName = participantName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'participant';
    downloadCanvasAsPng(canvasRef.current, `cyber-shield-certificate-${safeName}.png`);
  }

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          6-Domain Awareness Quiz &amp; Digital Certificate
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-300">
          Complete 6 real-world questions spanning Phishing Links, Digital Arrest Scams, Android
          Permissions, UPI &amp; Banking Safety, Passwords &amp; 2FA, and Social Engineering to
          unlock your personalized PNG Digital Awareness Certificate.
        </p>
      </header>

      {!showResults ? (
        <section
          aria-labelledby="quiz-question-heading"
          className="rounded-2xl border border-slate-800 bg-[#131C31] p-6 sm:p-8 space-y-6"
        >
          {/* Progress header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <span className="font-mono font-semibold text-sky-400 tabular-nums">
                Question {currentIndex + 1} of {QUIZ_QUESTIONS.length}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-white">{currentQuestion.domain}</span>
            </div>
            <span className="font-mono text-sm text-slate-400 tabular-nums">
              {answeredTotal}/{QUIZ_QUESTIONS.length} answered
            </span>
          </div>

          {/* Domain progress strip */}
          <div className="grid grid-cols-6 gap-2" aria-hidden="true">
            {QUIZ_QUESTIONS.map((q, idx) => {
              const userAns = answers[q.id];
              const isCurrent = idx === currentIndex;
              let barColor = 'bg-slate-800';
              if (typeof userAns === 'number') {
                barColor = userAns === q.correctIndex ? 'bg-emerald-500' : 'bg-amber-500';
              } else if (isCurrent) {
                barColor = 'bg-sky-500';
              }
              return <div key={q.id} className={`h-2 rounded-full ${barColor}`} />;
            })}
          </div>

          {/* Prompt */}
          <h2
            id="quiz-question-heading"
            className="text-xl font-bold leading-snug text-white sm:text-2xl"
          >
            {currentQuestion.prompt}
          </h2>

          {/* Answer options */}
          <div className="space-y-3">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = idx === currentQuestion.correctIndex;

              let buttonClass =
                'border-slate-700 bg-[#0B1120] text-slate-100 hover:border-sky-400/60 hover:bg-slate-900';
              if (hasAnsweredCurrent) {
                if (isCorrect) {
                  buttonClass = 'border-emerald-500 bg-emerald-500/15 text-emerald-100';
                } else if (isSelected && !isCorrect) {
                  buttonClass = 'border-red-500 bg-red-500/15 text-red-100';
                } else {
                  buttonClass = 'border-slate-800 bg-[#0B1120]/60 text-slate-400';
                }
              }

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleAnswer(idx)}
                  disabled={hasAnsweredCurrent}
                  className={`flex min-h-[56px] w-full items-start gap-3.5 rounded-xl border p-4 text-left text-base leading-relaxed transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${buttonClass}`}
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current font-mono text-xs font-bold">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="flex-1">{option}</span>
                </button>
              );
            })}
          </div>

          {/* Instant answer explanation */}
          {hasAnsweredCurrent && (
            <div
              role="status"
              aria-live="polite"
              className={`rounded-xl border p-5 space-y-3 ${
                selectedOption === currentQuestion.correctIndex
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-amber-500/40 bg-amber-500/10'
              }`}
            >
              <div className="flex items-center gap-2 text-base font-bold text-white">
                {selectedOption === currentQuestion.correctIndex ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" aria-hidden="true" />
                    <span>Correct Answer!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-amber-400" aria-hidden="true" />
                    <span>Good Catch to Learn Now</span>
                  </>
                )}
              </div>
              <p className="text-base leading-relaxed text-slate-200">
                {currentQuestion.explanation}
              </p>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-sky-500 px-6 py-3 text-base font-bold text-slate-950 transition-colors hover:bg-sky-400"
                >
                  {currentIndex < QUIZ_QUESTIONS.length - 1
                    ? 'Next Question'
                    : 'View Final Score & Certificate'}
                </button>
              </div>
            </div>
          )}
        </section>
      ) : (
        <div className="space-y-8">
          {/* Score Breakdown */}
          <section className="rounded-2xl border border-slate-800 bg-[#131C31] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col gap-4 border-b border-slate-800 pb-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-sky-400">Assessment Complete</p>
                <h2 className="text-2xl font-extrabold text-white sm:text-3xl tabular-nums">
                  Your Score: {summary.correctCount} / {summary.totalQuestions} ({summary.percentage}%)
                </h2>
                <p className="text-base text-slate-300">Standing: {summary.gradeLabel}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <RiskBadge level={summary.passed ? 'Safe' : 'Suspicious'} />
                <button
                  type="button"
                  onClick={handleRetake}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-700 bg-[#0B1120] px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Retake Quiz</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {summary.domainBreakdown.map((item, idx) => (
                <div
                  key={item.domain}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0B1120] p-4"
                >
                  <div>
                    <p className="font-mono text-xs text-slate-400">Domain 0{idx + 1}</p>
                    <p className="text-base font-semibold text-white">{item.domain}</p>
                  </div>
                  {item.correct ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" aria-label="Passed" />
                  ) : (
                    <XCircle className="h-5 w-5 shrink-0 text-amber-400" aria-label="Needs review" />
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Digital Awareness Certificate Generator */}
          <section
            aria-labelledby="certificate-heading"
            className="rounded-2xl border border-sky-500/30 bg-[#131C31] p-6 sm:p-8 space-y-6"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-sky-400">
                <Award className="h-5 w-5" aria-hidden="true" />
                <span className="text-sm font-semibold">HTML5 Canvas Certificate Generator</span>
              </div>
              <h2 id="certificate-heading" className="text-xl font-bold text-white sm:text-2xl">
                Generate Your Digital Awareness Certificate
              </h2>
              <p className="text-base text-slate-300">
                Enter your full name below to render and download a high-resolution PNG certificate
                with your score, date, unique verification ID, and project credits.
              </p>
            </div>

            <form onSubmit={handleGenerateCertificate} className="space-y-3" noValidate>
              <label htmlFor="participant-name-input" className="block text-base font-semibold text-white">
                Participant Full Name
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="participant-name-input"
                  type="text"
                  maxLength={40}
                  value={participantName}
                  onChange={(e) => {
                    setParticipantName(e.target.value);
                    if (nameError) setNameError(null);
                  }}
                  placeholder="e.g., Aarav Sharma"
                  className="min-h-[48px] flex-1 rounded-xl border border-slate-700 bg-[#0B1120] px-4 py-3 text-base text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-sky-500 px-6 py-3 text-base font-bold text-slate-950 transition-colors hover:bg-sky-400 whitespace-nowrap shrink-0"
                >
                  <Award className="h-5 w-5" aria-hidden="true" />
                  <span>Generate Certificate</span>
                </button>
              </div>
              {nameError && (
                <p role="alert" className="text-sm font-medium text-red-300">
                  {nameError}
                </p>
              )}
            </form>

            {certificateReady && (
              <div className="space-y-4 border-t border-slate-800 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-sm text-slate-300">
                    Verification ID:{' '}
                    <span className="font-mono font-semibold text-sky-300">{verificationId}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-base font-bold text-slate-950 transition-colors hover:bg-emerald-400 whitespace-nowrap"
                  >
                    <Download className="h-5 w-5" aria-hidden="true" />
                    <span>Download Certificate (PNG)</span>
                  </button>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-700 bg-[#0B1120]">
                  <canvas
                    ref={canvasRef}
                    data-testid="certificate-canvas"
                    aria-label={`Cyber Shield Digital Awareness Certificate for ${participantName.trim()}`}
                    className="block h-auto w-full"
                  />
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
