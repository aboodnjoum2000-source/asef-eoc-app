import { useMemo, useState } from 'react';
import {
  X,
  MapPin,
  Users,
  Siren,
  FileBarChart,
  ChevronLeft,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Radio,
} from 'lucide-react';
import {
  INITIAL_INCIDENTS,
  INITIAL_TEAMS,
  SEVERITY_META,
  STATUS_META,
  TEAM_KIND_META,
  type Incident,
  type IncidentStatus,
  type Team,
} from '@/data/incidents';

interface Props {
  open: boolean;
  onClose: () => void;
}

function MapMarker({
  x,
  y,
  color,
  active,
  onClick,
  icon,
}: {
  x: number;
  y: number;
  color: string;
  active: boolean;
  onClick: () => void;
  icon: 'incident' | 'team';
}) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      style={{ right: `${x}%`, top: `${y}%` }}
      className="absolute -translate-y-1/2 translate-x-1/2 transition-transform duration-200 hover:scale-125"
      aria-label="موقع على الخارطة"
    >
      <span className="relative flex items-center justify-center">
        {active && (
          <span
            className="absolute h-5 w-5 animate-marker-ping rounded-full"
            style={{ backgroundColor: color }}
          />
        )}
        <span
          className={`relative flex h-7 w-7 items-center justify-center rounded-full shadow-lg ring-2 ring-white/70 ${
            active ? 'scale-125' : ''
          }`}
          style={{ backgroundColor: color }}
        >
          {icon === 'incident' ? (
            <Siren className="h-3.5 w-3.5 text-white" />
          ) : (
            <Users className="h-3.5 w-3.5 text-white" />
          )}
        </span>
      </span>
    </button>
  );
}

