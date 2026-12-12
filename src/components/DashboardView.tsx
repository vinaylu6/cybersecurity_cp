import { useState } from 'react';
import {
  ArrowRight,
  Award,
  ExternalLink,
  Flag,
  Link2,
  PhoneCall,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';
import {
  DAILY_SAFETY_TIPS,
  THREAT_SUMMARY_CARDS,
  type AudienceGroup,
} from '../utils/dailyTipsData';
import { RiskBadge } from './RiskBadge';

export type ModuleId =
  | 'dashboard'
  | 'phishing'
  | 'digital-arrest'
  | 'permissions'
  | 'quiz'
  | 'report';

interface DashboardViewProps {
  onNavigate: (moduleId: ModuleId) => void;
  recentReportCount: number;
}

const AUDIENCE_FILTERS: AudienceGroup[] = [
  'All',
  'Students',
  'Senior Citizens',
  'Banking Customers',
];

const QUICK_LAUNCH_ITEMS: {
  id: Exclude<ModuleId, 'dashboard'>;
  title: string;
  description: string;
  actionLabel: string;
  icon: typeof Link2;
}[] = [
  {
    id: 'phishing',
    title: 'Phishing & URL Analyzer',
    description: 'Scan suspicious KYC, refund, or banking links before clicking.',
    actionLabel: 'Scan a URL',
    icon: Link2,
  },
  {
    id: 'digital-arrest',
    title: 'Digital Arrest Learning Center',
    description: 'Practice spotting fake Police, CBI, and TRAI video-call scams.',
    actionLabel: 'Start Simulator',
    icon: ShieldAlert,
  },
  {
    id: 'permissions',
    title: 'Android Permission Auditor',
    description: 'Detect spyware apps abusing Accessibility, Overlay, and SMS access.',
    actionLabel: 'Audit Permissions',
    icon: Smartphone,
  },
  {
    id: 'quiz',
    title: '6-Domain Quiz & Certificate',
    description: 'Test your safety habits and download a verified PNG certificate.',
    actionLabel: 'Take Quiz',
    icon: Award,
  },
  {
    id: 'report',
    title: 'Threat & Incident Portal',
    description: 'Report scam numbers, fake UPI IDs, or phishing links to warn others.',
    actionLabel: 'Report Threat',
    icon: Flag,
  },
];

export function DashboardView({ onNavigate, recentReportCount }: DashboardViewProps) {
  const [selectedAudience, setSelectedAudience] = useState<AudienceGroup>('All');

  const filteredTips =
    selectedAudience === 'All'
      ? DAILY_SAFETY_TIPS
      : DAILY_SAFETY_TIPS.filter((tip) => tip.audience === selectedAudience);

  return (
    <div className="space-y-10">
      {/* Hero & Emergency Indian Cyber Crime Helpline Banner (Primary Focal Anchor) */}
      <section
        aria-labelledby="helpline-heading"
        className="rounded-2xl border border-sky-500/30 bg-[#131C31] p-6 sm:p-8"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-semibold text-sky-400">
              Emergency Indian Cyber Crime Helpline · 24×7 Rapid Response
            </p>
            <h1
              id="helpline-heading"
              className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl"
            >
              Suspect Financial Fraud or a Scam Call? Act in the Golden Hour.
            </h1>
            <p className="text-base leading-relaxed text-slate-300">
              If you shared an OTP, transferred money under pressure, or clicked a fake KYC link,
              call <span className="font-mono font-semibold text-white">1930</span> immediately so
              authorities can place a freeze on fraudulent transactions, and file an official
              complaint on <span className="font-semibold text-sky-300">cybercrime.gov.in</span>.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch lg:min-w-[240px]">
            <a
              href="tel:1930"
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-sky-500 px-5 py-3 text-base font-bold text-slate-950 transition-colors hover:bg-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 whitespace-nowrap"
            >
              <PhoneCall className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>
                Dial <span className="font-mono tabular-nums">1930</span> Now
              </span>
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-5 py-3 text-base font-semibold text-slate-100 transition-colors hover:border-sky-500/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 whitespace-nowrap"
            >
              <span>cybercrime.gov.in</span>
              <ExternalLink className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Live Threat Summary Strip */}
      <section aria-labelledby="threat-summary-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="threat-summary-heading" className="text-xl font-bold text-white sm:text-2xl">
            Live Threat Summary
          </h2>
          <p className="text-sm text-slate-400 tabular-nums">
            {recentReportCount} active community alert{recentReportCount === 1 ? '' : 's'} tracked
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {THREAT_SUMMARY_CARDS.map((card) => (
            <div
              key={card.label}
              className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-[#131C31] p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-medium text-slate-400">{card.label}</span>
                <RiskBadge level={card.risk} size="sm" />
              </div>
              <div>
                <p className="font-mono text-2xl font-bold tracking-tight text-white tabular-nums">
                  {card.value}
                </p>
                <p className="mt-1 text-sm leading-snug text-slate-300">{card.context}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quick-Launch Shortcuts to All Modules */}
      <section aria-labelledby="quick-launch-heading" className="space-y-4">
        <h2 id="quick-launch-heading" className="text-xl font-bold text-white sm:text-2xl">
          Interactive Protection Tools
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {QUICK_LAUNCH_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="group flex min-h-[140px] flex-col justify-between rounded-xl border border-slate-800 bg-[#131C31] p-5 text-left transition-colors hover:border-sky-500/60 hover:bg-[#16223A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="text-lg font-bold text-white group-hover:text-sky-300">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-base leading-relaxed text-slate-300">{item.description}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-400 group-hover:text-sky-300">
                  <span>{item.actionLabel}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </button>
            );
          })}

          <a
            href="#daily-tips-section"
            className="group flex min-h-[140px] flex-col justify-between rounded-xl border border-slate-800 bg-[#131C31] p-5 text-left transition-colors hover:border-sky-500/60 hover:bg-[#16223A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            <div className="space-y-2.5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400">
                  <PhoneCall className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-bold text-white group-hover:text-sky-300">
                  Daily Cyber Hygiene
                </h3>
              </div>
              <p className="text-base leading-relaxed text-slate-300">
                Browse tailored safety habits for Students, Senior Citizens, and Banking Customers.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-400 group-hover:text-sky-300">
              <span>Browse Daily Tips</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </a>
        </div>
      </section>

      {/* Filterable Daily Safety Tips */}
      <section id="daily-tips-section" aria-labelledby="daily-tips-heading" className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="daily-tips-heading" className="text-xl font-bold text-white sm:text-2xl">
              Daily Cyber Hygiene Tips
            </h2>
            <p className="mt-1 text-base text-slate-400">
              Practical everyday habits tailored for students, senior citizens, and banking customers.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter daily safety tips by audience"
            className="flex flex-wrap gap-1.5 rounded-xl border border-slate-800 bg-[#131C31] p-1.5"
          >
            {AUDIENCE_FILTERS.map((group) => {
              const isActive = selectedAudience === group;
              return (
                <button
                  key={group}
                  type="button"
                  onClick={() => setSelectedAudience(group)}
                  aria-pressed={isActive}
                  className={`min-h-[44px] rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                    isActive
                      ? 'bg-sky-500 text-slate-950'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {group}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredTips.map((tip) => (
            <article
              key={tip.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-[#131C31] p-6"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <span className="font-medium text-sky-300">{tip.audience}</span>
                    <span aria-hidden="true">·</span>
                    <span>{tip.readTime}</span>
                  </div>
                  <RiskBadge level={tip.riskTag} size="sm" />
                </div>

                <h3 className="text-lg font-bold leading-snug text-white">{tip.title}</h3>
                <p className="text-base leading-relaxed text-slate-300">{tip.summary}</p>
              </div>

              <div className="border-t border-slate-800 pt-3.5 text-sm leading-relaxed text-slate-200">
                <span className="font-semibold text-sky-300">Safe Action: </span>
                {tip.actionStep}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
