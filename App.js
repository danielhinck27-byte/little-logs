import { useState, useEffect, useCallback } from 'react';
import { supabase } from './lib/supabase';

// ── warm motivational messages ─────────────────────────────────────────────
const WARM = [
  { e:'💛', t:'You\'re doing great.', b:'Caring this much already makes you an amazing parent.' },
  { e:'🌿', t:'One step at a time.', b:'You\'re right here, and that\'s everything.' },
  { e:'🤍', t:'They\'re lucky to have you.', b:'Even on the hard days — especially on the hard days.' },
  { e:'☀️', t:'This will pass.', b:'Sick days are temporary. Your love for them isn\'t.' },
  { e:'💪', t:'You\'ve got this.', b:'Tired eyes and all — you show up every single time.' },
  { e:'🫶', t:'Rest when you can.', b:'Taking care of yourself is taking care of them too.' },
  { e:'🌙', t:'Middle of the night?', b:'The fact that you\'re here, tracking everything — that\'s real love.' },
  { e:'🩹', t:'Healing takes time.', b:'You\'re doing everything right. Be patient with yourself too.' },
];

const MEDICINES = ['Tylenol (Acetaminophen)', 'Motrin (Ibuprofen)', 'Antibiotic', 'Benadryl', 'Other'];
const MED_HOURS = { 'Tylenol (Acetaminophen)': 4, 'Motrin (Ibuprofen)': 6, 'Antibiotic': 8, 'Benadryl': 6, 'Other': 4 };
const SYMPTOMS = ['Fever','Runny Nose','Cough','Vomiting','Sore Throat','Rash','Ear Pain','Fatigue'];
const SYMPTOM_ICONS = { Fever:'🌡️','Runny Nose':'🤧',Cough:'😮‍💨',Vomiting:'🤢','Sore Throat':'😣',Rash:'🔴','Ear Pain':'👂',Fatigue:'😴' };

