// @ts-nocheck
/* Ported verbatim from the reference page: inline SVG illustrations keyed by product type. */
export function getProductSVG(type, category) {
      const catBg = category.includes('Electrical')
        ? 'from-amber-50 to-orange-50'
        : category.includes('Automation')
          ? 'from-blue-50 to-indigo-50'
          : 'from-emerald-50 to-teal-50';

      const svgs = {
        mcb: `
          <svg viewBox="0 0 180 130" class="w-40 h-28 drop-shadow-sm">
            <rect x="42" y="14" width="96" height="102" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="2.5"/>
            <line x1="74" y1="14" x2="74" y2="116" stroke="#e2e8f0" stroke-width="2"/>
            <line x1="106" y1="14" x2="106" y2="116" stroke="#e2e8f0" stroke-width="2"/>
            <rect x="52" y="24" width="12" height="10" rx="2" fill="#94a3b8"/>
            <rect x="84" y="24" width="12" height="10" rx="2" fill="#94a3b8"/>
            <rect x="116" y="24" width="12" height="10" rx="2" fill="#94a3b8"/>
            <rect x="48" y="54" width="84" height="22" rx="4" fill="#16a34a"/>
            <rect x="54" y="60" width="72" height="10" rx="2" fill="#15803d"/>
            <rect x="52" y="96" width="12" height="10" rx="2" fill="#64748b"/>
            <rect x="84" y="96" width="12" height="10" rx="2" fill="#64748b"/>
            <rect x="116" y="96" width="12" height="10" rx="2" fill="#64748b"/>
            <text x="90" y="47" text-anchor="middle" font-size="9" font-weight="700" fill="#334155">C32 • 400V~</text>
          </svg>`,
        contactor: `
          <svg viewBox="0 0 180 130" class="w-40 h-28 drop-shadow-sm">
            <rect x="38" y="16" width="104" height="98" rx="8" fill="#334155" stroke="#1e293b" stroke-width="2"/>
            <rect x="46" y="24" width="88" height="22" rx="3" fill="#475569"/>
            <circle cx="62" cy="35" r="5" fill="#cbd5e1"/><circle cx="90" cy="35" r="5" fill="#cbd5e1"/><circle cx="118" cy="35" r="5" fill="#cbd5e1"/>
            <rect x="54" y="54" width="72" height="26" rx="4" fill="#ef4444"/>
            <text x="90" y="71" text-anchor="middle" font-size="10" font-weight="800" fill="#ffffff">AF38 • 3P</text>
            <rect x="46" y="88" width="88" height="18" rx="3" fill="#475569"/>
            <circle cx="62" cy="97" r="4" fill="#cbd5e1"/><circle cx="90" cy="97" r="4" fill="#cbd5e1"/><circle cx="118" cy="97" r="4" fill="#cbd5e1"/>
          </svg>`,
        smps: `
          <svg viewBox="0 0 180 130" class="w-40 h-28 drop-shadow-sm">
            <rect x="48" y="14" width="84" height="102" rx="6" fill="#e2e8f0" stroke="#64748b" stroke-width="2.5"/>
            <rect x="56" y="22" width="68" height="36" rx="3" fill="#cbd5e1"/>
            <line x1="62" y1="30" x2="118" y2="30" stroke="#64748b" stroke-width="2" stroke-dasharray="4 4"/>
            <line x1="62" y1="40" x2="118" y2="40" stroke="#64748b" stroke-width="2" stroke-dasharray="4 4"/>
            <line x1="62" y1="50" x2="118" y2="50" stroke="#64748b" stroke-width="2" stroke-dasharray="4 4"/>
            <circle cx="68" cy="72" r="4" fill="#22c55e"/>
            <text x="96" y="75" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">24V 10A</text>
            <rect x="58" y="88" width="64" height="18" rx="3" fill="#1e293b"/>
            <text x="90" y="100" text-anchor="middle" font-size="8" font-weight="700" fill="#f8fafc">+V  -V  L  N  PE</text>
          </svg>`,
        mccb: `
          <svg viewBox="0 0 180 130" class="w-40 h-28 drop-shadow-sm">
            <rect x="44" y="12" width="92" height="106" rx="7" fill="#1e293b" stroke="#0f172a" stroke-width="2.5"/>
            <rect x="56" y="22" width="68" height="22" rx="3" fill="#334155"/>
            <rect x="76" y="52" width="28" height="30" rx="4" fill="#0ea5e9"/>
            <rect x="82" y="58" width="16" height="10" rx="2" fill="#e0f2fe"/>
            <text x="90" y="36" text-anchor="middle" font-size="9" font-weight="800" fill="#f8fafc">MCCB 160A</text>
            <circle cx="64" cy="100" r="5" fill="#94a3b8"/><circle cx="90" cy="100" r="5" fill="#94a3b8"/><circle cx="116" cy="100" r="5" fill="#94a3b8"/>
          </svg>`,
        plc: `
          <svg viewBox="0 0 180 130" class="w-40 h-28 drop-shadow-sm">
            <rect x="26" y="18" width="128" height="94" rx="7" fill="#334155" stroke="#0f172a" stroke-width="2.5"/>
            <rect x="34" y="26" width="112" height="14" rx="2" fill="#1e293b"/>
            <circle cx="44" cy="52" r="3.5" fill="#22c55e"/><circle cx="56" cy="52" r="3.5" fill="#f59e0b"/><circle cx="68" cy="52" r="3.5" fill="#22c55e"/>
            <rect x="86" y="45" width="54" height="18" rx="3" fill="#0f766e"/>
            <text x="113" y="57" text-anchor="middle" font-size="8.5" font-weight="800" fill="#ffffff">S7-1200</text>
            <rect x="34" y="70" width="112" height="16" rx="2" fill="#475569"/>
            <rect x="34" y="92" width="112" height="12" rx="2" fill="#1e293b"/>
            <text x="90" y="81" text-anchor="middle" font-size="7.5" font-weight="700" fill="#e2e8f0">PROFINET • 24VDC • CPU</text>
          </svg>`,
        vfd: `
          <svg viewBox="0 0 180 130" class="w-40 h-28 drop-shadow-sm">
            <rect x="46" y="12" width="88" height="106" rx="8" fill="#1e293b" stroke="#0f172a" stroke-width="2.5"/>
            <rect x="56" y="22" width="68" height="24" rx="4" fill="#0f172a" stroke="#475569" stroke-width="1.5"/>
            <text x="90" y="38" text-anchor="middle" font-family="monospace" font-size="13" font-weight="800" fill="#ef4444">50.0 Hz</text>
            <circle cx="68" cy="64" r="6" fill="#22c55e"/><circle cx="90" cy="64" r="6" fill="#ef4444"/><circle cx="112" cy="64" r="6" fill="#3b82f6"/>
            <rect x="56" y="82" width="68" height="26" rx="3" fill="#334155"/>
            <line x1="62" y1="88" x2="118" y2="88" stroke="#64748b" stroke-width="2"/>
            <line x1="62" y1="95" x2="118" y2="95" stroke="#64748b" stroke-width="2"/>
            <line x1="62" y1="102" x2="118" y2="102" stroke="#64748b" stroke-width="2"/>
          </svg>`,
        sensor: `
          <svg viewBox="0 0 180 130" class="w-40 h-28 drop-shadow-sm">
            <rect x="34" y="48" width="84" height="32" rx="4" fill="#cbd5e1" stroke="#475569" stroke-width="2.5"/>
            <line x1="50" y1="48" x2="50" y2="80" stroke="#64748b" stroke-width="2"/>
            <line x1="60" y1="48" x2="60" y2="80" stroke="#64748b" stroke-width="2"/>
            <line x1="70" y1="48" x2="70" y2="80" stroke="#64748b" stroke-width="2"/>
            <line x1="80" y1="48" x2="80" y2="80" stroke="#64748b" stroke-width="2"/>
            <rect x="118" y="50" width="14" height="28" rx="3" fill="#2563eb"/>
            <path d="M34 64 C 14 64, 14 96, 46 96" fill="none" stroke="#1e293b" stroke-width="5" stroke-linecap="round"/>
            <circle cx="102" cy="64" r="4" fill="#f59e0b"/>
            <text x="90" y="34" text-anchor="middle" font-size="9" font-weight="700" fill="#334155">M18 INDUCTIVE 5mm</text>
          </svg>`,
        servo: `
          <svg viewBox="0 0 180 130" class="w-40 h-28 drop-shadow-sm">
            <rect x="44" y="34" width="84" height="62" rx="6" fill="#0f172a" stroke="#334155" stroke-width="2.5"/>
            <rect x="128" y="54" width="26" height="22" rx="2" fill="#94a3b8" stroke="#475569" stroke-width="2"/>
            <rect x="32" y="42" width="12" height="46" rx="2" fill="#475569"/>
            <rect x="58" y="46" width="56" height="38" rx="3" fill="#1e293b"/>
            <text x="86" y="63" text-anchor="middle" font-size="9" font-weight="800" fill="#38bdf8">SERVO</text>
            <text x="86" y="75" text-anchor="middle" font-size="8" font-weight="700" fill="#cbd5e1">400W • 22-BIT</text>
          </svg>`,
        multimeter: `
          <svg viewBox="0 0 180 130" class="w-40 h-28 drop-shadow-sm">
            <rect x="52" y="10" width="76" height="110" rx="12" fill="#facc15" stroke="#ca8a04" stroke-width="2.5"/>
            <rect x="60" y="20" width="60" height="30" rx="4" fill="#d1fae5" stroke="#334155" stroke-width="2"/>
            <text x="90" y="40" text-anchor="middle" font-family="monospace" font-size="13" font-weight="800" fill="#064e3b">230.4 V</text>
            <circle cx="90" cy="76" r="18" fill="#334155" stroke="#1e293b" stroke-width="2"/>
            <line x1="90" y1="62" x2="90" y2="90" stroke="#facc15" stroke-width="4" stroke-linecap="round"/>
            <circle cx="68" cy="108" r="4" fill="#ef4444"/><circle cx="90" cy="108" r="4" fill="#1e293b"/><circle cx="112" cy="108" r="4" fill="#ef4444"/>
          </svg>`,
        oscilloscope: `
          <svg viewBox="0 0 180 130" class="w-40 h-28 drop-shadow-sm">
            <rect x="18" y="18" width="144" height="94" rx="10" fill="#334155" stroke="#0f172a" stroke-width="2.5"/>
            <rect x="28" y="28" width="84" height="62" rx="4" fill="#020617" stroke="#475569" stroke-width="2"/>
            <path d="M32 59 Q 42 36, 52 59 T 72 59 T 92 59 T 108 59" fill="none" stroke="#facc15" stroke-width="2.5"/>
            <path d="M32 66 Q 46 82, 60 66 T 88 66 T 108 66" fill="none" stroke="#22c55e" stroke-width="2"/>
            <circle cx="132" cy="40" r="6" fill="#94a3b8"/><circle cx="148" cy="40" r="6" fill="#94a3b8"/>
            <circle cx="132" cy="60" r="6" fill="#94a3b8"/><circle cx="148" cy="60" r="6" fill="#94a3b8"/>
            <rect x="124" y="76" width="30" height="14" rx="3" fill="#2563eb"/>
            <circle cx="38" cy="101" r="4" fill="#cbd5e1"/><circle cx="56" cy="101" r="4" fill="#cbd5e1"/><circle cx="74" cy="101" r="4" fill="#cbd5e1"/><circle cx="92" cy="101" r="4" fill="#cbd5e1"/>
          </svg>`,
        thermal: `
          <svg viewBox="0 0 180 130" class="w-40 h-28 drop-shadow-sm">
            <rect x="44" y="14" width="92" height="68" rx="10" fill="#1e293b" stroke="#0f172a" stroke-width="2.5"/>
            <rect x="54" y="22" width="72" height="46" rx="4" fill="url(#heatGrad)"/>
            <defs>
              <linearGradient id="heatGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#3b0764"/>
                <stop offset="50%" stop-color="#ef4444"/>
                <stop offset="100%" stop-color="#fef08a"/>
              </linearGradient>
            </defs>
            <circle cx="90" cy="45" r="8" fill="none" stroke="#ffffff" stroke-width="1.5"/>
            <rect x="76" y="82" width="28" height="36" rx="6" fill="#334155"/>
            <text x="90" y="34" text-anchor="middle" font-size="8" font-weight="800" fill="#ffffff">68.4°C</text>
          </svg>`,
        calibrator: `
          <svg viewBox="0 0 180 130" class="w-40 h-28 drop-shadow-sm">
            <rect x="46" y="12" width="88" height="106" rx="10" fill="#eab308" stroke="#a16207" stroke-width="2.5"/>
            <rect x="56" y="22" width="68" height="34" rx="4" fill="#1e293b"/>
            <text x="90" y="37" text-anchor="middle" font-family="monospace" font-size="10" font-weight="800" fill="#38bdf8">4.000 mA</text>
            <text x="90" y="50" text-anchor="middle" font-family="monospace" font-size="8" font-weight="700" fill="#4ade80">HART OK</text>
            <rect x="58" y="66" width="16" height="10" rx="2" fill="#334155"/><rect x="82" y="66" width="16" height="10" rx="2" fill="#334155"/><rect x="106" y="66" width="16" height="10" rx="2" fill="#334155"/>
            <rect x="58" y="82" width="16" height="10" rx="2" fill="#334155"/><rect x="82" y="82" width="16" height="10" rx="2" fill="#2563eb"/><rect x="106" y="82" width="16" height="10" rx="2" fill="#334155"/>
            <rect x="58" y="98" width="64" height="10" rx="2" fill="#1e293b"/>
          </svg>`
      };

      const defaultSvg = svgs[type] || svgs.plc;
      return `<div class="w-full h-44 bg-gradient-to-br ${catBg} flex items-center justify-center p-4 relative overflow-hidden">${defaultSvg}</div>`;
    }
