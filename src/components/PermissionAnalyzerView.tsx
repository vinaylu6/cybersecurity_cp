import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import {
  analyzeAndroidPermissions,
  ANDROID_PERMISSIONS,
  APP_CATEGORIES,
  type AndroidPermissionId,
  type AppCategoryId,
} from '../utils/permissionAnalyzer';
import { RiskBadge } from './RiskBadge';

export function PermissionAnalyzerView() {
  const [categoryId, setCategoryId] = useState<AppCategoryId>('flashlight_calculator');
  const [selectedPermissions, setSelectedPermissions] = useState<AndroidPermissionId[]>([
    'BIND_ACCESSIBILITY_SERVICE',
    'SYSTEM_ALERT_WINDOW',
    'READ_SMS',
  ]);

  const audit = useMemo(
    () => analyzeAndroidPermissions(categoryId, selectedPermissions),
    [categoryId, selectedPermissions]
  );

  function togglePermission(permId: AndroidPermissionId) {
    setSelectedPermissions((prev) =>
      prev.includes(permId) ? prev.filter((id) => id !== permId) : [...prev, permId]
    );
  }

  function applyPreset(
    presetCategory: AppCategoryId,
    presetPerms: AndroidPermissionId[]
  ) {
    setCategoryId(presetCategory);
    setSelectedPermissions(presetPerms);
  }

  const scoreColorClass =
    audit.verdict === 'High Risk'
      ? 'bg-red-500'
      : audit.verdict === 'Suspicious'
        ? 'bg-amber-500'
        : 'bg-emerald-500';

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Malicious Android App Permission Analyzer
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-300">
          Select an app&apos;s category and check the Android permissions it asks for. Cyber Shield
          detects over-privileged permission mismatches and toxic banking-trojan spyware
          combinations.
        </p>
      </header>

      {/* Preset Test Scenarios */}
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-sm font-semibold text-slate-400">Quick Presets:</span>
        <button
          type="button"
          onClick={() =>
            applyPreset('flashlight_calculator', [
              'BIND_ACCESSIBILITY_SERVICE',
              'SYSTEM_ALERT_WINDOW',
              'READ_SMS',
            ])
          }
          className="min-h-[44px] rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2 text-sm font-semibold text-red-200 hover:bg-red-500/20 whitespace-nowrap"
        >
          Spyware Flashlight (High Risk)
        </button>
        <button
          type="button"
          onClick={() => applyPreset('loan_app', ['READ_CONTACTS', 'READ_SMS', 'CAMERA'])}
          className="min-h-[44px] rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-sm font-semibold text-amber-200 hover:bg-amber-500/20 whitespace-nowrap"
        >
          Predatory Loan App
        </button>
        <button
          type="button"
          onClick={() => applyPreset('photo_editor', ['CAMERA'])}
          className="min-h-[44px] rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-sm font-semibold text-emerald-200 hover:bg-emerald-500/20 whitespace-nowrap"
        >
          Safe Photo Editor
        </button>
        <button
          type="button"
          onClick={() => setSelectedPermissions([])}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-700 bg-[#131C31] px-3.5 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800 whitespace-nowrap"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Clear Selection</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left column: Category + Permission Checkboxes */}
        <section className="space-y-6 rounded-2xl border border-slate-800 bg-[#131C31] p-6 lg:col-span-7">
          <div className="space-y-2">
            <label
              htmlFor="app-category-select"
              className="block text-base font-bold text-white"
            >
              1. Select App Category
            </label>
            <select
              id="app-category-select"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value as AppCategoryId)}
              className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-[#0B1120] px-4 py-3 text-base font-medium text-white focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
            >
              {APP_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
            <p className="text-sm leading-relaxed text-slate-400">{audit.category.description}</p>
            {audit.category.cautionNote && (
              <p className="text-sm font-medium text-amber-300">{audit.category.cautionNote}</p>
            )}
          </div>

          <fieldset className="space-y-3 border-t border-slate-800 pt-5">
            <legend className="text-base font-bold text-white">
              2. Check Permissions Requested by the App ({selectedPermissions.length} selected)
            </legend>

            <div className="space-y-2.5">
              {ANDROID_PERMISSIONS.map((perm) => {
                const checked = selectedPermissions.includes(perm.id);
                const isExpected = audit.category.expectedPermissions.includes(perm.id);
                return (
                  <label
                    key={perm.id}
                    className={`flex min-h-[64px] cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-colors ${
                      checked
                        ? isExpected
                          ? 'border-sky-500/60 bg-sky-500/10'
                          : 'border-red-500/50 bg-red-500/10'
                        : 'border-slate-800 bg-[#0B1120] hover:border-slate-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePermission(perm.id)}
                      className="mt-1 h-5 w-5 shrink-0 rounded border-slate-600 bg-slate-900 accent-sky-500"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-base font-semibold text-white">{perm.title}</span>
                        <span className="font-mono text-xs text-slate-400">{perm.id}</span>
                      </div>
                      <p className="text-sm leading-relaxed text-slate-300">{perm.plainEnglish}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </section>

        {/* Right column: Live Audit Assessment */}
        <section
          aria-live="polite"
          aria-labelledby="permission-verdict-heading"
          className="space-y-6 rounded-2xl border border-slate-800 bg-[#131C31] p-6 lg:col-span-5"
        >
          <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <Smartphone className="h-4 w-4 text-sky-400" aria-hidden="true" />
                <span>{audit.category.label}</span>
              </div>
              <h2 id="permission-verdict-heading" className="text-xl font-bold text-white">
                Permission Risk Verdict
              </h2>
            </div>
            <RiskBadge level={audit.verdict} />
          </div>

          {/* Numeric Risk Score */}
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-slate-300">Audit Risk Score</span>
              <span className="font-mono text-3xl font-extrabold text-white tabular-nums">
                {audit.riskScore}
                <span className="text-base font-medium text-slate-400">/100</span>
              </span>
            </div>
            <div
              className="h-3 w-full overflow-hidden rounded-full bg-slate-800"
              role="progressbar"
              aria-valuenow={audit.riskScore}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Android app permission risk score"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${scoreColorClass}`}
                style={{ width: `${Math.max(4, audit.riskScore)}%` }}
              />
            </div>
          </div>

          {/* Plain-Language Warning */}
          <div
            className={`rounded-xl border p-4 text-base leading-relaxed ${
              audit.verdict === 'High Risk'
                ? 'border-red-500/40 bg-red-500/10 text-red-100'
                : audit.verdict === 'Suspicious'
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-100'
                  : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-100'
            }`}
          >
            {audit.summaryWarning}
          </div>

          {/* Toxic Spyware Combinations */}
          {audit.toxicCombos.length > 0 && (
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-base font-bold text-red-300">
                <AlertOctagon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Toxic Spyware Combination Detected</span>
              </h3>
              {audit.toxicCombos.map((combo) => (
                <div
                  key={combo.id}
                  className="rounded-xl border border-red-500/40 bg-[#0B1120] p-4 space-y-1.5"
                >
                  <p className="text-base font-bold text-white">{combo.title}</p>
                  <p className="font-mono text-xs text-red-300">
                    {combo.permissions.join(' + ')}
                  </p>
                  <p className="text-sm leading-relaxed text-slate-300">{combo.detail}</p>
                </div>
              ))}
            </div>
          )}

          {/* Over-Privileged Mismatches */}
          <div className="space-y-2.5">
            <h3 className="text-base font-bold text-white">
              Over-Privilege Mismatches ({audit.overPrivileged.length})
            </h3>
            {audit.overPrivileged.length === 0 ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-[#0B1120] p-4 text-sm text-slate-300">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                <span>No unnecessary or mismatched permissions selected for this category.</span>
              </div>
            ) : (
              <ul className="space-y-2">
                {audit.overPrivileged.map((perm) => (
                  <li
                    key={perm.id}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-[#0B1120] p-3.5 text-sm"
                  >
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                      aria-hidden="true"
                    />
                    <div>
                      <span className="font-semibold text-white">{perm.title}: </span>
                      <span className="text-slate-300">{perm.abuseScenario}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Recommendations */}
          <div className="space-y-2.5 border-t border-slate-800 pt-4">
            <h3 className="text-base font-bold text-white">What You Should Do</h3>
            <ul className="space-y-2">
              {audit.recommendations.map((rec) => (
                <li key={rec} className="flex items-start gap-2 text-sm leading-relaxed text-slate-300">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-sky-400"
                    aria-hidden="true"
                  />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