// ── CSS ────────────────────────────────────────────────────────────────────
const STYLES = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --pink: #FF8FAB; --pink-l: rgba(255,143,171,0.12);
    --blue: #74B9FF; --blue-l: rgba(116,185,255,0.12);
    --purple: #A29BFE; --purple-l: rgba(162,155,254,0.15);
    --amber: #FFA502; --amber-l: rgba(255,165,2,0.12);
    --green: #2ED573; --red: #FF4757;
    --bg: #0D0F18; --card: #161926; --border: #222536;
    --text: #FFFFFF; --sub: #888888; --muted: #444444;
    --font: 'Nunito', sans-serif; --display: 'Sora', sans-serif;
  }
  html, body, #root { height: 100%; background: var(--bg); font-family: var(--font); color: var(--text); }
  body { overflow: hidden; }
  .app { max-width: 430px; height: 100dvh; margin: 0 auto; display: flex; flex-direction: column; background: var(--bg); position: relative; overflow: hidden; }
  input, select, textarea, button { font-family: var(--font); }
  ::-webkit-scrollbar { width: 3px; } ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }

  /* ── header ── */
  .header { padding: 52px 20px 12px; display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
  .header-title { flex: 1; }
  .header-title h1 { font-family: var(--display); font-size: 22px; font-weight: 800; letter-spacing: -0.5px; }
  .header-title p { color: var(--sub); font-size: 11px; font-weight: 600; margin-top: 1px; }
  .icon-btn { width: 38px; height: 38px; border-radius: 50%; background: var(--card); border: 1px solid var(--border); display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 16px; position: relative; flex-shrink: 0; transition: border-color 0.2s; }
  .icon-btn.active { border-color: var(--pink); }
  .badge { position: absolute; top: -2px; right: -2px; background: var(--red); border-radius: 50%; width: 16px; height: 16px; display: flex; align-items: center; justify-content: center; font-size: 9px; font-weight: 900; border: 2px solid var(--bg); }

  /* ── child selector ── */
  .child-row { padding: 0 20px 12px; display: flex; gap: 10px; flex-shrink: 0; }
  .child-card { flex: 1; border-radius: 16px; padding: 11px 14px; border: 2px solid var(--border); display: flex; align-items: center; gap: 9px; cursor: pointer; transition: all 0.2s; background: var(--card); }
  .child-card.active { border-color: var(--c); background: color-mix(in srgb, var(--c) 12%, transparent); }
  .child-card:hover { transform: translateY(-1px); }
  .child-avatar { font-size: 22px; }
  .child-info { flex: 1; }
  .child-info strong { display: block; font-size: 14px; font-weight: 800; }
  .child-info span { font-size: 11px; color: var(--sub); font-weight: 600; }
  .child-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); }

  /* ── stats ── */
  .stats-row { padding: 0 20px 12px; display: flex; gap: 10px; flex-shrink: 0; }
  .stat-card { flex: 1; background: var(--card); border-radius: 14px; padding: 11px 13px; border: 1px solid var(--border); min-height: 90px; }
  .stat-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: var(--sub); }
  .stat-value { font-size: 21px; font-weight: 900; margin-top: 3px; }
  .stat-sub { font-size: 11px; color: var(--sub); margin-top: 1px; }
  .stat-muted { font-size: 10px; color: var(--muted); margin-top: 1px; }
  .countdown { background: rgba(255,165,2,0.1); border: 1px solid rgba(255,165,2,0.25); border-radius: 8px; padding: 6px 10px; display: flex; align-items: center; gap: 6px; margin-top: 7px; }
  .countdown.ready { background: rgba(46,213,115,0.1); border-color: rgba(46,213,115,0.3); }
  .countdown-label { font-size: 10px; font-weight: 700; }
  .countdown-val { font-size: 12px; font-weight: 800; }
  .temp-chart { margin-top: 7px; }

  /* ── tabs ── */
  .tabs { padding: 0 20px 8px; display: flex; gap: 4px; flex-shrink: 0; }
  .tab { background: none; border: none; padding: 7px 14px; border-radius: 20px; font-size: 13px; font-weight: 700; cursor: pointer; color: var(--muted); transition: all 0.2s; }
  .tab.active { color: var(--c); background: color-mix(in srgb, var(--c) 15%, transparent); }

  /* ── feed ── */
  .feed { flex: 1; overflow-y: auto; padding: 0 20px 100px; }
  .log-entry { background: var(--card); border-radius: 12px; padding: 11px 13px; margin-bottom: 7px; border-left: 3px solid transparent; border: 1px solid var(--border); }
  .log-entry.partner { border-color: color-mix(in srgb, var(--c) 25%, transparent); }
  .log-row { display: flex; justify-content: space-between; align-items: flex-start; }
  .log-left { display: flex; gap: 8px; align-items: flex-start; flex: 1; }
  .log-icon { font-size: 14px; margin-top: 2px; }
  .log-title { font-size: 13px; font-weight: 800; }
  .log-sub { font-size: 11px; color: var(--sub); margin-top: 1px; }
  .log-right { display: flex; flex-direction: column; align-items: flex-end; gap: 3px; margin-left: 6px; }
  .log-time { font-size: 11px; font-weight: 600; color: var(--muted); white-space: nowrap; }
  .log-by { font-size: 11px; font-weight: 700; color: var(--sub); }
  .log-by.partner { color: var(--c); background: color-mix(in srgb, var(--c) 15%, transparent); padding: 1px 6px; border-radius: 8px; }
  .symptom-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 5px; }
  .symptom-tag { background: rgba(162,155,254,0.15); color: var(--purple); font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 10px; }
  .log-notes { font-size: 11px; color: var(--muted); margin-top: 4px; font-style: italic; }
  .empty-feed { text-align: center; padding: 48px 20px; color: var(--muted); font-size: 14px; line-height: 1.6; }

  /* ── temp badge ── */
  .temp-badge { font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 20px; color: white; display: inline-block; }
  .temp-badge.high { background: var(--red); }
  .temp-badge.fever { background: var(--amber); }
  .temp-badge.normal { background: var(--green); }

  /* ── bottom bar ── */
  .bottom-bar { position: sticky; bottom: 0; background: var(--bg); border-top: 1px solid var(--border); padding: 11px 20px 28px; display: flex; gap: 8px; flex-shrink: 0; }
  .action-btn { flex: 1; padding: 10px 4px; border-radius: 14px; border: 1.5px solid; font-size: 12px; font-weight: 800; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 5px; transition: all 0.15s; }
  .action-btn:hover { transform: translateY(-2px); filter: brightness(1.1); }
  .action-btn:active { transform: translateY(0); }

  /* ── modal ── */
  .overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.78); display: flex; align-items: flex-end; justify-content: center; z-index: 100; backdrop-filter: blur(8px); animation: fadeIn 0.2s ease; }
  .modal { background: var(--card); border-radius: 24px 24px 0 0; padding: 24px 24px 40px; width: 100%; max-width: 430px; max-height: 88vh; overflow-y: auto; border: 1px solid var(--border); animation: slideUp 0.3s ease; }
  .modal-title { font-family: var(--display); font-size: 17px; font-weight: 800; margin-bottom: 18px; }
  .modal-actions { display: flex; gap: 10px; margin-top: 20px; }
  .btn-cancel { flex: 1; padding: 12px; border-radius: 12px; border: none; background: rgba(255,255,255,0.06); color: var(--sub); font-size: 14px; font-weight: 800; cursor: pointer; font-family: var(--font); }
  .btn-submit { flex: 2; padding: 12px; border-radius: 12px; border: none; font-size: 14px; font-weight: 800; cursor: pointer; color: white; font-family: var(--font); transition: all 0.15s; }
  .btn-submit:hover { filter: brightness(1.1); }

  /* ── form fields ── */
  .field { margin-bottom: 13px; }
  .field label { display: block; font-size: 11px; font-weight: 700; color: var(--sub); margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.6px; }
  .field input, .field select, .field textarea { width: 100%; background: var(--bg); border: 1.5px solid var(--border); border-radius: 10px; padding: 10px 12px; color: var(--text); font-family: var(--font); font-size: 14px; outline: none; transition: border-color 0.2s; }
  .field input:focus, .field select:focus, .field textarea:focus { border-color: #555; }
  .field select option { background: var(--card); }
  .field textarea { resize: none; }
  .field .hint { font-size: 11px; color: var(--sub); margin-top: 4px; }
  .dosage-info { background: rgba(255,165,2,0.1); border: 1px solid rgba(255,165,2,0.25); border-radius: 10px; padding: 10px 12px; margin-bottom: 10px; }
  .dosage-info .di-title { color: var(--amber); font-size: 12px; font-weight: 700; }
  .dosage-info .di-sub { color: var(--sub); font-size: 11px; margin-top: 2px; }
  .toggle-row { display: flex; align-items: center; justify-content: space-between; background: var(--bg); border: 1.5px solid var(--border); border-radius: 10px; padding: 10px 12px; cursor: pointer; margin-bottom: 10px; user-select: none; }
  .toggle-row span { font-size: 13px; font-weight: 700; }
  .toggle-pill { width: 36px; height: 20px; border-radius: 10px; position: relative; transition: background 0.2s; }
  .toggle-pill::after { content: ''; position: absolute; top: 3px; width: 14px; height: 14px; border-radius: 50%; background: white; transition: left 0.2s; }
  .toggle-pill.on::after { left: 18px; }
  .toggle-pill.off::after { left: 3px; }
  .notif-info { background: rgba(116,185,255,0.1); border: 1px solid rgba(116,185,255,0.25); border-radius: 10px; padding: 10px 12px; display: flex; gap: 9px; }
  .notif-info .ni-title { color: var(--blue); font-size: 12px; font-weight: 700; }
  .notif-info .ni-sub { color: var(--sub); font-size: 11px; margin-top: 1px; }
  .severity-row { display: flex; gap: 8px; }
  .sev-btn { flex: 1; padding: 8px; border-radius: 10px; border: 2px solid var(--border); background: var(--bg); cursor: pointer; font-size: 14px; color: var(--text); transition: all 0.15s; }
  .sev-btn.active { border-color: var(--purple); background: rgba(162,155,254,0.15); }
  .chip-grid { display: flex; flex-wrap: wrap; gap: 6px; }
  .chip { border: 1.5px solid var(--border); border-radius: 20px; padding: 5px 11px; cursor: pointer; font-size: 12px; font-weight: 700; color: var(--sub); background: var(--bg); transition: all 0.15s; font-family: var(--font); }
  .chip.active { border-color: var(--purple); background: rgba(162,155,254,0.15); color: #C8B8FF; }

  /* ── notifications panel ── */
  .notif-panel { position: absolute; top: 74px; right: 14px; z-index: 60; width: 280px; background: #1A1D2E; border: 1px solid #2A2D42; border-radius: 18px; overflow: hidden; box-shadow: 0 16px 48px rgba(0,0,0,0.6); animation: slideInDown 0.25s ease; }
  .notif-header { padding: 12px 14px 8px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; }
  .notif-header span { font-size: 13px; font-weight: 800; }
  .notif-header button { background: none; border: none; color: var(--muted); cursor: pointer; font-size: 11px; font-weight: 700; font-family: var(--font); }
  .notif-item { padding: 11px 14px; border-bottom: 1px solid rgba(255,255,255,0.04); display: flex; gap: 10px; align-items: flex-start; }
  .notif-body { flex: 1; }
  .notif-body strong { display: block; font-size: 12px; font-weight: 800; }
  .notif-body p { font-size: 11px; color: var(--sub); margin-top: 2px; }
  .notif-close { background: none; border: none; color: var(--muted); cursor: pointer; font-size: 13px; padding-top: 1px; }
  .notif-empty { padding: 20px; text-align: center; color: var(--muted); font-size: 13px; }

  /* ── partner panel ── */
  .partner-panel { position: absolute; top: 74px; right: 58px; z-index: 60; width: 280px; background: #1A1D2E; border: 1px solid #2A2D42; border-radius: 18px; overflow: hidden; box-shadow: 0 16px 48px rgba(0,0,0,0.6); animation: slideInDown 0.25s ease; }
  .partner-header { padding: 13px 14px 10px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 10px; }
  .partner-avatar-wrap { position: relative; }
  .partner-avatar { width: 36px; height: 36px; border-radius: 50%; background: var(--border); display: flex; align-items: center; justify-content: center; font-size: 20px; }
  .presence { position: absolute; bottom: 0; right: 0; width: 10px; height: 10px; border-radius: 50%; border: 2px solid #1A1D2E; }
  .presence.online { background: var(--green); animation: pulse 2s infinite; }
  .presence.offline { background: #666; }
  .partner-name { font-size: 14px; font-weight: 800; }
  .partner-status { font-size: 11px; font-weight: 700; }
  .partner-status.online { color: var(--green); }
  .partner-status.offline { color: var(--muted); }
  .partner-status.typing { color: var(--green); animation: blink 1.2s infinite; }
  .activity-section { }
  .activity-label { padding: 9px 14px 5px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: var(--muted); }
  .activity-item { padding: 10px 14px; border-bottom: 1px solid rgba(255,255,255,0.04); display: flex; align-items: center; gap: 10px; }
  .activity-icon { width: 28px; height: 28px; border-radius: 50%; background: var(--border); display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; }
  .activity-info { flex: 1; }
  .activity-info strong { display: block; font-size: 12px; font-weight: 700; }
  .activity-info span { font-size: 11px; color: var(--sub); }
  .activity-time { font-size: 11px; color: var(--muted); font-weight: 600; white-space: nowrap; }
  .invite-row { padding: 10px 14px; }
  .invite-btn { width: 100%; padding: 9px; border-radius: 10px; border: 1.5px dashed var(--border); background: none; cursor: pointer; color: var(--muted); font-size: 12px; font-weight: 700; font-family: var(--font); }

  /* ── setup screens ── */
  .setup-screen { flex: 1; overflow-y: auto; padding: 20px; display: flex; flex-direction: column; }
  .setup-logo { text-align: center; margin-bottom: 32px; }
  .setup-logo h1 { font-family: var(--display); font-size: 36px; font-weight: 800; color: var(--pink); }
  .setup-logo p { color: var(--sub); font-size: 15px; margin-top: 4px; }
  .setup-card { background: var(--card); border-radius: 20px; padding: 24px; border: 1px solid var(--border); margin-bottom: 16px; }
  .setup-card h2 { font-family: var(--display); font-size: 18px; font-weight: 800; margin-bottom: 4px; }
  .setup-card p { color: var(--sub); font-size: 13px; line-height: 1.5; margin-bottom: 16px; }
  .setup-btn { width: 100%; padding: 14px; border-radius: 14px; border: none; font-size: 15px; font-weight: 800; cursor: pointer; font-family: var(--font); color: white; background: var(--pink); transition: all 0.15s; margin-top: 8px; }
  .setup-btn:hover { filter: brightness(1.1); transform: translateY(-1px); }
  .setup-btn.secondary { background: rgba(255,255,255,0.06); color: var(--sub); }
  .setup-divider { text-align: center; color: var(--muted); font-size: 13px; margin: 8px 0; }
  .add-child-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .child-option { background: var(--bg); border: 2px solid var(--border); border-radius: 14px; padding: 14px; text-align: center; cursor: pointer; transition: all 0.2s; }
  .child-option:hover { border-color: var(--pink); }
  .child-option.selected { border-color: var(--pink); background: var(--pink-l); }
  .child-option .co-emoji { font-size: 28px; margin-bottom: 6px; }
  .child-option .co-name { font-size: 13px; font-weight: 800; }

  /* ── toasts ── */
  .toast { position: fixed; bottom: 32px; left: 50%; transform: translateX(-50%); background: var(--green); color: white; padding: 10px 22px; border-radius: 20px; font-weight: 800; font-size: 13px; z-index: 300; animation: slideUpToast 0.3s ease; white-space: nowrap; pointer-events: none; }
  .motivation { position: fixed; bottom: 90px; left: 50%; transform: translateX(-50%); background: #161926; border: 1px solid #2A2D42; border-radius: 22px; padding: 18px 22px; z-index: 301; width: min(296px, 90vw); box-shadow: 0 16px 48px rgba(0,0,0,0.6); animation: floatUp 0.4s ease; text-align: center; pointer-events: none; }
  .motivation .m-emoji { font-size: 30px; margin-bottom: 8px; }
  .motivation .m-title { font-family: var(--display); font-size: 15px; font-weight: 800; margin-bottom: 6px; }
  .motivation .m-body { color: var(--sub); font-size: 13px; line-height: 1.55; }

  /* ── theme toggle ── */
  .theme-light { --bg: #F0F2FA; --card: #FFFFFF; --border: #E2E5F0; --text: #111827; --sub: #6B7280; --muted: #9CA3AF; }

  /* ── animations ── */
  @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
  @keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
  @keyframes slideUpToast { from { transform: translateX(-50%) translateY(20px); opacity:0; } to { transform: translateX(-50%) translateY(0); opacity:1; } }
  @keyframes floatUp { from { transform: translateX(-50%) translateY(14px); opacity:0; } to { transform: translateX(-50%) translateY(0); opacity:1; } }
  @keyframes slideInDown { from { transform: translateY(-8px); opacity:0; } to { transform: translateY(0); opacity:1; } }
  @keyframes pulse { 0%,100%{ box-shadow:0 0 0 0 rgba(46,213,115,0.5); } 50%{ box-shadow:0 0 0 5px rgba(46,213,115,0); } }
  @keyframes blink { 0%,100%{opacity:1;} 50%{opacity:0.3;} }
`;

// ── helper components ─────────────────────────────────────────────────────

function TempBadge({ temp }) {
  const t = parseFloat(temp);
  const cls = t >= 103 ? 'high' : t >= 100.4 ? 'fever' : 'normal';
  const label = t >= 103 ? 'HIGH' : t >= 100.4 ? 'FEVER' : 'NORMAL';
  return <span className={`temp-badge ${cls}`}>{label}</span>;
}

function Countdown({ ts }) {
  const [label, setLabel] = useState('');
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const update = () => {
      const diff = new Date(ts) - Date.now();
      if (diff <= 0) { setReady(true); setLabel('Ready now'); return; }
      setReady(false);
      const h = Math.floor(diff / 3600000), m = Math.floor((diff % 3600000) / 60000);
      setLabel(h > 0 ? `${h}h ${m}m` : `${m}m`);
    };
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, [ts]);
  return (
    <div className={`countdown ${ready ? 'ready' : ''}`}>
      <span>{ready ? '✅' : '⏰'}</span>
      <div>
        <div className="countdown-label" style={{ color: ready ? 'var(--green)' : 'var(--amber)' }}>{ready ? 'SAFE TO DOSE' : 'NEXT DOSE IN'}</div>
        <div className="countdown-val">{label}</div>
      </div>
    </div>
  );
}

function MiniChart({ logs }) {
  const temps = logs.filter(l => l.type === 'temp' && l.temperature).map(l => parseFloat(l.temperature));
  if (temps.length < 2) return null;
  const min = Math.min(...temps) - 0.5, max = Math.max(...temps) + 0.5;
  const W = 150, H = 42;
  const pts = temps.map((t, i) => {
    const x = (i / (temps.length - 1)) * (W - 10) + 5;
    const y = H - ((t - min) / (max - min)) * (H - 10) - 5;
    return `${x},${y}`;
  }).join(' ');
  const last = temps[temps.length - 1];
  const color = last >= 103 ? 'var(--red)' : last >= 100.4 ? 'var(--amber)' : 'var(--green)';
  return (
    <div className="temp-chart">
      <svg width={W} height={H} style={{ overflow: 'visible' }}>
        <polyline points={pts} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        {temps.map((t, i) => {
          const x = (i / (temps.length - 1)) * (W - 10) + 5;
          const y = H - ((t - min) / (max - min)) * (H - 10) - 5;
          return <circle key={i} cx={x} cy={y} r={3.5} fill={color} />;
        })}
      </svg>
    </div>
  );
}

// ── main app ─────────────────────────────────────────────────────────────────

export default function App() {
  // ── state ──
  const [screen, setScreen] = useState('loading'); // loading | setup | main
  const [dark, setDark] = useState(true);
  const [children, setChildren] = useState([]);
  const [activeChild, setActiveChild] = useState(null);
  const [activeTab, setActiveTab] = useState('log');
  const [logs, setLogs] = useState([]);
  const [modal, setModal] = useState(null); // null | 'med' | 'temp' | 'symptom' | 'addChild'
  const [form, setForm] = useState({});
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [severity, setSeverity] = useState(1);
  const [customInterval, setCustomInterval] = useState(false);
  const [notifications, setNotifications] = useState([{ id: 1, title: "Dose reminder set!", body: "You'll be notified when the next dose is ready." }]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showPartner, setShowPartner] = useState(false);
  const [toast, setToast] = useState(null);
  const [motivation, setMotivation] = useState(null);
  const [partnerOnline] = useState(true);

  // ── setup: load children ──
  useEffect(() => {
    const stored = localStorage.getItem('ll_children');
    if (stored) {
      const kids = JSON.parse(stored);
      setChildren(kids);
      if (kids.length > 0) { setActiveChild(kids[0].id); setScreen('main'); }
      else setScreen('setup');
    } else {
      setScreen('setup');
    }
  }, []);

  // ── load logs for active child ──
  useEffect(() => {
    if (!activeChild) return;
    const stored = localStorage.getItem(`ll_logs_${activeChild}`);
    if (stored) setLogs(JSON.parse(stored));
    else setLogs([]);
  }, [activeChild]);

  const saveLogs = useCallback((childId, newLogs) => {
    localStorage.setItem(`ll_logs_${childId}`, JSON.stringify(newLogs));
    setLogs(newLogs);
  }, []);

  const saveChildren = useCallback((kids) => {
    localStorage.setItem('ll_children', JSON.stringify(kids));
    setChildren(kids);
  }, []);

  const child = children.find(c => c.id === activeChild);
  const childColor = child?.color || '#FF8FAB';
  const lastTemp = [...logs].reverse().find(l => l.type === 'temp');
  const lastMed = [...logs].reverse().find(l => l.type === 'med');
  const medOption = MEDICINES.find(m => m === (form.medicine || MEDICINES[0]));
  const defaultHours = MED_HOURS[form.medicine] || 4;

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }

  function showMotivation() {
    const msg = WARM[Math.floor(Math.random() * WARM.length)];
    setTimeout(() => { setMotivation(msg); setTimeout(() => setMotivation(null), 4500); }, 350);
  }

  function openModal(type) {
    setModal(type);
    setForm({ medicine: MEDICINES[0] });
    setSelectedSymptoms([]);
    setSeverity(1);
    setCustomInterval(false);
    setShowNotifs(false);
    setShowPartner(false);
  }

  function submitLog() {
    const time = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    const ts = new Date().toISOString();
    let entry = { id: Date.now(), time, ts, by: 'You', isPartner: false };

    if (modal === 'med') {
      const hours = customInterval ? (parseFloat(form.customHours) || defaultHours) : defaultHours;
      const nextDoseTs = new Date(Date.now() + hours * 3600000).toISOString();
      const nextDose = new Date(nextDoseTs).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      entry = { ...entry, type: 'med', medicine: form.medicine || MEDICINES[0], dose: form.dose || '5ml', intervalHours: hours, nextDose, nextDoseTs };
      // Schedule notification
      setTimeout(() => {
        setNotifications(p => [...p, { id: Date.now(), title: `${child?.name}'s ${(form.medicine || 'Medicine').split(' ')[0]} is ready 💊`, body: 'Safe to give the next dose now.' }]);
      }, Math.min(hours * 3600000, 8000));
    } else if (modal === 'temp') {
      entry = { ...entry, type: 'temp', temperature: form.temp || '98.6' };
    } else if (modal === 'symptom') {
      entry = { ...entry, type: 'symptom', symptoms: selectedSymptoms, severity, notes: form.notes || '' };
    }

    const newLogs = [...logs, entry];
    saveLogs(activeChild, newLogs);
    setModal(null);
    showToast('✓ Logged successfully!');
    showMotivation();

    // Also try to save to Supabase if configured
    if (process.env.REACT_APP_SUPABASE_URL && process.env.REACT_APP_SUPABASE_URL !== 'YOUR_SUPABASE_URL') {
      supabase.from('logs').insert([{ child_id: activeChild, logged_by: 'user', type: entry.type,
        medicine: entry.medicine, dose: entry.dose, interval_hours: entry.intervalHours,
        next_dose_at: entry.nextDoseTs, temperature: entry.temperature,
        symptoms: entry.symptoms?.join(','), severity: entry.severity,
        notes: entry.notes, logged_at: ts }]).then(() => {});
    }
  }

  // ── setup flow ──
  function AddChildForm({ onDone }) {
    const [name, setName] = useState('');
    const [age, setAge] = useState('');
    const [weight, setWeight] = useState('');
    const [avatar, setAvatar] = useState('🧒');
    const [color, setColor] = useState('#FF8FAB');
    const avatarOptions = ['🧒','👦','👧','🧑','🐣'];
    const colorOptions = ['#FF8FAB','#74B9FF','#A29BFE','#2ED573','#FFA502'];

    function save() {
      if (!name.trim()) return;
      const newChild = { id: Date.now(), name: name.trim(), age, weight, avatar, color };
      const updated = [...children, newChild];
      saveChildren(updated);
      setActiveChild(newChild.id);
      setScreen('main');
      onDone?.();
    }

    return (
      <div className="setup-screen">
        <div className="setup-logo">
          <h1>Little Logs 💊</h1>
          <p>Add your first child to get started</p>
        </div>
        <div className="setup-card">
          <h2>Add a child</h2>
          <p>You can add more children later from the home screen.</p>
          <div className="field">
            <label>Name</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Emma" />
          </div>
          <div className="field">
            <label>Age</label>
            <input value={age} onChange={e => setAge(e.target.value)} placeholder="e.g. 4 yrs" />
          </div>
          <div className="field">
            <label>Weight (lbs)</label>
            <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="e.g. 38" />
          </div>
          <div className="field">
            <label>Avatar</label>
            <div className="chip-grid" style={{ gap: 8 }}>
              {avatarOptions.map(a => (
                <button key={a} className={`chip ${avatar === a ? 'active' : ''}`} style={{ fontSize: 20, padding: '6px 14px' }} onClick={() => setAvatar(a)}>{a}</button>
              ))}
            </div>
          </div>
          <div className="field">
            <label>Color</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {colorOptions.map(c => (
                <div key={c} onClick={() => setColor(c)} style={{ width: 28, height: 28, borderRadius: '50%', background: c, cursor: 'pointer', border: color === c ? '3px solid white' : '3px solid transparent', transition: 'border 0.15s' }} />
              ))}
            </div>
          </div>
          <button className="setup-btn" onClick={save} disabled={!name.trim()}>Add {name || 'Child'} →</button>
        </div>
      </div>
    );
  }

  if (screen === 'loading') return <div className="app" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ fontSize: 32 }}>💊</span></div>;
  if (screen === 'setup') return (
    <div className="app">
      <style>{STYLES}</style>
      <AddChildForm />
    </div>
  );

  // ── main app ──
  return (
    <div className={`app ${dark ? '' : 'theme-light'}`} style={{ '--c': childColor }}>
      <style>{STYLES}</style>

      {/* ── header ── */}
      <div className="header">
        <div className="header-title">
          <h1>Little Logs</h1>
          <p>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</p>
        </div>
        {/* partner */}
        <div className={`icon-btn ${showPartner ? 'active' : ''}`} onClick={() => { setShowPartner(v => !v); setShowNotifs(false); }}>
          👫
          {partnerOnline && <div className="badge" style={{ background: 'var(--green)', fontSize: 6 }}>●</div>}
        </div>
        {/* bell */}
        <div className={`icon-btn ${showNotifs ? 'active' : ''}`} onClick={() => { setShowNotifs(v => !v); setShowPartner(false); }}>
          🔔
          {notifications.length > 0 && <div className="badge">{notifications.length}</div>}
        </div>
        {/* theme */}
        <div className="icon-btn" onClick={() => setDark(v => !v)}>{dark ? '☀️' : '🌙'}</div>
      </div>

      {/* ── partner panel ── */}
      {showPartner && (
        <div className="partner-panel" onClick={e => e.stopPropagation()}>
          <div className="partner-header">
            <div className="partner-avatar-wrap">
              <div className="partner-avatar">👩</div>
              <div className={`presence ${partnerOnline ? 'online' : 'offline'}`} />
            </div>
            <div>
              <div className="partner-name">Co-Parent</div>
              <div className={`partner-status ${partnerOnline ? 'online' : 'offline'}`}>{partnerOnline ? '● Active now' : '● Offline'}</div>
            </div>
            <div style={{ marginLeft: 'auto', background: 'var(--border)', borderRadius: 20, padding: '3px 9px', fontSize: 11, fontWeight: 700, color: 'var(--sub)' }}>Synced</div>
          </div>
          <div className="activity-section">
            <div className="activity-label">Recent Activity</div>
            {logs.slice(-4).reverse().map((l, i) => (
              <div key={i} className="activity-item">
                <div className="activity-icon">{l.type === 'med' ? '💊' : l.type === 'temp' ? '🌡️' : '📋'}</div>
                <div className="activity-info">
                  <strong>{child?.name}</strong>
                  <span>{l.type === 'med' ? `${l.medicine?.split(' ')[0]} ${l.dose}` : l.type === 'temp' ? `Temp: ${l.temperature}°F` : `Symptoms noted`}</span>
                </div>
                <div className="activity-time">{l.time}</div>
              </div>
            ))}
            {logs.length === 0 && <div style={{ padding: '14px', color: 'var(--muted)', fontSize: 12, textAlign: 'center' }}>No activity yet</div>}
          </div>
          <div className="invite-row">
            <button className="invite-btn">+ Invite a caregiver</button>
          </div>
        </div>
      )}

      {/* ── notifications panel ── */}
      {showNotifs && (
        <div className="notif-panel" onClick={e => e.stopPropagation()}>
          <div className="notif-header">
            <span>Notifications</span>
            {notifications.length > 0 && <button onClick={() => setNotifications([])}>Clear all</button>}
          </div>
          {notifications.length === 0
            ? <div className="notif-empty">All clear 👍</div>
            : notifications.map(n => (
              <div key={n.id} className="notif-item">
                <span style={{ fontSize: 18 }}>💊</span>
                <div className="notif-body"><strong>{n.title}</strong><p>{n.body}</p></div>
                <button className="notif-close" onClick={() => setNotifications(p => p.filter(x => x.id !== n.id))}>✕</button>
              </div>
            ))
          }
        </div>
      )}

      {/* ── child selector ── */}
      <div className="child-row" onClick={() => { setShowNotifs(false); setShowPartner(false); }}>
        {children.map(c => (
          <div key={c.id} className={`child-card ${activeChild === c.id ? 'active' : ''}`}
            style={{ '--c': c.color }} onClick={() => setActiveChild(c.id)}>
            <div className="child-avatar">{c.avatar}</div>
            <div className="child-info">
              <strong>{c.name}</strong>
              <span>{c.age}{c.weight ? ` · ${c.weight} lbs` : ''}</span>
            </div>
            {activeChild === c.id && <div className="child-dot" style={{ '--c': c.color }} />}
          </div>
        ))}
        <div className="child-card" style={{ flex: '0 0 44px', justifyContent: 'center' }} onClick={() => openModal('addChild')}>
          <span style={{ fontSize: 20, color: 'var(--sub)' }}>＋</span>
        </div>
      </div>

      {/* ── stats ── */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-label">Last Temp</div>
          {lastTemp ? (
            <>
              <div className="stat-value">{lastTemp.temperature}°</div>
              <div style={{ marginTop: 4 }}><TempBadge temp={lastTemp.temperature} /></div>
              <MiniChart logs={logs} />
            </>
          ) : <div className="stat-sub" style={{ marginTop: 6 }}>No data yet</div>}
        </div>
        <div className="stat-card">
          <div className="stat-label">Last Meds</div>
          {lastMed ? (
            <>
              <div className="stat-value" style={{ fontSize: 14, marginTop: 4 }}>{lastMed.medicine?.split(' ')[0]}</div>
              <div className="stat-sub">{lastMed.dose} · {lastMed.time}</div>
              <div className="stat-muted">Every {lastMed.intervalHours}h · {lastMed.by}</div>
              {lastMed.nextDoseTs && <Countdown ts={lastMed.nextDoseTs} />}
            </>
          ) : <div className="stat-sub" style={{ marginTop: 6 }}>No meds logged</div>}
        </div>
      </div>

      {/* ── tabs ── */}
      <div className="tabs">
        {[['log','📋 Log'],['symptoms','🤒 Symptoms']].map(([id, label]) => (
          <button key={id} className={`tab ${activeTab === id ? 'active' : ''}`}
            style={{ '--c': childColor }}
            onClick={() => { setActiveTab(id); setShowNotifs(false); setShowPartner(false); }}>{label}</button>
        ))}
      </div>

      {/* ── feed ── */}
      <div className="feed" onClick={() => { setShowNotifs(false); setShowPartner(false); }}>
        {activeTab === 'log' && (
          logs.length === 0
            ? <div className="empty-feed">No logs yet for {child?.name}.<br />Tap a button below to get started.</div>
            : [...logs].reverse().map((entry, i) => (
              <div key={i} className={`log-entry ${entry.isPartner ? 'partner' : ''}`}
                style={{ borderLeftColor: entry.type === 'med' ? childColor : entry.type === 'temp' ? (parseFloat(entry.temperature) >= 100.4 ? 'var(--amber)' : 'var(--green)') : 'var(--purple)' }}>
                <div className="log-row">
                  <div className="log-left">
                    <div className="log-icon">{entry.type === 'med' ? '💊' : entry.type === 'temp' ? '🌡️' : '📋'}</div>
                    <div>
                      {entry.type === 'med' && <>
                        <div className="log-title">{entry.medicine}</div>
                        <div className="log-sub">{entry.dose} · every {entry.intervalHours}h</div>
                        {entry.nextDoseTs && <Countdown ts={entry.nextDoseTs} />}
                      </>}
                      {entry.type === 'temp' && <>
                        <div className="log-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          {entry.temperature}°F <TempBadge temp={entry.temperature} />
                        </div>
                      </>}
                      {entry.type === 'symptom' && <>
                        <div className="log-title">Symptoms noted</div>
                        <div className="symptom-tags">{entry.symptoms?.map(s => <span key={s} className="symptom-tag">{SYMPTOM_ICONS[s]} {s}</span>)}</div>
                        {entry.notes ? <div className="log-notes">"{entry.notes}"</div> : null}
                      </>}
                    </div>
                  </div>
                  <div className="log-right">
                    <div className="log-time">{entry.time}</div>
                    <div className={`log-by ${entry.isPartner ? 'partner' : ''}`} style={entry.isPartner ? { '--c': childColor } : {}}>{entry.by}</div>
                  </div>
                </div>
              </div>
            ))
        )}
        {activeTab === 'symptoms' && (
          logs.filter(l => l.type === 'symptom').length === 0
            ? <div className="empty-feed">No symptoms logged yet.</div>
            : [...logs].filter(l => l.type === 'symptom').reverse().map((entry, i) => (
              <div key={i} style={{ background: 'var(--card)', borderRadius: 14, padding: 13, marginBottom: 9, border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ color: 'var(--sub)', fontSize: 12, fontWeight: 700 }}>{entry.time} · {entry.by}</span>
                  <span style={{ fontSize: 11 }}>{'🔥'.repeat(entry.severity)}{'⬜'.repeat(3 - entry.severity)}</span>
                </div>
                <div className="symptom-tags">{entry.symptoms?.map(s => <span key={s} className="symptom-tag">{SYMPTOM_ICONS[s]} {s}</span>)}</div>
                {entry.notes ? <div className="log-notes" style={{ marginTop: 8 }}>"{entry.notes}"</div> : null}
              </div>
            ))
        )}
      </div>

      {/* ── bottom bar ── */}
      <div className="bottom-bar">
        {[
          { type: 'med', icon: '💊', label: 'Medicine', color: childColor },
          { type: 'temp', icon: '🌡️', label: 'Temp', color: 'var(--amber)' },
          { type: 'symptom', icon: '📋', label: 'Symptom', color: 'var(--purple)' },
        ].map(btn => (
          <button key={btn.type} className="action-btn"
            style={{ color: btn.color, background: `color-mix(in srgb, ${btn.color} 12%, transparent)`, borderColor: `color-mix(in srgb, ${btn.color} 30%, transparent)` }}
            onClick={() => openModal(btn.type)}>
            <span>{btn.icon}</span>{btn.label}
          </button>
        ))}
      </div>

      {/* ── add child modal ── */}
      {modal === 'addChild' && (
        <div className="overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">➕ Add a Child</div>
            <div className="field"><label>Name</label><input placeholder="e.g. Emma" onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="field"><label>Age</label><input placeholder="e.g. 4 yrs" onChange={e => setForm(f => ({ ...f, age: e.target.value }))} /></div>
            <div className="field"><label>Weight (lbs)</label><input type="number" placeholder="e.g. 38" onChange={e => setForm(f => ({ ...f, weight: e.target.value }))} /></div>
            <div className="field">
              <label>Avatar</label>
              <div className="chip-grid">
                {['🧒','👦','👧','🧑','🐣'].map(a => <button key={a} className={`chip ${form.avatar === a ? 'active' : ''}`} style={{ fontSize: 20, padding: '6px 14px' }} onClick={() => setForm(f => ({ ...f, avatar: a }))}>{a}</button>)}
              </div>
            </div>
            <div className="field">
              <label>Color</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {['#FF8FAB','#74B9FF','#A29BFE','#2ED573','#FFA502'].map(c => (
                  <div key={c} onClick={() => setForm(f => ({ ...f, color: c }))} style={{ width: 28, height: 28, borderRadius: '50%', background: c, cursor: 'pointer', border: form.color === c ? '3px solid white' : '3px solid transparent' }} />
                ))}
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn-submit" style={{ background: childColor }} onClick={() => {
                if (!form.name?.trim()) return;
                const newChild = { id: Date.now(), name: form.name.trim(), age: form.age || '', weight: form.weight || '', avatar: form.avatar || '🧒', color: form.color || '#FF8FAB' };
                const updated = [...children, newChild];
                saveChildren(updated);
                setModal(null);
                showToast(`${newChild.name} added! 💛`);
              }}>Add Child ✓</button>
            </div>
          </div>
        </div>
      )}

      {/* ── medicine modal ── */}
      {modal === 'med' && (
        <div className="overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">💊 Log Medicine</div>
            <div className="field">
              <label>Medicine</label>
              <select value={form.medicine || MEDICINES[0]} onChange={e => { setForm(f => ({ ...f, medicine: e.target.value })); setCustomInterval(false); }}>
                {MEDICINES.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Dosage</label>
              <input placeholder="e.g. 5ml or 1 tablet" onChange={e => setForm(f => ({ ...f, dose: e.target.value }))} />
            </div>
            <div className="field">
              <label>Dosage Window</label>
              <div className="dosage-info">
                <div className="di-title">⏱ Default: every {defaultHours} hours</div>
                <div className="di-sub">{form.medicine?.includes('Tylenol') ? 'Standard pediatric Acetaminophen interval' : form.medicine?.includes('Motrin') ? 'Standard pediatric Ibuprofen interval' : 'Standard dosing interval'}</div>
              </div>
              <div className="toggle-row" onClick={() => setCustomInterval(v => !v)}>
                <span>Override interval</span>
                <div className="toggle-pill" style={{ background: customInterval ? childColor : 'var(--border)' }} className={`toggle-pill ${customInterval ? 'on' : 'off'}`} />
              </div>
              {customInterval && (
                <div className="field" style={{ marginTop: 8 }}>
                  <label>Custom Hours</label>
                  <input type="number" min="1" max="24" placeholder={`${defaultHours}`} style={{ textAlign: 'center', fontSize: 20, fontWeight: 900 }} onChange={e => setForm(f => ({ ...f, customHours: e.target.value }))} />
                </div>
              )}
            </div>
            <div className="notif-info">
              <span style={{ fontSize: 15 }}>🔔</span>
              <div><div className="ni-title">Reminder will be set</div><div className="ni-sub">You'll be notified when the next dose window opens.</div></div>
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn-submit" style={{ background: childColor }} onClick={submitLog}>Save Log ✓</button>
            </div>
          </div>
        </div>
      )}

      {/* ── temp modal ── */}
      {modal === 'temp' && (
        <div className="overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">🌡️ Log Temperature</div>
            <div className="field">
              <label>Temperature (°F)</label>
              <input type="number" step="0.1" placeholder="98.6" style={{ fontSize: 28, fontWeight: 900, textAlign: 'center' }} onChange={e => setForm(f => ({ ...f, temp: e.target.value }))} />
              {form.temp && (
                <div style={{ textAlign: 'center', marginTop: 8 }}>
                  <TempBadge temp={form.temp} />
                  <div style={{ color: 'var(--sub)', fontSize: 12, marginTop: 6 }}>
                    {parseFloat(form.temp) >= 103 ? '⚠️ High fever — consider calling your pediatrician' : parseFloat(form.temp) >= 100.4 ? 'Fever detected' : 'Within normal range ✓'}
                  </div>
                </div>
              )}
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn-submit" style={{ background: 'var(--amber)' }} onClick={submitLog}>Save Log ✓</button>
            </div>
          </div>
        </div>
      )}

      {/* ── symptom modal ── */}
      {modal === 'symptom' && (
        <div className="overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">📋 Log Symptoms</div>
            <div className="field">
              <label>Symptoms (tap to select)</label>
              <div className="chip-grid">
                {SYMPTOMS.map(s => (
                  <button key={s} className={`chip ${selectedSymptoms.includes(s) ? 'active' : ''}`}
                    onClick={() => setSelectedSymptoms(p => p.includes(s) ? p.filter(x => x !== s) : [...p, s])}>
                    {SYMPTOM_ICONS[s]} {s}
                  </button>
                ))}
              </div>
            </div>
            <div className="field">
              <label>Severity</label>
              <div className="severity-row">
                {[1,2,3].map(n => (
                  <button key={n} className={`sev-btn ${severity >= n ? 'active' : ''}`} onClick={() => setSeverity(n)}>{'🔥'.repeat(n)}</button>
                ))}
              </div>
            </div>
            <div className="field">
              <label>Notes (optional)</label>
              <textarea rows={2} placeholder="Any other observations..." onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn-submit" style={{ background: 'var(--purple)' }} onClick={submitLog}>Save Log ✓</button>
            </div>
          </div>
        </div>
      )}

      {/* ── toasts ── */}
      {toast && <div className="toast">{toast}</div>}
      {motivation && (
        <div className="motivation">
          <div className="m-emoji">{motivation.e}</div>
          <div className="m-title">{motivation.t}</div>
          <div className="m-body">{motivation.b}</div>
        </div>
      )}
    </div>
  );
}
