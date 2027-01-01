import { useEffect, useRef, useState } from 'react';
import { Activity, MapPin, X } from 'lucide-react';
import L, { type LatLngTuple } from 'leaflet';
import 'leaflet/dist/leaflet.css';

type Report = {
  id: string;
  title: string;
  position: LatLngTuple;
  color: string;
  symbol: string;
  team: string;
  closed: boolean;
};

// The original map centre. The pins below are fictional and carry no source records.
const centre: LatLngTuple = [31.95014, 35.46357];
const reports: Report[] = [
  { id: 'ASEF-01', title: 'حادث سير', position: [31.9508, 35.4619], color: '#a75705', symbol: '<path d="M4 11 6 5h12l2 6M3 11h18v7H3zM6 14h2m8 0h2M5 18v2m14-2v2"/>', team: '', closed: false },
  { id: 'ASEF-02', title: 'حريق', position: [31.9492, 35.4639], color: '#c33517', symbol: '<path d="M12 2c1 6 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 4-7 0 4 2 5 2 5s3-3 0-9Z"/>', team: '', closed: false },
  { id: 'ASEF-03', title: 'إصابة', position: [31.9505, 35.4653], color: '#ae2040', symbol: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V3h8v4M12 7v10m-5-5h10"/>', team: '', closed: false },
];
const teams = ['فريق الإسعاف', 'فريق الإطفاء', 'فريق الإنقاذ'];

export default function OpsConsole({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [incidents, setIncidents] = useState(reports);
  const [selectedId, select] = useState('');
  const [street, setStreet] = useState(false);
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const selected = incidents.find(incident => incident.id === selectedId);
  const status = (report: Report) => report.closed ? 'مغلق' : report.team ? 'قيد الاستجابة' : 'جديد';

  useEffect(() => {
    if (!open || !mapContainer.current) return;
    const instance = L.map(mapContainer.current, { zoomControl: false, maxZoom: 19 }).setView(centre, 16);
    L.control.zoom({ position: 'bottomright' }).addTo(instance);
    L.control.scale({ position: 'bottomleft', imperial: false }).addTo(instance);
    map.current = instance;
    const observer = new ResizeObserver(() => instance.invalidateSize({ pan: false }));
    observer.observe(mapContainer.current);
    return () => { observer.disconnect(); instance.remove(); map.current = null; };
  }, [open]);

  useEffect(() => {
    const instance = map.current;
    if (!open || !instance) return;
    const layer = street
      ? L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap contributors', maxNativeZoom: 19 })
      : L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { attribution: 'Tiles © Esri', maxNativeZoom: 18 });
    layer.addTo(instance);
    return () => { layer.remove(); };
  }, [open, street]);

  useEffect(() => {
    const instance = map.current;
    if (!open || !instance) return;
    const layer = L.layerGroup().addTo(instance);
    for (const report of incidents) {
      const content = document.createElement('div');
      content.className = 'asef-report-symbol';
      content.style.color = report.closed ? '#506674' : report.color;
      content.classList.toggle('selected', report.id === selectedId);
      content.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${report.symbol}</svg>`;
      const icon = L.divIcon({ className: '', html: content, iconSize: [34, 34], iconAnchor: [17, 17] });
      L.marker(report.position, { icon, title: report.title, alt: report.title })
        .on('click', () => select(report.id)).addTo(layer);
    }
    if (selected) instance.panTo(selected.position, { animate: false });
    return () => { layer.remove(); };
  }, [open, incidents, selectedId, selected]);

  useEffect(() => {
    if (!open) return;
    const before = document.body.style.overflow;
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', escape);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', escape); document.body.style.overflow = before; };
  }, [open, onClose]);

  if (!open) return null;

  const assign = (id: string, team: string) => {
    setIncidents(current => {
      if (current.some(item => item.id !== id && !item.closed && item.team === team)) return current;
      return current.map(item => item.id === id && !item.closed ? { ...item, team } : item);
    });
  };

  return (
    <section className="asef-workspace" dir="rtl" aria-label="خارطة ASEF EOC">
      <header className="asef-map-header">
        <div><MapPin size={20} /><strong>ASEF EOC</strong><span>خارطة الطوارئ</span></div>
        <button autoFocus type="button" onClick={onClose}><X size={17} /> العودة للموقع</button>
      </header>
      <main className="asef-map-main">
        <section className="asef-map-card" aria-label="الخارطة">
          <div className="asef-map-toolbar">
            <strong><MapPin size={16} /> الخريطة</strong>
            <button type="button" onClick={() => setStreet(value => !value)}>{street ? 'صور الأقمار الصناعية' : 'خريطة الشوارع'}</button>
          </div>
          <div className="asef-map-ground" ref={mapContainer} dir="ltr" />
        </section>
        <aside className="asef-map-card asef-report-panel" aria-label="البلاغات">
          <header><Activity size={17} /><strong>البلاغات</strong></header>
          <ul>
            {incidents.map(report => (
              <li key={report.id}><button type="button" aria-pressed={report.id === selectedId} onClick={() => select(report.id)}>
                <span>{report.title}</span><small>{status(report)}</small>
              </button></li>
            ))}
          </ul>
          {selected && <section className="asef-report-detail" aria-labelledby="asef-report-heading">
            <h2 id="asef-report-heading">{selected.title}</h2>
            <p>{selected.id} · {status(selected)}</p>
            {!selected.closed && <>
              <label>إسناد فريق
                <select value={selected.team} onChange={event => assign(selected.id, event.target.value)}>
                  <option value="" disabled>اختر فريقاً</option>
                  {teams.map(team => <option key={team} disabled={incidents.some(item => item.id !== selected.id && item.team === team && !item.closed)}>{team}</option>)}
                </select>
              </label>
              <button className="asef-close-report" type="button" onClick={() => setIncidents(current => current.map(item => item.id === selected.id ? { ...item, closed: true } : item))}>إغلاق البلاغ</button>
            </>}
            {selected.team && <small>الفريق المسند: {selected.team}</small>}
          </section>}
          <footer>بيانات العرض وهمية.</footer>
        </aside>
      </main>
    </section>
  );
}
