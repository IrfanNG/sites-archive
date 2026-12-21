/* ESOK — Risograph Halftone 3D Illustration Library (pure inline SVG + multi-density halftone patterns) */
(function () {
  const DEFS = `
    <defs>
      <pattern id="ht-fine" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(42)">
        <circle cx="3" cy="3" r="1.05" fill="#06271f"/>
      </pattern>
      <pattern id="ht-mid" width="6.5" height="6.5" patternUnits="userSpaceOnUse" patternTransform="rotate(42)">
        <circle cx="3.25" cy="3.25" r="1.75" fill="#06271f"/>
      </pattern>
      <pattern id="ht-heavy" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(42)">
        <circle cx="3.5" cy="3.5" r="2.55" fill="#06271f"/>
      </pattern>
      <pattern id="ht-dense" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(42)">
        <circle cx="3" cy="3" r="2.55" fill="#06271f"/>
      </pattern>
      <pattern id="ht-inv" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(42)">
        <circle cx="3.5" cy="3.5" r="2.1" fill="#f4f5ed"/>
      </pattern>
      <pattern id="chk-lav" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(-14)">
        <rect width="24" height="24" fill="#c8b1ff"/>
        <rect width="12" height="12" fill="#06271f"/>
        <rect x="12" y="12" width="12" height="12" fill="#06271f"/>
      </pattern>
      <pattern id="chk-lime" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(-10)">
        <rect width="24" height="24" fill="#c6fe3c"/>
        <rect width="12" height="12" fill="#06271f"/>
        <rect x="12" y="12" width="12" height="12" fill="#06271f"/>
      </pattern>
      <pattern id="chk-orange" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-16)">
        <rect width="22" height="22" fill="#f05a28"/>
        <rect width="11" height="11" fill="#06271f"/>
        <rect x="11" y="11" width="11" height="11" fill="#06271f"/>
      </pattern>
      <pattern id="chk-blue" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
        <rect width="22" height="22" fill="#a7d6f2"/>
        <rect width="11" height="11" fill="#06271f"/>
        <rect x="11" y="11" width="11" height="11" fill="#06271f"/>
      </pattern>
    </defs>`;

  const ART = {
    /* 1. Five Reasons — Starburst Checkmark */
    check: `<svg viewBox="0 0 300 280" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(24,8)">
        <path d="M132 10c11-12 29-12 40 0l8 9c8 9 20 12 31 8l12-4c15-5 30 5 32 21l2 12c2 11 10 21 21 24l12 3c15 5 22 21 15 35l-6 11c-5 10-4 23 3 32l8 10c10 12 7 30-7 39l-10 6c-10 6-16 17-16 29v12c0 16-14 28-30 25l-12-2c-11-2-23 3-29 12l-7 10c-9 13-28 14-39 3l-9-8c-9-8-21-10-32-5l-11 5c-14 7-31-1-35-17l-3-12c-3-11-12-19-23-21l-12-2c-16-3-25-18-19-33l4-11c4-11 2-23-6-31l-9-9c-11-11-10-29 3-39l9-8c9-7 14-18 12-30l-2-12c-2-16 10-30 26-29l12 1c11 1 22-5 27-15l6-11c7-14 25-18 37-8z" fill="#06271f" transform="translate(0,12)"/>
        <path d="M132 10c11-12 29-12 40 0l8 9c8 9 20 12 31 8l12-4c15-5 30 5 32 21l2 12c2 11 10 21 21 24l12 3c15 5 22 21 15 35l-6 11c-5 10-4 23 3 32l8 10c10 12 7 30-7 39l-10 6c-10 6-16 17-16 29v12c0 16-14 28-30 25l-12-2c-11-2-23 3-29 12l-7 10c-9 13-28 14-39 3l-9-8c-9-8-21-10-32-5l-11 5c-14 7-31-1-35-17l-3-12c-3-11-12-19-23-21l-12-2c-16-3-25-18-19-33l4-11c4-11 2-23-6-31l-9-9c-11-11-10-29 3-39l9-8c9-7 14-18 12-30l-2-12c-2-16 10-30 26-29l12 1c11 1 22-5 27-15l6-11c7-14 25-18 37-8z" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <path d="M132 10c11-12 29-12 40 0l8 9c8 9 20 12 31 8l12-4c15-5 30 5 32 21l2 12c2 11 10 21 21 24l12 3c15 5 22 21 15 35l-6 11c-5 10-4 23 3 32l8 10c10 12 7 30-7 39l-10 6c-10 6-16 17-16 29v12c0 16-14 28-30 25l-12-2c-11-2-23 3-29 12l-7 10c-9 13-28 14-39 3l-9-8c-9-8-21-10-32-5l-11 5c-14 7-31-1-35-17l-3-12c-3-11-12-19-23-21l-12-2c-16-3-25-18-19-33l4-11c4-11 2-23-6-31l-9-9c-11-11-10-29 3-39l9-8c9-7 14-18 12-30l-2-12c-2-16 10-30 26-29l12 1c11 1 22-5 27-15l6-11c7-14 25-18 37-8z" fill="url(#ht-heavy)"/>
        <circle cx="148" cy="140" r="88" fill="url(#ht-mid)"/>
        <path d="M58 228c32 18 118 28 178-8l-8 30c-40 24-115 26-162-2z" fill="url(#chk-blue)"/>
        <path d="M100 138l30 30 68-70" stroke="#06271f" stroke-width="34" stroke-linecap="round" stroke-linejoin="round" transform="translate(4,6)"/>
        <path d="M100 138l30 30 68-70" stroke="#f4f5ed" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </svg>`,

    /* 2. Five Reasons — Lightning Bolt */
    bolt: `<svg viewBox="0 0 260 250" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(12,-14)">
        <path d="M148 12L46 122l56 14-56 96 154-120-58-16L218 12z" fill="#f4f5ed"/>
        <path d="M148 12L46 122l56 14-56 96 154-120-58-16L218 12z" fill="url(#ht-mid)"/>
        <path d="M148 12L66 116l52 14-44 82 112-98-52-16L200 12z" fill="#f4f5ed" opacity=".68"/>
        <path d="M148 12L46 122l56 14-56 96 154-120-58-16L218 12z" fill="url(#ht-fine)"/>
        <path d="M62 204l-32 34c-5 5 1 13 8 10l46-18z" fill="#c6fe3c"/>
        <path d="M148 12L46 122l56 14-56 96 154-120-58-16L218 12z" stroke="#06271f" stroke-width="4" stroke-linejoin="round"/>
      </g>
    </svg>`,

    /* 3. Five Reasons — Flip Calendar */
    calendar: `<svg viewBox="0 0 240 220" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(8,-10) rotate(-14 115 110)">
        <rect x="24" y="34" width="166" height="148" rx="18" fill="#06271f" transform="translate(6,10)"/>
        <rect x="24" y="34" width="166" height="148" rx="18" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <rect x="24" y="34" width="166" height="148" rx="18" fill="url(#ht-mid)"/>
        <path d="M24 94h166l-18 82c-2 8-9 12-18 12H36l-12-94z" fill="#f4f5ed" stroke="#06271f" stroke-width="3.5"/>
        <path d="M24 94h166l-18 82c-2 8-9 12-18 12H36l-12-94z" fill="url(#ht-fine)"/>
        <path d="M40 30v26M88 30v26M136 30v26M174 30v26" stroke="#06271f" stroke-width="8" stroke-linecap="round"/>
        <rect x="26" y="166" width="150" height="22" rx="4" fill="url(#chk-orange)"/>
      </g>
    </svg>`,

    /* 4. Five Reasons — Notification Bell */
    bell: `<svg viewBox="0 0 240 220" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(6,-14) rotate(-8 120 110)">
        <path d="M52 152c0-66 24-112 68-112s68 46 68 112l16 20H36l16-20z" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <path d="M52 152c0-66 24-112 68-112s68 46 68 112l16 20H36l16-20z" fill="url(#ht-heavy)"/>
        <path d="M72 152c0-52 16-94 48-98 20 2 34 38 38 98z" fill="#f4f5ed" opacity=".55"/>
        <path d="M38 172h164v18c-44 12-120 12-164 0z" fill="url(#chk-orange)" stroke="#06271f" stroke-width="3"/>
        <circle cx="164" cy="76" r="44" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <circle cx="164" cy="76" r="34" fill="url(#ht-fine)" stroke="#06271f" stroke-width="3"/>
        <rect x="159" y="54" width="10" height="26" rx="5" fill="#06271f"/>
        <circle cx="164" cy="94" r="5.5" fill="#06271f"/>
      </g>
    </svg>`,

    /* 5. Five Reasons — Trophy & Star */
    trophy: `<svg viewBox="0 0 250 220" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(8,-6)">
        <path d="M62 32c-26 2-36 22-30 46 6 22 22 36 44 38" stroke="#06271f" stroke-width="11" stroke-linecap="round"/>
        <path d="M62 32c-26 2-36 22-30 46 6 22 22 36 44 38" stroke="#f4f5ed" stroke-width="5" stroke-linecap="round"/>
        <path d="M186 32c26 2 36 22 30 46-6 22-22 36-44 38" stroke="#06271f" stroke-width="11" stroke-linecap="round"/>
        <path d="M186 32c26 2 36 22 30 46-6 22-22 36-44 38" stroke="#f4f5ed" stroke-width="5" stroke-linecap="round"/>
        <path d="M60 18h128l-14 82c-6 30-26 48-50 48s-44-18-50-48L60 18z" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <path d="M60 18h128l-14 82c-6 30-26 48-50 48s-44-18-50-48L60 18z" fill="url(#ht-heavy)"/>
        <path d="M84 22h34l-8 112c-12-6-20-20-24-40z" fill="#f4f5ed" opacity=".75"/>
        <rect x="112" y="144" width="24" height="30" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <rect x="112" y="144" width="24" height="30" fill="url(#ht-mid)"/>
        <rect x="74" y="170" width="100" height="22" rx="6" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <rect x="34" y="186" width="182" height="22" rx="6" fill="url(#chk-lime)"/>
        <path d="M58 124l9 18 20 3-14 14 3 20-18-9-18 9 3-20-14-14 20-3z" fill="#f4f5ed" stroke="#06271f" stroke-width="3.5"/>
        <path d="M58 124l9 18 20 3-14 14 3 20-18-9-18 9 3-20-14-14 20-3z" fill="url(#ht-fine)"/>
      </g>
    </svg>`,

    /* 6. Full Cost — Calculator (default) */
    calc: `<svg viewBox="0 0 420 420" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(26,22) rotate(10 184 184)">
        <rect x="36" y="28" width="296" height="320" rx="66" fill="#06271f" transform="translate(-8,14)"/>
        <rect x="36" y="28" width="296" height="320" rx="66" fill="#f4f5ed" stroke="#06271f" stroke-width="5"/>
        <rect x="36" y="28" width="296" height="320" rx="66" fill="url(#ht-mid)"/>
        <rect x="52" y="44" width="264" height="288" rx="52" fill="#f4f5ed" opacity=".45" stroke="#06271f" stroke-width="3"/>
        <rect x="66" y="58" width="110" height="114" rx="28" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <rect x="66" y="58" width="110" height="114" rx="28" fill="url(#ht-heavy)"/>
        <path d="M121 86v58M92 115h58" stroke="#f4f5ed" stroke-width="20" stroke-linecap="round"/>
        <rect x="192" y="58" width="110" height="114" rx="28" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <rect x="192" y="58" width="110" height="114" rx="28" fill="url(#ht-heavy)"/>
        <path d="M218 115h58" stroke="#f4f5ed" stroke-width="20" stroke-linecap="round"/>
        <rect x="66" y="188" width="110" height="114" rx="28" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <rect x="66" y="188" width="110" height="114" rx="28" fill="url(#ht-heavy)"/>
        <path d="M100 224l42 42M142 224l-42 42" stroke="#f4f5ed" stroke-width="19" stroke-linecap="round"/>
        <rect x="192" y="188" width="110" height="114" rx="28" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <rect x="192" y="188" width="110" height="114" rx="28" fill="url(#ht-fine)"/>
        <path d="M218 232h58M218 260h58" stroke="#06271f" stroke-width="16" stroke-linecap="round"/>
        <path d="M62 332l18-8 24 6 24-9 26 8 28-8 26 7 28-8 28 7 24-6 18 12c-16 20-40 28-64 28H116c-22 0-40-10-54-29z" fill="url(#chk-lav)"/>
      </g>
    </svg>`,

    /* 7. Full Cost — Brand Coin with Torn Receipt */
    coin: `<svg viewBox="0 0 420 420" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(18,16)">
        <circle cx="186" cy="194" r="168" fill="#06271f"/>
        <circle cx="196" cy="190" r="168" fill="#f4f5ed" stroke="#06271f" stroke-width="5"/>
        <circle cx="196" cy="190" r="168" fill="url(#ht-heavy)"/>
        <circle cx="204" cy="190" r="144" fill="#f4f5ed" stroke="#06271f" stroke-width="4" stroke-dasharray="10 8"/>
        <circle cx="204" cy="190" r="126" fill="url(#ht-fine)"/>
        <path d="M142 156l32-12v96l-32 12zM182 140l32-12v96l-32 12zM222 124l32-12v96l-32 12z" fill="#f4f5ed" stroke="#06271f" stroke-width="4.5" stroke-linejoin="round"/>
        <defs><clipPath id="coin-receipt-clip"><path d="M278 66l38 22c38 40 50 96 42 152l-18 54-56 44-52 8 22-48-10-34 26-44-12-38 24-48-14-36z"/></clipPath></defs>
        <path d="M278 66l38 22c38 40 50 96 42 152l-18 54-56 44-52 8 22-48-10-34 26-44-12-38 24-48-14-36z" fill="#f4f5ed" stroke="#06271f" stroke-width="2.5"/>
        <g clip-path="url(#coin-receipt-clip)" font-family="Inter,sans-serif" font-size="10.5" fill="#415850" font-weight="500">
          <text x="282" y="138">Bajet bulanan</text>
          <text x="278" y="156">Had kredit</text>
          <text x="274" y="174">Deposit DuitNow</text>
          <text x="268" y="192">Akaun berakhir</text>
          <text x="264" y="210">Tersedia hari ini</text>
          <text x="256" y="242">Disimpan kini</text>
          <text x="252" y="260">Gaji 25hb</text>
          <text x="248" y="286">Caj lewat RM0</text>
        </g>
        <path d="M118 338h188l-16 18c-48 16-112 16-156 0z" fill="url(#chk-lime)"/>
      </g>
    </svg>`,

    /* 8. Full Cost — Cash Stack / DuitNow */
    cash: `<svg viewBox="0 0 420 420" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(22,36) rotate(-10 185 170)">
        <rect x="44" y="124" width="286" height="176" rx="22" fill="#06271f"/>
        <rect x="48" y="102" width="286" height="176" rx="22" fill="#f4f5ed" stroke="#06271f" stroke-width="4.5"/>
        <rect x="48" y="102" width="286" height="176" rx="22" fill="url(#ht-heavy)"/>
        <rect x="34" y="64" width="286" height="176" rx="22" fill="#f4f5ed" stroke="#06271f" stroke-width="4.5"/>
        <rect x="34" y="64" width="286" height="176" rx="22" fill="url(#ht-mid)"/>
        <rect x="52" y="82" width="250" height="140" rx="14" fill="#f4f5ed" stroke="#06271f" stroke-width="3.5"/>
        <rect x="52" y="82" width="250" height="140" rx="14" fill="url(#ht-fine)"/>
        <circle cx="177" cy="152" r="46" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <text x="177" y="164" text-anchor="middle" font-family="Plus Jakarta Sans,Inter,sans-serif" font-weight="800" font-size="34" fill="#06271f">RM</text>
        <rect x="148" y="60" width="58" height="224" rx="6" fill="url(#chk-lime)" stroke="#06271f" stroke-width="3.5"/>
      </g>
    </svg>`,

    /* 9. Full Cost — Due Date Calendar */
    duecal: `<svg viewBox="0 0 420 420" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(28,28) rotate(-8 180 180)">
        <rect x="40" y="54" width="280" height="276" rx="34" fill="#06271f" transform="translate(-8,14)"/>
        <rect x="40" y="54" width="280" height="276" rx="34" fill="#f4f5ed" stroke="#06271f" stroke-width="5"/>
        <rect x="40" y="54" width="280" height="276" rx="34" fill="url(#ht-mid)"/>
        <rect x="40" y="54" width="280" height="84" rx="34" fill="#06271f"/>
        <rect x="64" y="156" width="232" height="148" rx="20" fill="#f4f5ed" stroke="#06271f" stroke-width="3.5"/>
        <text x="180" y="246" text-anchor="middle" font-family="Plus Jakarta Sans,Inter,sans-serif" font-weight="800" font-size="88" fill="#06271f">25</text>
        <text x="180" y="282" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="22" letter-spacing="3" fill="#06271f">JANUARI</text>
        <path d="M104 34v40M180 34v40M256 34v40" stroke="#c6fe3c" stroke-width="14" stroke-linecap="round"/>
        <path d="M62 322h236l-10 20H72z" fill="url(#chk-orange)"/>
      </g>
    </svg>`,

    /* 10. Full Cost — Zero Shield */
    shield0: `<svg viewBox="0 0 420 420" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(24,20) rotate(6 186 186)">
        <path d="M186 24l138 48v104c0 92-58 158-138 192C106 334 48 268 48 176V72z" fill="#06271f" transform="translate(-10,12)"/>
        <path d="M186 24l138 48v104c0 92-58 158-138 192C106 334 48 268 48 176V72z" fill="#f4f5ed" stroke="#06271f" stroke-width="5"/>
        <path d="M186 24l138 48v104c0 92-58 158-138 192C106 334 48 268 48 176V72z" fill="url(#ht-heavy)"/>
        <path d="M186 58l104 36v82c0 70-42 122-104 150-62-28-104-80-104-150V94z" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <text x="186" y="218" text-anchor="middle" font-family="Plus Jakarta Sans,Inter,sans-serif" font-weight="800" font-size="82" fill="#06271f">RM0</text>
        <path d="M104 308l82 38 82-38-18 30-64 30-64-30z" fill="url(#chk-blue)"/>
      </g>
    </svg>`,

    /* 11. Orbiting Coin (3 variants with different checkered strips) */
    orbitOrange: `<svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="86" cy="92" r="76" fill="#06271f"/>
      <circle cx="92" cy="88" r="76" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
      <circle cx="92" cy="88" r="76" fill="url(#ht-mid)"/>
      <circle cx="96" cy="88" r="62" fill="#f4f5ed" stroke="#06271f" stroke-width="3" stroke-dasharray="6 5"/>
      <circle cx="96" cy="88" r="56" fill="url(#ht-fine)"/>
      <path d="M68 72l14-6v46l-14 6zM86 64l14-6v46l-14 6zM104 56l14-6v46l-14 6z" fill="#f4f5ed" stroke="#06271f" stroke-width="3"/>
      <path d="M40 144h104c-14 14-32 22-52 22s-38-8-52-22z" fill="url(#chk-orange)"/>
    </svg>`,

    orbitLime: `<svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="86" cy="92" r="76" fill="#06271f"/>
      <circle cx="92" cy="88" r="76" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
      <circle cx="92" cy="88" r="76" fill="url(#ht-heavy)"/>
      <circle cx="96" cy="88" r="62" fill="#f4f5ed" stroke="#06271f" stroke-width="3" stroke-dasharray="6 5"/>
      <path d="M68 72l14-6v46l-14 6zM86 64l14-6v46l-14 6zM104 56l14-6v46l-14 6z" fill="#f4f5ed" stroke="#06271f" stroke-width="3"/>
      <path d="M40 144h104c-14 14-32 22-52 22s-38-8-52-22z" fill="url(#chk-lime)"/>
    </svg>`,

    orbitBlue: `<svg viewBox="0 0 180 210" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="86" cy="108" rx="64" ry="86" fill="#06271f"/>
      <ellipse cx="94" cy="102" rx="64" ry="86" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
      <ellipse cx="94" cy="102" rx="64" ry="86" fill="url(#ht-heavy)"/>
      <ellipse cx="98" cy="102" rx="48" ry="68" fill="#f4f5ed" stroke="#06271f" stroke-width="3" stroke-dasharray="6 5"/>
      <ellipse cx="98" cy="102" rx="44" ry="62" fill="url(#ht-fine)"/>
      <path d="M76 80l12-6v52l-12 6zM92 72l12-6v52l-12 6zM108 64l12-6v52l-12 6z" fill="#f4f5ed" stroke="#06271f" stroke-width="3"/>
      <path d="M44 166h100c-12 16-30 26-50 26s-38-10-50-26z" fill="url(#chk-blue)"/>
    </svg>`,

    /* 12. Small Tools — Hand Catching Coins */
    handCoins: `<svg viewBox="0 0 320 220" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g>
        <ellipse cx="164" cy="24" rx="22" ry="14" fill="#f4f5ed" stroke="#06271f" stroke-width="3.5"/>
        <ellipse cx="164" cy="24" rx="22" ry="14" fill="url(#ht-mid)"/>
        <ellipse cx="152" cy="56" rx="18" ry="22" transform="rotate(-24 152 56)" fill="#f4f5ed" stroke="#06271f" stroke-width="3.5"/>
        <ellipse cx="152" cy="56" rx="18" ry="22" transform="rotate(-24 152 56)" fill="url(#ht-fine)"/>
        <ellipse cx="192" cy="70" rx="16" ry="14" fill="#f4f5ed" stroke="#06271f" stroke-width="3.5"/>
        <ellipse cx="186" cy="104" rx="20" ry="18" fill="#f4f5ed" stroke="#06271f" stroke-width="3.5"/>
        <ellipse cx="186" cy="104" rx="20" ry="18" fill="url(#ht-heavy)"/>
        <path d="M316 142l-74 8c-26 2-52-20-76-18-12 1-14 14-2 18l28 8-68-4c-12-1-16 12-4 16l44 8-34 4c-10 2-8 14 4 16l68 8c36 4 70-12 114-14z" fill="#f4f5ed" stroke="#06271f" stroke-width="4" stroke-linejoin="round"/>
        <path d="M316 142l-74 8c-26 2-52-20-76-18-12 1-14 14-2 18l28 8-68-4c-12-1-16 12-4 16l44 8-34 4c-10 2-8 14 4 16l68 8c36 4 70-12 114-14z" fill="url(#ht-mid)"/>
      </g>
    </svg>`,

    /* 13. Small Tools — Giant Score Coin/Dial */
    scoreDial: `<svg viewBox="0 0 320 220" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="194" cy="96" r="106" fill="#06271f"/>
      <circle cx="204" cy="92" r="106" fill="#f4f5ed" stroke="#06271f" stroke-width="4.5"/>
      <circle cx="204" cy="92" r="106" fill="url(#ht-heavy)"/>
      <circle cx="206" cy="92" r="78" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
      <circle cx="206" cy="92" r="78" fill="url(#ht-mid)"/>
      <path d="M174 114a44 44 0 1 1 64 0" stroke="#06271f" stroke-width="14" stroke-linecap="round"/>
      <path d="M206 96l28-34" stroke="#06271f" stroke-width="10" stroke-linecap="round"/>
      <circle cx="206" cy="96" r="12" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
    </svg>`,

    /* 14. Small Tools — Stacked Coins */
    coinStack: `<svg viewBox="0 0 320 220" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(8,10)">
        <ellipse cx="122" cy="144" rx="44" ry="62" transform="rotate(-18 122 144)" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <ellipse cx="122" cy="144" rx="44" ry="62" transform="rotate(-18 122 144)" fill="url(#ht-heavy)"/>
        <ellipse cx="152" cy="130" rx="46" ry="64" transform="rotate(-18 152 130)" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <ellipse cx="152" cy="130" rx="46" ry="64" transform="rotate(-18 152 130)" fill="url(#ht-mid)"/>
        <ellipse cx="182" cy="116" rx="46" ry="64" transform="rotate(-18 182 116)" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <ellipse cx="182" cy="116" rx="46" ry="64" transform="rotate(-18 182 116)" fill="url(#ht-heavy)"/>
        <ellipse cx="212" cy="102" rx="46" ry="64" transform="rotate(-18 212 102)" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <ellipse cx="212" cy="102" rx="46" ry="64" transform="rotate(-18 212 102)" fill="url(#ht-mid)"/>
        <ellipse cx="244" cy="88" rx="48" ry="66" transform="rotate(-18 244 88)" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <ellipse cx="244" cy="88" rx="48" ry="66" transform="rotate(-18 244 88)" fill="url(#ht-heavy)"/>
        <ellipse cx="276" cy="76" rx="48" ry="66" transform="rotate(-18 276 76)" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <ellipse cx="276" cy="76" rx="48" ry="66" transform="rotate(-18 276 76)" fill="url(#ht-fine)"/>
      </g>
    </svg>`,

    /* 15. How It Works Hero Left — Map Pin */
    pin: `<svg viewBox="0 0 260 290" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(8,10)">
        <path d="M18 212l44-34h142l32 34-18 52H10z" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <path d="M18 212l44-34h142l32 34-18 52H10z" fill="url(#ht-mid)"/>
        <path d="M10 242h212l-6 26-84 10L6 264z" fill="url(#chk-lav)"/>
        <path d="M128 218c-38-58-68-98-68-136a68 68 0 1 1 136 0c0 38-30 78-68 136z" fill="#06271f" transform="translate(-8,6)"/>
        <path d="M128 218c-38-58-68-98-68-136a68 68 0 1 1 136 0c0 38-30 78-68 136z" fill="#f4f5ed" stroke="#06271f" stroke-width="4.5"/>
        <path d="M128 218c-38-58-68-98-68-136a68 68 0 1 1 136 0c0 38-30 78-68 136z" fill="url(#ht-heavy)"/>
        <circle cx="132" cy="82" r="24" fill="#c6fe3c" stroke="#06271f" stroke-width="4"/>
      </g>
    </svg>`,

    /* 16. How It Works Hero Right — Multi-Direction Signpost */
    signpost: `<svg viewBox="0 0 260 290" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(18,12)">
        <rect x="92" y="24" width="24" height="248" rx="8" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <rect x="92" y="24" width="24" height="248" rx="8" fill="url(#ht-heavy)"/>
        <circle cx="104" cy="22" r="14" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <path d="M22 48h128l22 24-22 24H22l-18-24z" transform="rotate(8 100 72)" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <path d="M22 48h128l22 24-22 24H22l-18-24z" transform="rotate(8 100 72)" fill="url(#ht-mid)"/>
        <path d="M108 106h126l22 24-22 24H108z" transform="rotate(-6 170 130)" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <path d="M108 106h126l22 24-22 24H108z" transform="rotate(-6 170 130)" fill="url(#ht-fine)"/>
        <path d="M104 176h128l20 24-20 24H104z" transform="rotate(4 166 200)" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <path d="M104 176h128l20 24-20 24H104z" transform="rotate(4 166 200)" fill="url(#ht-mid)"/>
        <rect x="88" y="250" width="32" height="22" fill="url(#chk-blue)"/>
      </g>
    </svg>`,

    /* 17. More than a number — Magnifying Glass */
    mag: `<svg viewBox="0 0 240 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(18,-10)">
        <path d="M126 116l58 64c6 7 18 6 24-2 6-8 4-18-2-24l-58-64z" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <path d="M126 116l58 64c6 7 18 6 24-2 6-8 4-18-2-24l-58-64z" fill="url(#ht-heavy)"/>
        <circle cx="88" cy="76" r="64" fill="#06271f" transform="translate(-5,7)"/>
        <circle cx="88" cy="76" r="64" fill="#f4f5ed" stroke="#06271f" stroke-width="4.5"/>
        <circle cx="88" cy="76" r="64" fill="url(#ht-heavy)"/>
        <circle cx="92" cy="74" r="46" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <circle cx="92" cy="74" r="46" fill="url(#ht-fine)"/>
        <path d="M64 60c10-16 28-22 44-16" stroke="#f4f5ed" stroke-width="9" stroke-linecap="round"/>
      </g>
    </svg>`,

    /* 18. More than a number — Checklist & Pen */
    checklist: `<svg viewBox="0 0 240 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(26,-8)">
        <path d="M44 26l110-20 34 152-110 26z" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <path d="M44 26l110-20 34 152-110 26z" fill="url(#ht-mid)"/>
        <path d="M66 54l58-10M74 84l58-10M82 114l58-10M90 144l46-8" stroke="#06271f" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M174 8l28 16-54 102-32 18 6-36z" fill="#f4f5ed" stroke="#06271f" stroke-width="4" stroke-linejoin="round"/>
        <path d="M174 8l28 16-54 102-32 18 6-36z" fill="url(#ht-heavy)"/>
        <path d="M72 174h62l-6 18H78z" fill="url(#chk-lav)"/>
      </g>
    </svg>`,

    /* 19. More than a number — Ascending Bar Chart */
    bars: `<svg viewBox="0 0 240 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(18,-6)">
        <rect x="26" y="106" width="44" height="62" rx="6" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <rect x="26" y="106" width="44" height="62" rx="6" fill="url(#ht-mid)"/>
        <rect x="82" y="64" width="44" height="104" rx="6" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <rect x="82" y="64" width="44" height="104" rx="6" fill="url(#ht-heavy)"/>
        <path d="M138 42h-16l38-34 38 34h-16v126h-44z" fill="#f4f5ed" stroke="#06271f" stroke-width="4" stroke-linejoin="round"/>
        <path d="M138 42h-16l38-34 38 34h-16v126h-44z" fill="url(#ht-mid)"/>
        <rect x="18" y="164" width="174" height="22" rx="8" fill="url(#chk-orange)"/>
      </g>
    </svg>`,

    /* 20. Step 1 — Smartphone & Wrapping Arrows */
    step1: `<svg viewBox="0 0 240 220" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(6,-14)">
        <rect x="34" y="14" width="122" height="190" rx="22" fill="#f4f5ed" stroke="#06271f" stroke-width="4.5"/>
        <rect x="34" y="14" width="122" height="190" rx="22" fill="url(#ht-heavy)"/>
        <path d="M188 74l-64-16 8-22-46 30 34 42 8-22 64 16z" fill="#f4f5ed" stroke="#06271f" stroke-width="4" stroke-linejoin="round"/>
        <path d="M4 134l68-6-6-22 46 34-40 38-6-20-62 4z" fill="#f4f5ed" stroke="#06271f" stroke-width="4" stroke-linejoin="round"/>
        <path d="M40 188h110v22H40z" fill="url(#chk-lav)"/>
      </g>
    </svg>`,

    /* 21. Step 2 — Isometric Cube */
    step2: `<svg viewBox="0 0 240 220" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(8,-10)">
        <polygon points="104,14 202,68 104,122 6,68" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <polygon points="104,14 202,68 104,122 6,68" fill="url(#ht-fine)"/>
        <polygon points="6,68 104,122 104,204 6,150" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <polygon points="6,68 104,122 104,204 6,150" fill="url(#ht-mid)"/>
        <polygon points="202,68 104,122 104,204 202,150" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <polygon points="202,68 104,122 104,204 202,150" fill="url(#ht-heavy)"/>
        <path d="M38 50l98 54M70 32l98 54M136 32l-98 54M170 50l-98 54M56 96v82M152 96v82M6 108l98 54 98-54" stroke="#06271f" stroke-width="3"/>
        <path d="M56 184l48 26 48-26-14 22-34 16-34-16z" fill="url(#chk-lav)"/>
      </g>
    </svg>`,

    /* 22. Step 3 — Escalator / Ascending Steps */
    step3: `<svg viewBox="0 0 240 220" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(10,-12)">
        <path d="M22 16h54l44 128 62 28-14 36-86-38-46-132z" fill="#f4f5ed" stroke="#06271f" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="M22 16h54l44 128 62 28-14 36-86-38-46-132z" fill="url(#ht-heavy)"/>
        <path d="M48 16h34l44 124 54 24-12 24-66-30-42-122z" fill="#f4f5ed" stroke="#06271f" stroke-width="3.5"/>
        <path d="M54 34h24M60 52h24M66 70h24M72 88h24M78 106h24M84 124h24" stroke="#06271f" stroke-width="4"/>
        <path d="M92 184l74 26-12 14-68-22z" fill="url(#chk-lime)"/>
      </g>
    </svg>`,

    /* 23. Product Grid — Cash Stack */
    prodCash: `<svg viewBox="0 0 240 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(10,-4) rotate(12 120 96)">
        <rect x="34" y="64" width="174" height="106" rx="14" fill="#06271f"/>
        <rect x="38" y="48" width="174" height="106" rx="14" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <rect x="38" y="48" width="174" height="106" rx="14" fill="url(#ht-heavy)"/>
        <rect x="26" y="24" width="174" height="106" rx="14" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <rect x="26" y="24" width="174" height="106" rx="14" fill="url(#ht-mid)"/>
        <rect x="86" y="20" width="44" height="148" rx="4" fill="url(#chk-lime)" stroke="#06271f" stroke-width="3"/>
      </g>
    </svg>`,

    /* 24. Product Grid — Credit Key */
    prodKey: `<svg viewBox="0 0 240 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(10,-12)">
        <path d="M168 20a48 48 0 1 0 34 82l-94 94-26-26 14-14-16-16 14-14 16 16 14-14-16-16 42-42a48 48 0 0 0 18-50z" fill="#f4f5ed" stroke="#06271f" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="M168 20a48 48 0 1 0 34 82l-94 94-26-26 14-14-16-16 14-14 16 16 14-14-16-16 42-42a48 48 0 0 0 18-50z" fill="url(#ht-heavy)"/>
        <circle cx="176" cy="56" r="22" fill="#c8b1ff" stroke="#06271f" stroke-width="4"/>
        <path d="M84 148l28 28-14 14-28-28z" fill="url(#chk-blue)"/>
      </g>
    </svg>`,

    /* 25. Product Grid — Line of Credit Toggles */
    prodLoc: `<svg viewBox="0 0 240 210" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(16,-14) rotate(-8 115 105)">
        <rect x="30" y="18" width="166" height="178" rx="34" fill="#f4f5ed" stroke="#06271f" stroke-width="4.5"/>
        <rect x="30" y="18" width="166" height="178" rx="34" fill="url(#ht-mid)"/>
        <rect x="52" y="42" width="122" height="52" rx="26" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <rect x="52" y="42" width="122" height="52" rx="26" fill="url(#ht-heavy)"/>
        <circle cx="78" cy="68" r="22" fill="#f4f5ed" stroke="#06271f" stroke-width="3.5"/>
        <text x="78" y="75" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="16" fill="#06271f">RM</text>
        <rect x="52" y="114" width="122" height="52" rx="26" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <rect x="52" y="114" width="122" height="52" rx="26" fill="url(#ht-fine)"/>
        <circle cx="148" cy="140" r="22" fill="#f4f5ed" stroke="#06271f" stroke-width="3.5"/>
        <text x="148" y="147" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="18" fill="#06271f">%</text>
        <rect x="44" y="186" width="136" height="18" rx="4" fill="url(#chk-blue)"/>
      </g>
    </svg>`,

    /* 26. Product Grid — Money Management Pie & Coin */
    prodMoney: `<svg viewBox="0 0 240 210" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(8,2)">
        <circle cx="122" cy="108" r="82" fill="#f4f5ed" stroke="#06271f" stroke-width="4.5"/>
        <circle cx="122" cy="108" r="82" fill="url(#ht-mid)"/>
        <path d="M122 108L202 126A82 82 0 0 1 42 122z" fill="url(#ht-heavy)"/>
        <circle cx="122" cy="108" r="28" fill="#a7d6f2" stroke="#06271f" stroke-width="4"/>
        <circle cx="174" cy="54" r="46" fill="#f4f5ed" stroke="#06271f" stroke-width="4"/>
        <circle cx="174" cy="54" r="46" fill="url(#ht-fine)"/>
        <path d="M148 70l14-16 12 8 18-24" stroke="#06271f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="64" y="176" width="118" height="20" rx="6" fill="url(#chk-lime)"/>
      </g>
    </svg>`,

    /* 27. How It Works CTA Banner — Giant Rocket */
    rocket: `<svg viewBox="0 0 340 340" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(-14,12) rotate(14 160 180)">
        <path d="M84 218c-36 18-58 58-56 98l68-30z" fill="#f4f5ed" stroke="#06271f" stroke-width="5" stroke-linejoin="round"/>
        <path d="M84 218c-36 18-58 58-56 98l68-30z" fill="url(#ht-heavy)"/>
        <path d="M232 218c36 18 58 58 56 98l-68-30z" fill="#f4f5ed" stroke="#06271f" stroke-width="5" stroke-linejoin="round"/>
        <path d="M232 218c36 18 58 58 56 98l-68-30z" fill="url(#ht-heavy)"/>
        <path d="M158 10c60 58 92 146 82 264l-82 34-82-34C66 156 98 68 158 10z" fill="#f4f5ed" stroke="#06271f" stroke-width="5.5" stroke-linejoin="round"/>
        <path d="M158 10c60 58 92 146 82 264l-82 34-82-34C66 156 98 68 158 10z" fill="url(#ht-heavy)"/>
        <path d="M158 14c-40 48-64 128-62 246l36 16C128 150 140 68 158 14z" fill="#f4f5ed" opacity=".82"/>
        <path d="M158 188c22 0 34 38 30 110l-30 16-30-16c-4-72 8-110 30-110z" fill="#f4f5ed" stroke="#06271f" stroke-width="4.5"/>
        <path d="M158 188c22 0 34 38 30 110l-30 16-30-16c-4-72 8-110 30-110z" fill="url(#ht-mid)"/>
      </g>
    </svg>`
  };

  window.ESOK_ART = ART;
  window.mountEsokArt = function () {
    if (!document.getElementById('esok-ht-defs')) {
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.id = 'esok-ht-defs';
      s.setAttribute('aria-hidden', 'true');
      s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
      s.innerHTML = DEFS;
      document.body.prepend(s);
    }
    document.querySelectorAll('[data-art]').forEach(el => {
      const k = el.getAttribute('data-art');
      if (ART[k] && !el.dataset.mounted) {
        el.innerHTML = ART[k];
        el.dataset.mounted = '1';
      }
    });
  };
})();
