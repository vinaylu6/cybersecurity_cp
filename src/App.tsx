import { useEffect, useState } from 'react';
import {
  Award,
  Flag,
  LayoutDashboard,
  Link2,
  Menu,
  PhoneCall,
  Shield,
  ShieldAlert,
  Smartphone,
  X,
} from 'lucide-react';
import { DashboardView, type ModuleId } from './components/DashboardView';
import { UrlAnalyzerView } from './components/UrlAnalyzerView';
import { DigitalArrestView } from './components/DigitalArrestView';
import { PermissionAnalyzerView } from './components/PermissionAnalyzerView';
import { QuizCertificateView } from './components/QuizCertificateView';
import { ReportPortalView } from './components/ReportPortalView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import {
  loadLocalReports,
  saveLocalReports,
  type ThreatReport,
} from './utils/reportHelpers';

interface NavModuleItem {
  id: ModuleId;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
}

const NAV_MODULES: NavModuleItem[] = [
  {
    id: 'dashboard',
    label: 'Daily Tips & Hygiene',
    shortLabel: 'Home',
    icon: LayoutDashboard,
  },
  {
    id: 'phishing',
    label: 'Phishing & URL Analyzer',
    shortLabel: 'URL Scan',
    icon: Link2,
  },
  {
    id: 'digital-arrest',
    label: 'Digital Arrest Center',
    shortLabel: 'Arrest',
    icon: ShieldAlert,
  },
  {
    id: 'permissions',
    label: 'Android Permissions',
    shortLabel: 'Apps',
    icon: Smartphone,
  },
  {
    id: 'quiz',
    label: '6-Domain Quiz & Cert',
    shortLabel: 'Quiz',
    icon: Award,
  },
  {
    id: 'report',
    label: 'Threat & Incident Portal',
    shortLabel: 'Report',
    icon: Flag,
  },
];

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [reports, setReports] = useState<ThreatReport[]>(() => loadLocalReports());
  const [prefilledReportUrl, setPrefilledReportUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    async function syncReports() {
      try {
        const res = await fetch('/api/reports');
        if (!res.ok) return;
        const data = (await res.json()) as { reports?: ThreatReport[] };
        if (!cancelled && Array.isArray(data.reports) && data.reports.length > 0) {
          setReports(data.reports);
          saveLocalReports(data.reports);
        }
      } catch {
        // Standalone / offline mode uses localStorage reports automatically
      }
    }
    void syncReports();
    return () => {
      cancelled = true;
    };
  }, []);

  function navigateTo(moduleId: ModuleId) {
    setActiveModule(moduleId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleReportSuspiciousUrl(url: string) {
    setPrefilledReportUrl(url);
    navigateTo('report');
  }

  const currentModuleMeta =
    NAV_MODULES.find((m) => m.id === activeModule) ?? NAV_MODULES[0];

  const primaryBottomTabs = NAV_MODULES.slice(0, 4);
  const moreIsActive = activeModule === 'quiz' || activeModule === 'report';

  return (
    <div className="min-h-dvh bg-[#0B1120] text-slate-100">
      {/* Desktop Left Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col justify-between border-r border-slate-800/90 bg-[#0E1629] lg:flex"
      >
        <div className="flex flex-col gap-6 p-5">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('dashboard')}
            className="flex items-center gap-3 rounded-xl p-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-500/15 text-sky-400">
              <Shield className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap">
                Cyber Shield
              </span>
              <span className="block text-xs text-slate-400 whitespace-nowrap">
                Detect. Educate. Protect.
              </span>
            </span>
          </button>

          {/* 6 Modules Navigation */}
          <nav className="space-y-1.5" aria-label="Security modules">
            {NAV_MODULES.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[46px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                    isActive
                      ? 'bg-sky-500 text-slate-950'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Emergency Helpline Sidebar Anchor */}
        <div className="border-t border-slate-800 p-5">
          <div className="rounded-xl border border-slate-800 bg-[#131C31] p-4 space-y-2.5">
            <p className="text-xs font-semibold text-sky-400">National Cyber Helpline</p>
            <p className="font-mono text-2xl font-extrabold text-white tabular-nums">1930</p>
            <p className="text-xs leading-relaxed text-slate-400">
              Report financial cyber fraud immediately at{' '}
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-300 underline hover:text-sky-200"
              >
                cybercrime.gov.in
              </a>
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex min-h-dvh flex-col lg:pl-72">
        {/* Top Bar (Compact 52px on mobile for <=15% sticky budget, clean 3-zone on desktop) */}
        <header className="sticky top-0 z-20 flex h-[54px] items-center justify-between gap-4 border-b border-slate-800/90 bg-[#0B1120]/95 px-4 backdrop-blur-md pt-safe sm:px-6 lg:h-16 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            {/* Mobile brand trigger */}
            <button
              type="button"
              onClick={() => navigateTo('dashboard')}
              className="flex items-center gap-2 text-left lg:hidden whitespace-nowrap shrink-0"
            >
              <Shield className="h-5 w-5 text-sky-400 shrink-0" aria-hidden="true" />
              <span className="font-display text-base font-extrabold tracking-tight text-white">
                Cyber Shield
              </span>
            </button>

            {/* Desktop active section breadcrumb */}
            <div className="hidden items-center gap-2 text-sm lg:flex whitespace-nowrap">
              <span className="text-slate-400">Cyber Shield</span>
              <span className="text-slate-600" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-white">{currentModuleMeta.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <PWAInstallButton />
            <a
              href="tel:1930"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 font-mono text-sm font-bold text-sky-300 transition-colors hover:bg-sky-500/25 whitespace-nowrap shrink-0 lg:hidden"
            >
              <PhoneCall className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>1930</span>
            </a>
            <button
              type="button"
              onClick={() => navigateTo('report')}
              className="hidden min-h-[42px] items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-bold text-slate-950 transition-colors hover:bg-sky-400 whitespace-nowrap shrink-0 lg:inline-flex"
            >
              <Flag className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Report Threat</span>
            </button>
          </div>
        </header>

        {/* Active Module Viewport */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activeModule === 'dashboard' && (
            <DashboardView
              onNavigate={navigateTo}
              recentReportCount={reports.length}
            />
          )}
          {activeModule === 'phishing' && (
            <UrlAnalyzerView onReportSuspiciousUrl={handleReportSuspiciousUrl} />
          )}
          {activeModule === 'digital-arrest' && <DigitalArrestView />}
          {activeModule === 'permissions' && <PermissionAnalyzerView />}
          {activeModule === 'quiz' && <QuizCertificateView />}
          {activeModule === 'report' && (
            <ReportPortalView
              reports={reports}
              onReportsUpdated={setReports}
              prefilledIndicator={prefilledReportUrl}
              onClearPrefill={() => setPrefilledReportUrl(undefined)}
            />
          )}
        </main>

        {/* Footer & Project Credits */}
        <footer className="mt-12 border-t border-slate-800/90 bg-[#0E1629] px-4 py-6 pb-24 text-center sm:px-6 lg:px-8 lg:pb-8">
          <div className="mx-auto max-w-6xl space-y-2">
            <p className="text-sm font-medium leading-relaxed text-slate-200">
              Cyber Shield — Detect. Educate. Protect. | Community Project by Simon Burne, Vinay L U, Rohan R, and Sarvesh Chinchali
            </p>
            <p className="text-xs text-slate-400">
              For emergency cyber financial fraud in India, dial{' '}
              <a href="tel:1930" className="font-mono font-semibold text-sky-300 underline">
                1930
              </a>{' '}
              or visit{' '}
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-300 underline"
              >
                cybercrime.gov.in
              </a>
              .
            </p>
          </div>
        </footer>
      </div>

      {/* Mobile Fixed Bottom Tab Bar (Android & iOS Thumb-Zone Navigation) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-800 bg-[#0E1629]/95 backdrop-blur-md pb-safe lg:hidden"
      >
        <div className="grid h-16 grid-cols-5 items-center">
          {primaryBottomTabs.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 px-1 transition-colors ${
                  isActive ? 'text-sky-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label="Open Quiz, Reporting and All Tools menu"
            className={`flex min-h-[48px] flex-col items-center justify-center gap-1 px-1 transition-colors ${
              moreIsActive || mobileMenuOpen
                ? 'text-sky-400'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5 shrink-0" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5 shrink-0" aria-hidden="true" />
            )}
            <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
              Quiz &amp; More
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile Slide-Up Bottom Sheet for Quiz, Reporting & All Modules */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 flex items-end bg-slate-950/75 backdrop-blur-sm lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="All Cyber Shield modules"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl border-t border-slate-700 bg-[#131C31] p-5 pb-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-slate-700" aria-hidden="true" />
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">All Cyber Shield Tools</h2>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close tools menu"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2">
              {NAV_MODULES.map((item) => {
                const Icon = item.icon;
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className={`flex min-h-[52px] items-center gap-3.5 rounded-xl px-4 py-3 text-left text-base font-semibold transition-colors ${
                      isActive
                        ? 'bg-sky-500 text-slate-950'
                        : 'border border-slate-800 bg-[#0B1120] text-slate-100 hover:border-sky-500/40'
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