function DemoMap({
  incidents,
  teams,
  selected,
  onSelect,
}: {
  incidents: Incident[];
  teams: Team[];
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  const selectedIncident = incidents.find((i) => i.id === selected);
  const assignedTeam = teams.find((t) => t.id === selectedIncident?.teamId);

  return (
    <div className="relative h-[460px] w-full overflow-hidden rounded-2xl border border-brand-400/20 bg-brand-950 sm:h-[560px]">
      {/* stylized map terrain */}
      <div className="grid-bg absolute inset-0 opacity-70" />
      <div className="absolute right-[10%] top-[8%] h-40 w-52 rounded-2xl bg-brand-900/60 ring-1 ring-brand-400/15" />
      <div className="absolute right-[62%] top-[20%] h-36 w-64 rounded-2xl bg-brand-900/50 ring-1 ring-brand-400/10" />
      <div className="absolute bottom-[10%] right-[30%] h-32 w-80 rounded-2xl bg-brand-900/40 ring-1 ring-brand-400/10" />
      {/* river */}
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
        <path
          d="M0,72 C20,66 30,80 48,74 C66,68 78,82 100,76 L100,100 L0,100 Z"
          fill="rgba(56,189,248,0.12)"
        />
        <path
          d="M0,72 C20,66 30,80 48,74 C66,68 78,82 100,76"
          fill="none"
          stroke="rgba(56,189,248,0.5)"
          strokeWidth="1.2"
        />
        {/* main roads */}
        <path d="M0,40 L100,34" stroke="rgba(255,255,255,0.18)" strokeWidth="1.6" />
        <path d="M40,0 L46,100" stroke="rgba(255,255,255,0.14)" strokeWidth="1.4" />
        <path d="M78,0 L70,100" stroke="rgba(255,255,255,0.1)" strokeWidth="1.2" />
      </svg>

      {/* dispatch line */}
      {selectedIncident?.teamId && assignedTeam && selectedIncident.status !== 'resolved' && (
        <svg className="pointer-events-none absolute inset-0 h-full w-full">
          <line
            x1={`${100 - selectedIncident.x}%`}
            y1={`${selectedIncident.y}%`}
            x2={`${100 - assignedTeam.x}%`}
            y2={`${assignedTeam.y}%`}
            stroke="rgba(79,159,165,0.9)"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
        </svg>
      )}

      {incidents.map((inc) => (
        <MapMarker
          key={inc.id}
          x={inc.x}
          y={inc.y}
          color={SEVERITY_META[inc.severity].color}
          active={selected === inc.id}
          onClick={() => onSelect(inc.id)}
          icon="incident"
        />
      ))}
      {teams.map((t) => (
        <MapMarker
          key={t.id}
          x={t.x}
          y={t.y}
          color={TEAM_KIND_META[t.kind].color}
          active={selected === t.id}
          onClick={() => onSelect(t.id)}
          icon="team"
        />
      ))}

      <div className="absolute bottom-3 right-3 flex items-center gap-2 rounded-xl bg-neutral-950/80 px-3 py-2 text-[11px] text-brand-200 ring-1 ring-brand-400/25">
        <Radio className="h-3.5 w-3.5 animate-pulse text-brand-300" />
        بث حي — وضع العرض التفاعلي
      </div>
    </div>
  );
}

export default function OpsConsole({ open, onClose }: Props) {
  const [incidents, setIncidents] = useState<Incident[]>(INITIAL_INCIDENTS);
  const [teams] = useState<Team[]>(INITIAL_TEAMS);
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | IncidentStatus>('all');

  const stats = useMemo(
    () => ({
      total: incidents.length,
      new: incidents.filter((i) => i.status === 'new').length,
      dispatched: incidents.filter((i) => i.status === 'dispatched').length,
      resolved: incidents.filter((i) => i.status === 'resolved').length,
    }),
    [incidents],
  );

  const filtered = useMemo(
    () => (filter === 'all' ? incidents : incidents.filter((i) => i.status === filter)),
    [incidents, filter],
  );

  const selectedIncident = incidents.find((i) => i.id === selected);
  const selectedTeam = teams.find((t) => t.id === selected);

  const assignTeam = (incidentId: string, teamId: string) => {
    setIncidents((prev) =>
      prev.map((i) =>
        i.id === incidentId ? { ...i, teamId, status: i.status === 'resolved' ? i.status : 'dispatched' } : i,
      ),
    );
  };

  const resolveIncident = (incidentId: string) => {
    setIncidents((prev) =>
      prev.map((i) => (i.id === incidentId ? { ...i, status: 'resolved' } : i)),
    );
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-neutral-950/95 backdrop-blur-sm">
      <div className="mx-auto min-h-full max-w-7xl px-4 py-6 sm:px-6">
        {/* top bar */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/15 ring-1 ring-brand-400/40">
              <Siren className="h-5 w-5 text-brand-300" />
            </span>
            <div>
              <p className="font-heading font-black text-white">غرفة العمليات — نسخة عرض</p>
              <p className="text-xs text-neutral-400">بيانات تجريبية لعربة توضيحية فقط</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm text-neutral-200 transition hover:border-brand-400/50 hover:text-brand-200"
          >
            <ChevronLeft className="h-4 w-4" />
            رجوع للموقع
          </button>
        </div>

        {/* stat cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'إجمالي البلاغات اليوم', value: stats.total, icon: FileBarChart, color: 'text-neutral-100' },
            { label: 'بلاغات جديدة', value: stats.new, icon: AlertTriangle, color: 'text-red-400' },
            { label: 'فرق في الميدان', value: stats.dispatched, icon: Radio, color: 'text-amber-400' },
            { label: 'بلاغات منتهية', value: stats.resolved, icon: CheckCircle2, color: 'text-emerald-400' },
          ].map((s) => (
            <div key={s.label} className="card-glow rounded-2xl bg-neutral-900/70 p-5">
              <s.icon className={`h-5 w-5 ${s.color}`} />
              <p className="mt-3 font-heading text-3xl font-black text-white">{s.value}</p>
              <p className="mt-1 text-xs text-neutral-400">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
          {/* map */}
          <div>
            <DemoMap
              incidents={incidents}
              teams={teams}
              selected={selected}
              onSelect={setSelected}
            />
            <div className="mt-3 flex flex-wrap items-center gap-4 rounded-xl bg-neutral-900/60 px-4 py-3 text-xs text-neutral-300">
              <span className="font-bold text-neutral-200">دليل الألوان:</span>
              {Object.entries(SEVERITY_META).map(([k, v]) => (
                <span key={k} className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: v.color }} />
                  {v.label}
                </span>
              ))}
            </div>
          </div>

          {/* incident panel */}
          <div className="card-glow flex max-h-[640px] flex-col rounded-2xl bg-neutral-900/70">
            <div className="border-b border-white/5 p-4">
              <div className="flex gap-2">
                {(
                  [
                    ['all', 'الكل'],
                    ['new', 'جديد'],
                    ['dispatched', 'قيد الاستجابة'],
                    ['resolved', 'منتهي'],
                  ] as const
                ).map(([k, label]) => (
                  <button
                    key={k}
                    onClick={() => setFilter(k)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      filter === k
                        ? 'bg-brand-500 text-white'
                        : 'bg-white/5 text-neutral-300 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {filtered.map((inc) => (
                <button
                  key={inc.id}
                  onClick={() => setSelected(inc.id)}
                  className={`w-full rounded-xl p-4 text-right transition ${
                    selected === inc.id
                      ? 'bg-brand-500/15 ring-1 ring-brand-400/50'
                      : 'bg-neutral-950/60 hover:bg-neutral-950'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: SEVERITY_META[inc.severity].color }}
                      />
                      <span className="font-bold text-white">{inc.title}</span>
                    </span>
                    <span className="text-[11px] text-neutral-500">{inc.id}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="rounded-md bg-white/5 px-2 py-0.5 text-neutral-300">{inc.type}</span>
                    <span className="flex items-center gap-1 text-neutral-400">
                      <MapPin className="h-3 w-3" />
                      {inc.district}
                    </span>
                    <span className="flex items-center gap-1 text-neutral-400">
                      <Clock className="h-3 w-3" />
                      {inc.time}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 font-bold ${
                        inc.status === 'new'
                          ? 'bg-red-500/15 text-red-300'
                          : inc.status === 'dispatched'
                            ? 'bg-amber-500/15 text-amber-300'
                            : 'bg-emerald-500/15 text-emerald-300'
                      }`}
                    >
                      {STATUS_META[inc.status].label}
                    </span>
                  </div>
                </button>
              ))}
              {filtered.length === 0 && (
                <p className="py-10 text-center text-sm text-neutral-500">لا توجد بلاغات في هذا التصنيف</p>
              )}
            </div>
          </div>
        </div>

        {/* detail drawer */}
        {selectedIncident && (
          <div className="card-glow mt-6 animate-fade-up rounded-2xl bg-neutral-900/80 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <span
                    className="rounded-lg px-2.5 py-1 text-xs font-black"
                    style={{
                      backgroundColor: `${SEVERITY_META[selectedIncident.severity].color}22`,
                      color: SEVERITY_META[selectedIncident.severity].color,
                    }}
                  >
                    خطورة {SEVERITY_META[selectedIncident.severity].label}
                  </span>
                  <span className="text-xs text-neutral-500">{selectedIncident.id}</span>
                </div>
                <h3 className="mt-3 font-heading text-xl font-black text-white">
                  {selectedIncident.title}
                </h3>
                <p className="mt-2 max-w-2xl text-sm leading-[150%] text-neutral-300">
                  {selectedIncident.details}
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <select
                  value={selectedIncident.teamId ?? ''}
                  onChange={(e) => e.target.value && assignTeam(selectedIncident.id, e.target.value)}
                  className="rounded-xl border border-white/10 bg-neutral-950 px-4 py-2.5 text-sm text-white outline-none focus:border-brand-400/60"
                >
                  <option value="">— إسناد فريق —</option>
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({TEAM_KIND_META[t.kind].label} — {t.members} أفراد)
                    </option>
                  ))}
                </select>
                {selectedIncident.status !== 'resolved' && (
                  <button
                    onClick={() => resolveIncident(selectedIncident.id)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-500"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    إغلاق البلاغ
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {selectedTeam && (
          <div className="card-glow mt-6 animate-fade-up rounded-2xl bg-neutral-900/80 p-6">
            <h3 className="font-heading text-lg font-black text-white">{selectedTeam.name}</h3>
            <p className="mt-1 text-sm text-neutral-300">
              فريق {TEAM_KIND_META[selectedTeam.kind].label} — {selectedTeam.members} أفراد — جاهزية
              كاملة. اضغط على أي بلاغ لإسناده لهذا الفريق.
            </p>
          </div>
        )}

        <div className="mt-8 rounded-2xl border border-brand-400/25 bg-brand-500/10 p-6 text-center">
          <p className="font-heading text-lg font-bold text-white">
            هذه نسخة عرض ببيانات تجريبية — النسخة الحقيقية تعمل ببيانات مؤسستكم ومعزولة تماماً.
          </p>
          <a
            href="#plans"
            onClick={onClose}
            className="mt-4 inline-block rounded-xl bg-brand-500 px-8 py-3 font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-400"
          >
            اطلب تجربة لمؤسستكم
          </a>
        </div>
      </div>
    </div>
  );
}
