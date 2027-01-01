export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type IncidentStatus = 'new' | 'dispatched' | 'resolved';
export type TeamKind = 'ambulance' | 'fire' | 'security' | 'rescue';

export interface Incident {
  id: string;
  title: string;
  type: string;
  severity: Severity;
  status: IncidentStatus;
  x: number;
  y: number;
  time: string;
  district: string;
  details: string;
  teamId: string | null;
}

export interface Team {
  id: string;
  name: string;
  kind: TeamKind;
  members: number;
  x: number;
  y: number;
}

export const SEVERITY_META: Record<Severity, { label: string; color: string }> = {
  critical: { label: 'حرجة', color: '#ef4444' },
  high: { label: 'عالية', color: '#f97316' },
  medium: { label: 'متوسطة', color: '#eab308' },
  low: { label: 'منخفضة', color: '#22c55e' },
};

export const STATUS_META: Record<IncidentStatus, { label: string }> = {
  new: { label: 'بلاغ جديد' },
  dispatched: { label: 'فريق في الطريق' },
  resolved: { label: 'منتهي' },
};

export const TEAM_KIND_META: Record<TeamKind, { label: string; color: string }> = {
  ambulance: { label: 'إسعاف', color: '#38bdf8' },
  fire: { label: 'إطفاء', color: '#fb7185' },
  security: { label: 'أمن', color: '#a78bfa' },
  rescue: { label: 'إنقاذ', color: '#34d399' },
};

export const INITIAL_INCIDENTS: Incident[] = [
  {
    id: 'INC-1042',
    title: 'حادث تصادم مع إصابات',
    type: 'حادث مروري',
    severity: 'critical',
    status: 'new',
    x: 22,
    y: 14,
    time: '08:12',
    district: 'حي السوق',
    details: 'تصادم بين مركبتين على الشارع الرئيسي، تقارير عن إصابين. يلزم إسعاف فوري.',
    teamId: null,
  },
  {
    id: 'INC-1043',
    title: 'دخان كثيف بمبنى تجاري',
    type: 'حريق',
    severity: 'critical',
    status: 'new',
    x: 57,
    y: 11,
    time: '08:20',
    district: 'الحي الشرقي',
    details: 'دخان يتصاعد من الطابق الثاني لمبنى تجاري. إخلاء جارٍ، يلزم فرقة إطفاء.',
    teamId: null,
  },
  {
    id: 'INC-1044',
    title: 'تسرب غاز في ورشة',
    type: 'خطر صناعي',
    severity: 'high',
    status: 'new',
    x: 82,
    y: 13,
    time: '08:25',
    district: 'حي المصانع',
    details: 'تسرب غاز من أسطوانة في ورشة حديد. المنطقة أُخليت مبدئياً.',
    teamId: null,
  },
  {
    id: 'INC-1045',
    title: 'شجرة موجّهة على طريق عام',
    type: 'عوائق طرق',
    severity: 'medium',
    status: 'new',
    x: 27,
    y: 33,
    time: '08:31',
    district: 'المدينة الوسطى',
    details: 'سقوط شجرة جراء الرياح تسد نصف الطريق. حركة مرور بطيئة.',
    teamId: null,
  },
  {
    id: 'INC-1046',
    title: 'بلاغ تسلل مشتبه به',
    type: 'أمني',
    severity: 'high',
    status: 'dispatched',
    x: 63,
    y: 31,
    time: '08:02',
    district: 'الحي الحكومي',
    details: 'أحد السكان يبلّغ عن محاولة دخول لمبنى حكومي خارج أوقات الدوام.',
    teamId: 'T-2',
  },
  {
    id: 'INC-1047',
    title: 'غرق مركبة بمجدى سيول',
    type: 'سيول',
    severity: 'high',
    status: 'new',
    x: 30,
    y: 52,
    time: '08:38',
    district: 'الحي الجنوبي',
    details: 'مركبة عالقة بمنخفض مائي قرب الجسر. يُرجى فريق إنقاذ بمعدات سحب.',
    teamId: null,
  },
  {
    id: 'INC-1048',
    title: 'انقطاع كهرباء عن منطقة سكنية',
    type: 'بنية تحتية',
    severity: 'low',
    status: 'new',
    x: 66,
    y: 51,
    time: '08:40',
    district: 'الجنوب الشرقي',
    details: 'انقطاع تيار عن 12 منزلاً منذ 20 دقيقة. لا إصابات.',
    teamId: null,
  },
  {
    id: 'INC-1041',
    title: 'إخلاء مدرسة تدريبي',
    type: 'مناورة',
    severity: 'low',
    status: 'resolved',
    x: 85,
    y: 33,
    time: '07:15',
    district: 'الحي الصناعي',
    details: 'مناورة إخلاء مجدولة مسبقاً. اكتملت دون ملاحظات.',
    teamId: 'T-4',
  },
];

export const INITIAL_TEAMS: Team[] = [
  { id: 'T-1', name: 'إسعاف 1', kind: 'ambulance', members: 3, x: 15, y: 27 },
  { id: 'T-2', name: 'دورية أمن 2', kind: 'security', members: 2, x: 48, y: 35 },
  { id: 'T-3', name: 'إطفاء 1', kind: 'fire', members: 5, x: 74, y: 30 },
  { id: 'T-4', name: 'إنقاذ 1', kind: 'rescue', members: 4, x: 38, y: 47 },
  { id: 'T-5', name: 'إسعاف 2', kind: 'ambulance', members: 3, x: 60, y: 48 },
];
