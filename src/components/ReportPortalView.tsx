import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Flag,
  Loader2,
  PhoneCall,
  Search,
} from 'lucide-react';
import {
  generateTrackingId,
  INCIDENT_CATEGORIES,
  inferReportSeverity,
  saveLocalReports,
  validateReportInput,
  type IncidentCategory,
  type ThreatReport,
} from '../utils/reportHelpers';
import { RiskBadge } from './RiskBadge';

interface ReportPortalViewProps {
  reports: ThreatReport[];
  onReportsUpdated: (nextReports: ThreatReport[]) => void;
  prefilledIndicator?: string;
  onClearPrefill?: () => void;
}

export function ReportPortalView({
  reports,
  onReportsUpdated,
  prefilledIndicator,
  onClearPrefill,
}: ReportPortalViewProps) {
  const [category, setCategory] = useState<IncidentCategory>('Phishing URL');
  const [indicator, setIndicator] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedReport, setSubmittedReport] = useState<ThreatReport | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  const [filterCategory, setFilterCategory] = useState<'All' | IncidentCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (prefilledIndicator) {
      setCategory('Phishing URL');
      setIndicator(prefilledIndicator);
      setDescription(
        'Detected suspicious URL in the Cyber Shield Phishing Analyzer with phishing indicators.'
      );
      onClearPrefill?.();
    }
  }, [prefilledIndicator, onClearPrefill]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmittedReport(null);

    const validation = validateReportInput({ category, indicator, description });
    if (!validation.valid) {
      setFormError(validation.error || 'Please complete all required fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          indicator: indicator.trim(),
          description: description.trim(),
        }),
      });

      if (response.ok) {
        const data = (await response.json()) as {
          report: ThreatReport;
          reports: ThreatReport[];
        };
        setSubmittedReport(data.report);
        onReportsUpdated(data.reports);
        saveLocalReports(data.reports);
        setIndicator('');
        setDescription('');
        setIsSubmitting(false);
        return;
      }

      if (response.status === 400) {
        const errBody = (await response.json().catch(() => null)) as { error?: string } | null;
        setFormError(errBody?.error || 'Please check your report details.');
        setIsSubmitting(false);
        return;
      }

      throw new Error('Server unavailable');
    } catch {
      // Automatic localStorage fallback when standalone/offline
      let id = generateTrackingId();
      while (reports.some((r) => r.id === id)) {
        id = generateTrackingId();
      }
      const fallbackReport: ThreatReport = {
        id,
        category,
        indicator: indicator.trim(),
        description: description.trim(),
        severity: inferReportSeverity(category, description.trim()),
        reportedAt: new Date().toISOString(),
        source: 'local',
      };
      const updated = [fallbackReport, ...reports];
      saveLocalReports(updated);
      onReportsUpdated(updated);
      setSubmittedReport(fallbackReport);
      setIndicator('');
      setDescription('');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCopyId(id: string) {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // Ignore clipboard denial on restricted devices
    }
  }

  const visibleReports = reports.filter((item) => {
    const matchesCat = filterCategory === 'All' || item.category === filterCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.id.toLowerCase().includes(q) ||
      item.indicator.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  function formatTimestamp(iso: string): string {
    try {
      return new Date(iso).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return 'Recent';
    }
  }

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Threat &amp; Incident Reporting Portal
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-300">
          Log suspicious URLs, scam phone numbers, fraudulent UPI IDs, or Digital Arrest calls to
          generate a tracking reference ID (<span className="font-mono text-sky-300">CS-2026-XXXX</span>)
          and alert the community feed. For financial loss, also call{' '}
          <a href="tel:1930" className="font-mono font-semibold text-sky-300 underline">
            1930
          </a>{' '}
          immediately.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Reporting Form */}
        <section className="rounded-2xl border border-slate-800 bg-[#131C31] p-6 lg:col-span-5 space-y-5">
          <h2 className="text-xl font-bold text-white">Submit a Cyber Threat Report</h2>

          {submittedReport && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-base font-bold text-white">Report Logged Successfully</p>
                  <p className="text-sm text-emerald-100">
                    Tracking Reference ID:{' '}
                    <span className="font-mono font-bold text-white">{submittedReport.id}</span>
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyId(submittedReport.id)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-slate-900/70 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-slate-900"
                >
                  {copiedId ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copied ID</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy Reference ID</span>
                    </>
                  )}
                </button>
                <a
                  href="tel:1930"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-400"
                >
                  <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Call 1930 if money lost</span>
                </a>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="report-category" className="block text-sm font-semibold text-white">
                Threat Category
              </label>
              <select
                id="report-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as IncidentCategory)}
                className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-[#0B1120] px-4 py-3 text-base text-white focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
              >
                {INCIDENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="report-indicator" className="block text-sm font-semibold text-white">
                Suspicious URL, Phone Number, UPI ID, or App Name
              </label>
              <input
                id="report-indicator"
                type="text"
                maxLength={300}
                value={indicator}
                onChange={(e) => {
                  setIndicator(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="e.g., http://fake-kyc.xyz or fraudster@okaxis"
                className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-[#0B1120] px-4 py-3 font-mono text-base text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="report-description" className="block text-sm font-semibold text-white">
                What Happened? (Do not include your own passwords or OTPs)
              </label>
              <textarea
                id="report-description"
                rows={4}
                maxLength={1000}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="Describe the SMS, video call claim, or UPI collect request so others can recognize it..."
                className="w-full rounded-xl border border-slate-700 bg-[#0B1120] px-4 py-3 text-base leading-relaxed text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
              />
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-sm text-red-200"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-base font-bold text-slate-950 transition-colors hover:bg-sky-400 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  <span>Submitting Report...</span>
                </>
              ) : (
                <>
                  <Flag className="h-5 w-5" aria-hidden="true" />
                  <span>Submit Report &amp; Get Tracking ID</span>
                </>
              )}
            </button>
          </form>
        </section>

        {/* Live Community Alert Feed */}
        <section className="space-y-5 lg:col-span-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Live Community Alert Feed</h2>
              <p className="text-sm text-slate-400 tabular-nums">
                Showing {visibleReports.length} of {reports.length} reported threats
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search community threat alerts"
                placeholder="Search ID, URL, UPI..."
                className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-[#131C31] pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Category filter bar */}
          <div
            role="group"
            aria-label="Filter community reports by category"
            className="flex flex-wrap gap-1.5"
          >
            {(['All', ...INCIDENT_CATEGORIES] as const).map((cat) => {
              const active = filterCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCategory(cat)}
                  aria-pressed={active}
                  className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-sky-500 text-slate-950'
                      : 'border border-slate-800 bg-[#131C31] text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Feed list */}
          {visibleReports.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-[#131C31] p-8 text-center space-y-2">
              <p className="text-lg font-semibold text-white">No matching threat alerts found</p>
              <p className="text-sm text-slate-400">
                Try clearing your search filter or submit a new incident using the form.
              </p>
            </div>
          ) : (
            <div className="space-y-3" data-testid="community-alert-feed">
              {visibleReports.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-slate-800 bg-[#131C31] p-5 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-sm text-slate-400">
                      <span className="font-mono font-semibold text-sky-300 tabular-nums">
                        {item.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-slate-200">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatTimestamp(item.reportedAt)}</span>
                    </div>
                    <RiskBadge level={item.severity} size="sm" />
                  </div>

                  <p className="break-all font-mono text-sm font-semibold text-white">
                    {item.indicator}
                  </p>
                  <p className="text-base leading-relaxed text-slate-300">{item.description}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
