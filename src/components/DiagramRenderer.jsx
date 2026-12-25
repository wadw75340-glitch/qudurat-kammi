/**
 * Crisp RTL-friendly SVG diagram renderer for Geometry (الهندسة والقياس)
 * and Statistics (الإحصاء والرسوم البيانية) questions.
 */
export function DiagramRenderer({ diagram }) {
  if (!diagram || !diagram.type) return null;

  const renderInner = () => {
    switch (diagram.type) {
      case 'right-triangle':
        return (
          <svg width="260" height="170" viewBox="0 0 260 170" role="img" aria-label="مثلث قائم الزاوية">
            <polygon points="55,135 205,135 55,30" fill="#e6f9f4" stroke="#0f766e" strokeWidth="3" strokeLinejoin="round" />
            <rect x="55" y="117" width="18" height="18" fill="none" stroke="#f97316" strokeWidth="2.5" />
            <text x="27" y="88" fontFamily="Cairo, sans-serif" fontSize="15" fontWeight="800" fill="#0f172a" textAnchor="middle">
              {diagram.a}
            </text>
            <text x="130" y="158" fontFamily="Cairo, sans-serif" fontSize="15" fontWeight="800" fill="#0f172a" textAnchor="middle">
              {diagram.b}
            </text>
            <text x="154" y="72" fontFamily="Cairo, sans-serif" fontSize="16" fontWeight="900" fill="#ea580c" textAnchor="middle">
              {diagram.c}
            </text>
          </svg>
        );

      case 'circle':
        return (
          <svg width="220" height="170" viewBox="0 0 220 170" role="img" aria-label="دائرة موضح بها نصف القطر">
            <circle cx="110" cy="85" r="62" fill="#e6f9f4" stroke="#0d9488" strokeWidth="3.2" />
            <circle cx="110" cy="85" r="4" fill="#ea580c" />
            <line x1="110" y1="85" x2="172" y2="85" stroke="#ea580c" strokeWidth="3" strokeDasharray="5 3" />
            <text x="140" y="74" fontFamily="Cairo, sans-serif" fontSize="14" fontWeight="800" fill="#9a3412" textAnchor="middle">
              {diagram.radiusLabel}
            </text>
            <text x="110" y="106" fontFamily="Cairo, sans-serif" fontSize="12" fontWeight="700" fill="#0f766e" textAnchor="middle">
              م
            </text>
          </svg>
        );

      case 'rectangle':
        return (
          <svg width="260" height="150" viewBox="0 0 260 150" role="img" aria-label="مستطيل بأبعاده">
            <rect x="45" y="34" width="170" height="84" rx="4" fill="#e6f9f4" stroke="#0d9488" strokeWidth="3" />
            <text x="130" y="24" fontFamily="Cairo, sans-serif" fontSize="15" fontWeight="800" fill="#0f172a" textAnchor="middle">
              {diagram.widthLabel}
            </text>
            <text x="236" y="80" fontFamily="Cairo, sans-serif" fontSize="15" fontWeight="800" fill="#ea580c" textAnchor="middle">
              {diagram.heightLabel}
            </text>
            <text x="130" y="82" fontFamily="Cairo, sans-serif" fontSize="14" fontWeight="700" fill="#0f766e" textAnchor="middle">
              المساحة = ؟
            </text>
          </svg>
        );

      case 'triangle-angles':
        return (
          <svg width="260" height="165" viewBox="0 0 260 165" role="img" aria-label="مثلث موضح به قياسات الزوايا">
            <polygon points="45,135 215,135 122,28" fill="#fef9c3" fillOpacity="0.65" stroke="#0f766e" strokeWidth="3" strokeLinejoin="round" />
            <text x="74" y="124" fontFamily="Cairo, sans-serif" fontSize="14" fontWeight="800" fill="#0f172a">
              {diagram.a}
            </text>
            <text x="172" y="124" fontFamily="Cairo, sans-serif" fontSize="14" fontWeight="800" fill="#0f172a">
              {diagram.b}
            </text>
            <text x="123" y="64" fontFamily="Cairo, sans-serif" fontSize="16" fontWeight="900" fill="#ea580c" textAnchor="middle">
              {diagram.c}
            </text>
          </svg>
        );

      case 'cube':
        return (
          <svg width="220" height="165" viewBox="0 0 220 165" role="img" aria-label="مكعب موضح طول حرفه">
            <polygon points="65,60 135,60 135,130 65,130" fill="#e6f9f4" stroke="#0f766e" strokeWidth="2.8" />
            <polygon points="65,60 100,32 170,32 135,60" fill="#ccfbf1" stroke="#0f766e" strokeWidth="2.6" />
            <polygon points="135,60 170,32 170,102 135,130" fill="#99f6e4" stroke="#0f766e" strokeWidth="2.6" />
            <text x="100" y="150" fontFamily="Cairo, sans-serif" fontSize="14" fontWeight="800" fill="#ea580c" textAnchor="middle">
              طول الحرف = {diagram.sideLabel}
            </text>
          </svg>
        );

      case 'straight-angle':
        return (
          <svg width="270" height="140" viewBox="0 0 270 140" role="img" aria-label="زاويتان متجاورتان على مستقيم واحد">
            <line x1="25" y1="108" x2="245" y2="108" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="135" y1="108" x2="180" y2="30" stroke="#0d9488" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M 105 108 A 30 30 0 0 1 150 82" fill="rgba(13,148,136,0.18)" stroke="#0d9488" strokeWidth="2" />
            <path d="M 150 82 A 30 30 0 0 1 165 108" fill="rgba(249,115,22,0.22)" stroke="#f97316" strokeWidth="2" />
            <text x="92" y="74" fontFamily="Cairo, sans-serif" fontSize="15" fontWeight="800" fill="#0f766e" textAnchor="middle">
              {diagram.leftAngle}
            </text>
            <text x="188" y="92" fontFamily="Cairo, sans-serif" fontSize="16" fontWeight="900" fill="#ea580c" textAnchor="middle">
              {diagram.rightAngle}
            </text>
          </svg>
        );

      case 'inscribed-circle':
        return (
          <svg width="220" height="175" viewBox="0 0 220 175" role="img" aria-label="مربع وبداخله دائرة تمس أضلاعه">
            <rect x="52" y="20" width="116" height="116" fill="#fdba74" fillOpacity="0.65" stroke="#0f766e" strokeWidth="3" />
            <circle cx="110" cy="78" r="58" fill="#ffffff" stroke="#0d9488" strokeWidth="2.8" />
            <line x1="52" y1="78" x2="168" y2="78" stroke="#ea580c" strokeWidth="2" strokeDasharray="4 4" />
            <text x="110" y="158" fontFamily="Cairo, sans-serif" fontSize="14" fontWeight="800" fill="#0f172a" textAnchor="middle">
              طول ضلع المربع = {diagram.sideLabel}
            </text>
          </svg>
        );

      case 'bar-chart': {
        const bars = diagram.bars || [];
        const maxVal = Math.max(...bars.map((b) => b.value), 10);
        const colors = ['#0d9488', '#f97316', '#0ea5e9', '#eab308'];
        return (
          <svg width="310" height="190" viewBox="0 0 310 190" role="img" aria-label={diagram.title || 'رسم بياني بالأعمدة'}>
            <text x="155" y="20" fontFamily="Cairo, sans-serif" fontSize="14" fontWeight="800" fill="#0f172a" textAnchor="middle">
              {diagram.title}
            </text>
            <line x1="30" y1="150" x2="285" y2="150" stroke="#94a3b8" strokeWidth="2" />
            {bars.map((bar, idx) => {
              const barH = Math.round((bar.value / maxVal) * 95);
              const x = 48 + idx * 58;
              const y = 150 - barH;
              return (
                <g key={bar.label}>
                  <rect x={x} y={y} width="38" height={barH} rx="6" fill={colors[idx % colors.length]} />
                  <text x={x + 19} y={y - 6} fontFamily="Cairo, sans-serif" fontSize="12" fontWeight="800" fill="#0f172a" textAnchor="middle">
                    {bar.display}
                  </text>
                  <text x={x + 19} y="170" fontFamily="Cairo, sans-serif" fontSize="12" fontWeight="700" fill="#334155" textAnchor="middle">
                    {bar.label}
                  </text>
                </g>
              );
            })}
          </svg>
        );
      }

      case 'line-chart': {
        const pts = diagram.points || [];
        const minV = Math.min(...pts.map((p) => p.value), 50) - 10;
        const maxV = Math.max(...pts.map((p) => p.value), 100);
        const coords = pts.map((p, idx) => {
          const x = 52 + idx * 68;
          const y = 140 - ((p.value - minV) / Math.max(maxV - minV, 1)) * 88;
          return { ...p, x, y };
        });
        const pathData = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
        return (
          <svg width="310" height="190" viewBox="0 0 310 190" role="img" aria-label={diagram.title || 'رسم بياني خطي'}>
            <text x="155" y="20" fontFamily="Cairo, sans-serif" fontSize="14" fontWeight="800" fill="#0f172a" textAnchor="middle">
              {diagram.title}
            </text>
            <line x1="30" y1="150" x2="285" y2="150" stroke="#94a3b8" strokeWidth="2" />
            <path d={pathData} fill="none" stroke="#0d9488" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            {coords.map((c) => (
              <g key={c.label}>
                <circle cx={c.x} cy={c.y} r="6" fill="#f97316" stroke="#ffffff" strokeWidth="2" />
                <text x={c.x} y={c.y - 12} fontFamily="Cairo, sans-serif" fontSize="12" fontWeight="800" fill="#0f172a" textAnchor="middle">
                  {c.display}
                </text>
                <text x={c.x} y="170" fontFamily="Cairo, sans-serif" fontSize="12" fontWeight="700" fill="#334155" textAnchor="middle">
                  {c.label}
                </text>
              </g>
            ))}
          </svg>
        );
      }

      default:
        return null;
    }
  };

  return <div className="diagram-frame">{renderInner()}</div>;
}
