import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  PhoneCall,
  RotateCcw,
  Scale,
  ShieldAlert,
  VideoOff,
} from 'lucide-react';
import {
  CLAIM_VS_REALITY,
  DIGITAL_ARREST_SCENARIOS,
  IMMEDIATE_ACTION_CHECKLIST,
  type ScenarioChoice,
} from '../utils/digitalArrestData';
import { RiskBadge } from './RiskBadge';

export function DigitalArrestView() {
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedChoices, setSelectedChoices] = useState<Record<number, ScenarioChoice>>({});

  const currentScenario = DIGITAL_ARREST_SCENARIOS[stepIndex];
  const currentChoice = selectedChoices[currentScenario.stepNumber];
  const completedCount = Object.keys(selectedChoices).length;
  const safeCount = Object.values(selectedChoices).filter((c) => c.isSafe).length;
  const allCompleted = completedCount === DIGITAL_ARREST_SCENARIOS.length;

  function handleSelectChoice(choice: ScenarioChoice) {
    setSelectedChoices((prev) => ({
      ...prev,
      [currentScenario.stepNumber]: choice,
    }));
  }

  function handleResetSimulator() {
    setStepIndex(0);
    setSelectedChoices({});
  }

  return (
    <div className="space-y-10">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Digital Arrest Scam Learning Center
          </h1>
          <RiskBadge level="High Risk" />
        </div>
        <p className="max-w-3xl text-base leading-relaxed text-slate-300">
          Fraudsters impersonate Police, CBI, Customs, ED, or TRAI officers on WhatsApp or Skype
          video calls, using fake uniforms and forged arrest warrants to trap victims in fear and
          coerce bank transfers. Under Indian law,{' '}
          <strong className="text-white">&ldquo;Digital Arrest&rdquo; does not exist</strong>.
        </p>
      </header>

      {/* How the Scam Operates — 3 clear stages */}
      <section aria-labelledby="how-scam-works-heading" className="space-y-4">
        <h2 id="how-scam-works-heading" className="text-xl font-bold text-white">
          How Fake Video-Call &ldquo;Digital Arrest&rdquo; Scams Operate
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-[#131C31] p-5 space-y-2">
            <p className="font-mono text-sm font-semibold text-sky-400">Stage 01</p>
            <h3 className="text-lg font-bold text-white">Fear Trigger Call</h3>
            <p className="text-base leading-relaxed text-slate-300">
              An automated call or fake TRAI/Customs agent claims a parcel with drugs, fake
              passports, or illegal SIM cards was linked to your Aadhaar.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#131C31] p-5 space-y-2">
            <p className="font-mono text-sm font-semibold text-sky-400">Stage 02</p>
            <h3 className="text-lg font-bold text-white">Fake Uniform &amp; Isolation</h3>
            <p className="text-base leading-relaxed text-slate-300">
              You are moved to a video call with a scammer dressed as a police officer in a staged
              office who forbids you from telling family or hanging up.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#131C31] p-5 space-y-2">
            <p className="font-mono text-sm font-semibold text-sky-400">Stage 03</p>
            <h3 className="text-lg font-bold text-white">Fake Verification Transfer</h3>
            <p className="text-base leading-relaxed text-slate-300">
              They demand an immediate RTGS/NEFT transfer to a fake &ldquo;RBI Safe Account&rdquo;
              promising an instant refund once your innocence is verified.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive 3-Step Scenario Simulator ("How Would You Respond?") */}
      <section
        aria-labelledby="simulator-heading"
        className="rounded-2xl border border-sky-500/30 bg-[#131C31] p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="simulator-heading" className="text-xl font-bold text-white sm:text-2xl">
              How Would You Respond? (3-Step Simulator)
            </h2>
            <p className="mt-1 text-base text-slate-300">
              Practice making calm, safe decisions under real scammer pressure.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-sm font-semibold text-sky-300 tabular-nums">
              Step {currentScenario.stepNumber} of {DIGITAL_ARREST_SCENARIOS.length}
            </span>
            {completedCount > 0 && (
              <button
                type="button"
                onClick={handleResetSimulator}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800 whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Restart</span>
              </button>
            )}
          </div>
        </div>

        {/* Step switcher tabs */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Simulator scenario steps">
          {DIGITAL_ARREST_SCENARIOS.map((sc, idx) => {
            const answered = selectedChoices[sc.stepNumber];
            const isActive = idx === stepIndex;
            return (
              <button
                key={sc.stepNumber}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setStepIndex(idx)}
                className={`min-h-[44px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-sky-500 text-slate-950'
                    : answered
                      ? answered.isSafe
                        ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                        : 'border border-amber-500/40 bg-amber-500/15 text-amber-200'
                      : 'border border-slate-700 bg-[#0B1120] text-slate-300 hover:bg-slate-800'
                }`}
              >
                Step {sc.stepNumber}: {sc.title}
              </button>
            );
          })}
        </div>

        {/* Simulated Caller Transcript */}
        <div className="rounded-xl border border-red-500/30 bg-[#0B1120] p-5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-red-300">
              <VideoOff className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Incoming Scam Script · Step {currentScenario.stepNumber}</span>
            </span>
            <span className="text-xs text-slate-400">
              Tactic: {currentScenario.pressureTactic}
            </span>
          </div>
          <p className="text-lg font-medium leading-relaxed text-white">
            {currentScenario.callerLine}
          </p>
        </div>

        {/* Response Choices */}
        <div className="space-y-3">
          <p className="text-base font-semibold text-white">Choose your response:</p>
          {currentScenario.choices.map((choice) => {
            const isSelected = currentChoice?.id === choice.id;
            let stateStyle =
              'border-slate-700 bg-[#0B1120] text-slate-100 hover:border-sky-400/60 hover:bg-slate-900';
            if (isSelected && choice.isSafe) {
              stateStyle = 'border-emerald-500 bg-emerald-500/15 text-emerald-100';
            } else if (isSelected && !choice.isSafe) {
              stateStyle = 'border-red-500 bg-red-500/15 text-red-100';
            }
            return (
              <button
                key={choice.id}
                type="button"
                onClick={() => handleSelectChoice(choice)}
                aria-pressed={isSelected}
                className={`flex min-h-[56px] w-full items-start gap-3 rounded-xl border p-4 text-left text-base leading-relaxed transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${stateStyle}`}
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold">
                  {isSelected ? (choice.isSafe ? '✓' : '!') : '•'}
                </span>
                <span>{choice.text}</span>
              </button>
            );
          })}
        </div>

        {/* Instant Feedback Panel */}
        {currentChoice && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-xl border p-5 space-y-2 ${
              currentChoice.isSafe
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-100'
            }`}
          >
            <div className="flex items-center gap-2 text-base font-bold">
              {currentChoice.isSafe ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
              )}
              <span>{currentChoice.feedbackTitle}</span>
            </div>
            <p className="text-base leading-relaxed text-slate-200">{currentChoice.feedbackBody}</p>

            {stepIndex < DIGITAL_ARREST_SCENARIOS.length - 1 && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setStepIndex((i) => i + 1)}
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-sky-400"
                >
                  Continue to Step {stepIndex + 2}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Simulator Completion Summary */}
        {allCompleted && (
          <div className="flex flex-col gap-3 rounded-xl border border-sky-500/40 bg-[#0B1120] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-lg font-bold text-white">
                Simulator Complete: {safeCount} of {DIGITAL_ARREST_SCENARIOS.length} Safe Decisions
              </p>
              <p className="text-sm text-slate-300">
                {safeCount === DIGITAL_ARREST_SCENARIOS.length
                  ? 'Excellent work — you spotted every coercion tactic and protected your finances.'
                  : 'Review the safe responses above so you can hang up immediately if targeted.'}
              </p>
            </div>
            <RiskBadge
              level={safeCount === DIGITAL_ARREST_SCENARIOS.length ? 'Safe' : 'Suspicious'}
            />
          </div>
        )}
      </section>

      {/* Side-by-Side Scammer Claim vs. Legal Reality */}
      <section aria-labelledby="claim-vs-reality-heading" className="space-y-4">
        <h2 id="claim-vs-reality-heading" className="text-xl font-bold text-white sm:text-2xl">
          Scammer Claim vs. Legal Reality
        </h2>
        <div className="grid grid-cols-1 gap-4">
          {CLAIM_VS_REALITY.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-1 overflow-hidden rounded-xl border border-slate-800 bg-[#131C31] md:grid-cols-2"
            >
              <div className="border-b border-slate-800 p-5 md:border-b-0 md:border-r space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-red-300">
                  <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Scammer Claim</span>
                </div>
                <p className="text-base leading-relaxed text-slate-200">{item.scammerClaim}</p>
              </div>
              <div className="bg-[#0F172A]/60 p-5 space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                  <Scale className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Legal Reality in India</span>
                </div>
                <p className="text-base leading-relaxed text-slate-200">{item.legalReality}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4-Step Immediate Action Checklist */}
      <section aria-labelledby="action-checklist-heading" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="action-checklist-heading" className="text-xl font-bold text-white sm:text-2xl">
            4-Step Immediate Action Checklist
          </h2>
          <a
            href="tel:1930"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-sky-400 whitespace-nowrap"
          >
            <PhoneCall className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Emergency Helpline: 1930</span>
          </a>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {IMMEDIATE_ACTION_CHECKLIST.map((item) => (
            <div
              key={item.step}
              className="flex gap-4 rounded-xl border border-slate-800 bg-[#131C31] p-5"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 font-mono text-lg font-bold text-sky-300 tabular-nums">
                {item.step}
              </span>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white">{item.title}</h3>
                <p className="text-base leading-relaxed text-slate-300">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
