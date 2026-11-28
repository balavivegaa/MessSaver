/* ==========================================================================
   MessSaver — Lightweight Responsive SVG Charts
   ========================================================================== */

window.MessCharts = {
  /**
   * Renders a grouped bar chart comparing Expected Demand vs Traditional Prep
   * or Waste vs Food Saved across 7 days.
   */
  renderWeeklyBarChart(data, mode = 'demand') {
    const width = 640;
    const height = 260;
    const padL = 44;
    const padR = 16;
    const padT = 24;
    const padB = 38;
    const chartW = width - padL - padR;
    const chartH = height - padT - padB;

    const maxVal = mode === 'demand'
      ? Math.max(...data.map((d) => Math.max(d.expected, d.traditional)), 450)
      : Math.max(...data.map((d) => Math.max(d.wasteKg, d.savedKg)), 70);

    const groupW = chartW / data.length;
    const barW = Math.min(20, groupW * 0.28);

    const gridLines = [0, 0.25, 0.5, 0.75, 1].map((frac) => {
      const y = padT + chartH * (1 - frac);
      const val = Math.round(maxVal * frac);
      return `
        <line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="#E2E8DF" stroke-dasharray="3 3" />
        <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10" fill="#64748B">${val}</text>
      `;
    }).join('');

    const bars = data.map((d, i) => {
      const cx = padL + groupW * i + groupW / 2;
      const v1 = mode === 'demand' ? d.traditional : d.wasteKg;
      const v2 = mode === 'demand' ? d.expected : d.savedKg;

      const h1 = (v1 / maxVal) * chartH;
      const h2 = (v2 / maxVal) * chartH;

      const c1 = mode === 'demand' ? '#CBD5E1' : '#F59E0B';
      const c2 = mode === 'demand' ? '#166534' : '#22C55E';

      const y1 = padT + chartH - h1;
      const y2 = padT + chartH - h2;

      return `
        <g>
          <rect x="${cx - barW - 2}" y="${y1}" width="${barW}" height="${h1}" rx="4" fill="${c1}">
            <title>${d.day}: ${v1}</title>
          </rect>
          <rect x="${cx + 2}" y="${y2}" width="${barW}" height="${h2}" rx="4" fill="${c2}">
            <title>${d.day}: ${v2}</title>
          </rect>
          <text x="${cx}" y="${height - 14}" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">${d.day}</text>
        </g>
      `;
    }).join('');

    const legend1 = mode === 'demand' ? 'Traditional Capacity (420)' : 'Leftover Waste (kg)';
    const legend2 = mode === 'demand' ? 'Predicted Vote Demand' : 'Food Saved (kg)';
    const color1 = mode === 'demand' ? '#CBD5E1' : '#F59E0B';
    const color2 = mode === 'demand' ? '#166534' : '#22C55E';

    return `
      <svg viewBox="0 0 ${width} ${height}" class="chart-svg" role="img" aria-label="Weekly analytics chart">
        ${gridLines}
        ${bars}
        <g transform="translate(${padL}, 6)">
          <rect x="0" y="0" width="10" height="10" rx="2" fill="${color1}"/>
          <text x="15" y="9" font-size="10.5" fill="#475569">${legend1}</text>
          <rect x="175" y="0" width="10" height="10" rx="2" fill="${color2}"/>
          <text x="190" y="9" font-size="10.5" fill="#166534" font-weight="600">${legend2}</text>
        </g>
      </svg>
    `;
  },

  /**
   * Renders a clean circular donut ring gauge for participation or efficiency.
   */
  renderDonutGauge(percent, label, sublabel, color = '#22C55E') {
    const safePct = Math.max(0, Math.min(100, Math.round(percent)));
    const r = 52;
    const circ = 2 * Math.PI * r;
    const offset = circ - (safePct / 100) * circ;

    return `
      <svg viewBox="0 0 140 140" width="136" height="136" role="img" aria-label="${label}: ${safePct}%">
        <circle cx="70" cy="70" r="${r}" fill="none" stroke="#E2E8DF" stroke-width="12" />
        <circle
          cx="70" cy="70" r="${r}" fill="none"
          stroke="${color}" stroke-width="12" stroke-linecap="round"
          stroke-dasharray="${circ}" stroke-dashoffset="${offset}"
          transform="rotate(-90 70 70)"
        />
        <text x="70" y="68" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="22" font-weight="800" fill="#0F2417">${safePct}%</text>
        <text x="70" y="86" text-anchor="middle" font-size="10" font-weight="600" fill="#64748B">${sublabel}</text>
      </svg>
    `;
  }
};
