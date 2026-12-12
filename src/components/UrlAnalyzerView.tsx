import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Flag,
  Loader2,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  analyzeUrlLocally,
  SAMPLE_URLS,
  type UrlAnalysisResult,
} from '../utils/urlAnalyzer';
import { RiskBadge } from './RiskBadge';

interface UrlAnalyzerViewProps {
  onReportSuspiciousUrl: (url: string) => void;
}

export function UrlAnalyzerView({ onReportSuspiciousUrl }: UrlAnalyzerViewProps) {
  const [urlInput, setUrlInput] = useState('');
  const [result, setResult] = useState<UrlAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function runAnalysis(targetUrl: string) {
    setError(null);
    const trimmed = targetUrl.trim();
    if (!trimmed) {
      setError('Please enter a website URL or choose one of the sample links below.');
      setResult(null);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/analyze-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmed }),
      });

      if (response.ok) {
        const data = (await response.json()) as UrlAnalysisResult;
        setResult(data);
        setIsLoading(false);
        return;
      }

      if (response.status === 400) {
        const errBody = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(errBody?.error || 'Invalid URL format.');
        setResult(null);
        setIsLoading(false);
        return;
      }

      // Fallback cleanly to local heuristic engine if server returns 5xx or is absent
      const localFallback = analyzeUrlLocally(trimmed);
      setResult(localFallback);
    } catch {
      try {
        const localFallback = analyzeUrlLocally(trimmed);
        setResult(localFallback);
      } catch (localErr) {
        setError(localErr instanceof Error ? localErr.message : 'Unable to analyze this URL.');
        setResult(null);
      }
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void runAnalysis(urlInput);
  }

  function handleSelectSample(sampleUrl: string) {
    setUrlInput(sampleUrl);
    void runAnalysis(sampleUrl);
  }

  const scoreColorClass =
    !result
      ? 'bg-sky-500'
      : result.verdict === 'High Risk'
        ? 'bg-red-500'
        : result.verdict === 'Suspicious'
          ? 'bg-amber-500'
          : 'bg-emerald-500';

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Phishing &amp; URL Analyzer
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-300">
          Paste any SMS, WhatsApp, or email link before tapping it. Cyber Shield checks HTTPS
          encryption, IP hosts, high-abuse TLDs, Indian bank typosquatting, deep subdomains, and
          urgent lure keywords.
        </p>
      </header>

      {/* URL Input Form */}
      <section className="rounded-2xl border border-slate-800 bg-[#131C31] p-6">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-2">
            <label htmlFor="url-analyzer-input" className="block text-base font-semibold text-white">
              Website Link to Inspect
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="url-analyzer-input"
                type="url"
                inputMode="url"
                autoComplete="off"
                spellCheck={false}
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="https://www.sbi.co.in or http://paytm-kyc-update.xyz/verify"
                className="min-h-[48px] flex-1 rounded-xl border border-slate-700 bg-[#0B1120] px-4 py-3 font-mono text-base text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-sky-500 px-6 py-3 text-base font-bold text-slate-950 transition-colors hover:bg-sky-400 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 whitespace-nowrap shrink-0"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Search className="h-5 w-5" aria-hidden="true" />
                    <span>Analyze URL</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {/* One-click Sample Test Links */}
          <div className="border-t border-slate-800 pt-4">
            <p className="mb-3 text-sm font-semibold text-slate-300">
              Try a One-Click Sample Test Link:
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {SAMPLE_URLS.map((sample) => (
                <button
                  key={sample.url}
                  type="button"
                  onClick={() => handleSelectSample(sample.url)}
                  className="flex min-h-[56px] flex-col justify-between gap-1 rounded-xl border border-slate-800 bg-[#0B1120] p-3.5 text-left transition-colors hover:border-sky-500/50 hover:bg-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">{sample.label}</span>
                    <RiskBadge level={sample.expected} size="sm" />
                  </div>
                  <span className="truncate font-mono text-xs text-slate-400">{sample.url}</span>
                </button>
              ))}
            </div>
          </div>
        </form>
      </section>

      {/* Analysis Result Output */}
      {result && (
        <section
          aria-live="polite"
          aria-labelledby="url-result-heading"
          className="space-y-6 rounded-2xl border border-slate-800 bg-[#131C31] p-6 sm:p-8"
        >
          <div className="flex flex-col gap-4 border-b border-slate-800 pb-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h2 id="url-result-heading" className="text-xl font-bold text-white">
                  Scan Result
                </h2>
                <RiskBadge level={result.verdict} />
              </div>
              <p className="break-all font-mono text-sm text-slate-300">{result.normalizedUrl}</p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="text-right">
                <p className="text-sm text-slate-400">Risk Score</p>
                <p className="font-mono text-3xl font-extrabold text-white tabular-nums">
                  {result.riskScore}
                  <span className="text-lg font-medium text-slate-400">/100</span>
                </p>
              </div>
            </div>
          </div>

          {/* Score bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm text-slate-400">
              <span>0 (Safe)</span>
              <span>25 (Suspicious)</span>
              <span>60–100 (High Risk)</span>
            </div>
            <div
              className="h-3 w-full overflow-hidden rounded-full bg-slate-800"
              role="progressbar"
              aria-valuenow={result.riskScore}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Phishing risk score out of 100"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${scoreColorClass}`}
                style={{ width: `${Math.max(4, result.riskScore)}%` }}
              />
            </div>
          </div>

          {/* Plain-Language AI / Fallback Explanation */}
          <div className="rounded-xl border border-sky-500/25 bg-[#0B1120] p-5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-bold text-sky-300">
                <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Plain-Language Explanation</span>
              </h3>
              <span className="text-xs text-slate-400">
                {result.aiSource === 'gemini'
                  ? 'Powered by Gemini AI + Heuristic Engine'
                  : 'Automated Local Security Engine'}
              </span>
            </div>
            <p className="text-base leading-relaxed text-slate-200">{result.explanation}</p>
          </div>

          {/* Bulleted Red-Flag Breakdown or Verified Signals */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-y-3">
              <h3 className="text-lg font-bold text-white">
                Detected Red Flags ({result.redFlags.length})
              </h3>
              {result.redFlags.length === 0 ? (
                <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-base text-emerald-200">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>
                    No common phishing indicators, typosquatting, or high-abuse TLDs were detected
                    in this URL.
                  </span>
                </div>
              ) : (
                <ul className="space-y-3">
                  {result.redFlags.map((flag) => (
                    <li
                      key={flag.code}
                      className="rounded-xl border border-slate-800 bg-[#0B1120] p-4"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-base font-semibold text-white">{flag.label}</span>
                        <span className="font-mono text-xs font-semibold text-red-300 tabular-nums shrink-0">
                          +{flag.weight} risk
                        </span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-slate-300">{flag.detail}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white">Safety Signals &amp; Next Step</h3>
              <ul className="space-y-2.5">
                {result.positiveSignals.map((sig) => (
                  <li
                    key={sig}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-[#0B1120] p-4 text-sm text-slate-200"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                      aria-hidden="true"
                    />
                    <span>{sig}</span>
                  </li>
                ))}
                {result.positiveSignals.length === 0 && (
                  <li className="rounded-xl border border-slate-800 bg-[#0B1120] p-4 text-sm text-slate-300">
                    No positive encryption or trusted-domain verification signals were found.
                  </li>
                )}
              </ul>

              {result.verdict !== 'Safe' && (
                <button
                  type="button"
                  onClick={() => onReportSuspiciousUrl(result.normalizedUrl)}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-red-500/40 bg-red-500/15 px-5 py-3 text-base font-semibold text-red-200 transition-colors hover:bg-red-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
                >
                  <Flag className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>Report This Suspicious URL to Community Feed</span>
                </button>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
