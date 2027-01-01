/* 立ち絵：レン，ミオ，ヒナ × 通常・笑顔・迷い．原点は両目の間，単位はpx */
const LINE = '#43303a';
const P = {
  ren: { hair: ['#34323f', '#22212d', '#5d5c70'], iris: ['#2a2228', '#7a5a48'], girl: false },
  mio: { hair: ['#6a443b', '#4b2e2c', '#a57460'], iris: ['#3a2220', '#a9714c'], girl: true },
  hina: { hair: ['#4d3a40', '#35272e', '#806069'], iris: ['#2e2430', '#86604f'], girl: true },
};
const SKIN = '#fbe3d3', SKIN_S = '#eebfae', NAVY = '#2f3b58', NAVY_S = '#222b45', NAVY_L = '#475577', WHITE = '#f8f6f4', WHITE_S = '#ccd2e2';

/* 先細りの毛束 */
const lock = (x0, y0, cx, cy, x1, y1, w, f) => `<path d="M${x0 - w},${y0} Q${cx - w * 0.9},${cy} ${x1},${y1} Q${cx + w * 1.1},${cy} ${x0 + w},${y0}Z" fill="${f}"/>`;
const hairline = (d, c, w = 2, o = 0.55) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;

function eye(id, k, side, ex, girl, iris) {
  const s = side, h = girl ? 26 : 19, w = girl ? 27 : 25;
  if (ex === 'smile' && k.closed) {
    return `<path d="M${-w},6 Q0,${-h * 0.95} ${w},6" fill="none" stroke="${LINE}" stroke-width="5.5" stroke-linecap="round"/>` +
      (girl ? `<path d="M${s * w},6 l${s * 8},-5" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/>` : '');
  }
  const top = ex === 'worry' ? -h * 0.72 : -h;
  const white = `M${-w},2 Q${-w * 0.7},${top} 0,${top} Q${w * 0.75},${top} ${w},2 Q${w * 0.6},${h * 0.95} 0,${h} Q${-w * 0.6},${h * 0.95} ${-w},2Z`;
  const look = ex === 'worry' ? -6 : 2;
  return `<clipPath id="${id}"><path d="${white}"/></clipPath><path d="${white}" fill="#fffdfb"/>
  <g clip-path="url(#${id})"><ellipse cx="${look}" cy="1" rx="${girl ? 20 : 16}" ry="${girl ? 26 : 20}" fill="url(#iris)"/>
  <ellipse cx="${look}" cy="3" rx="${girl ? 8.5 : 6.8}" ry="${girl ? 11 : 8.5}" fill="#241a20"/>
  <ellipse cx="${look}" cy="${girl ? 16 : 11}" rx="11" ry="6" fill="#ffd9b0" opacity=".42"/>
  <rect x="-40" y="-40" width="80" height="${40 + top * 0.66}" fill="#5b4a66" opacity=".26"/>
  <ellipse cx="${look - 8}" cy="${girl ? -8 : -6}" rx="${girl ? 5.5 : 4}" ry="${girl ? 7 : 5}" fill="#fff"/><circle cx="${look + 8}" cy="9" r="3" fill="#fff" opacity=".9"/></g>
  <path d="M${-w - 1},4 Q${-w * 0.75},${top - 2} 0,${top - 2} Q${w * 0.78},${top - 2} ${w + 1},4 Q${w * 0.72},${top + 6} 0,${top + 5} Q${-w * 0.72},${top + 6} ${-w - 1},4Z" fill="${LINE}"/>
  ${girl ? `<path d="M${s * (w - 2)},-4 q${s * 7},-1 ${s * 11},-8 q${-s * 1},10 ${-s * 9},15z" fill="${LINE}"/>` : ''}
  <path d="M${-w * 0.7},${top - 9} Q0,${top - 16} ${w * 0.75},${top - 8}" fill="none" stroke="${LINE}" stroke-width="1.8" opacity=".55"/>
  <path d="M${-w * 0.35},${h + 1} Q${w * 0.1},${h + 4} ${w * 0.6},${h * 0.8}" fill="none" stroke="${LINE}" stroke-width="2" opacity=".7"/>`;
}
function face(who, ex) {
  const p = P[who], g = p.girl, closed = who !== 'mio';
  const jaw = g ? 'M-100,-50 C-104,10 -98,50 -74,82 C-50,110 -20,128 2,129 C22,128 52,110 76,82 C98,50 104,10 100,-50 C96,-140 -96,-140 -100,-50Z'
    : 'M-98,-50 C-102,10 -97,58 -76,94 C-54,124 -20,145 2,146 C22,145 54,124 78,94 C98,58 102,10 98,-50 C94,-140 -94,-140 -98,-50Z';
  const bw = g ? 4.5 : 7, by = g ? -52 : -42;
  const brow = ex === 'worry' ? [`M-76,${by + 9} Q-52,${by - 2} -28,${by - 7}`, `M28,${by - 7} Q54,${by - 2} 78,${by + 9}`]
    : ex === 'smile' ? [`M-76,${by} Q-52,${by - 15} -28,${by - 6}`, `M30,${by - 6} Q54,${by - 15} 78,${by}`]
      : [`M-77,${by + 4} Q-52,${by - 8} -26,${by}`, `M28,${by} Q54,${by - 8} 79,${by + 4}`];
  const my = g ? 84 : 94;
  const mouth = ex === 'smile' ? `<path d="M-23,${my - 7} Q3,${my + 1} 29,${my - 7} Q24,${my + 25} 3,${my + 26} Q-18,${my + 25} -23,${my - 7}Z" fill="#9f4549" stroke="${LINE}" stroke-width="2"/><path d="M-16,${my - 4} Q3,${my + 2} 22,${my - 4} L20,${my + 2} Q3,${my + 7} -14,${my + 2}Z" fill="#fff"/><path d="M-11,${my + 20} Q3,${my + 9} 17,${my + 20} Q3,${my + 29} -11,${my + 20}Z" fill="#e58a84"/>`
    : ex === 'worry' ? `<path d="M-10,${my + 3} Q-2,${my - 4} 4,${my} T19,${my + 2}" fill="none" stroke="#7b3e42" stroke-width="3.2" stroke-linecap="round"/>`
      : `<path d="M-15,${my - 2} Q3,${my + 8} 21,${my - 3}" fill="none" stroke="#7b3e42" stroke-width="3.2" stroke-linecap="round"/><path d="M-3,${my + 12} q6,3 12,0" fill="none" stroke="${SKIN_S}" stroke-width="2.5"/>`;
  const blush = (x) => `<ellipse cx="${x}" cy="50" rx="23" ry="12" fill="#f29a90" opacity="${ex === 'smile' ? 0.5 : 0.32}" filter="url(#soft)"/>` + (g ? `<path d="M${x - 9},53 l4,-8 M${x},54 l4,-8 M${x + 9},53 l4,-8" stroke="#e07f7c" stroke-width="2" opacity=".45"/>` : '');
  return `${g ? '' : `<path d="M-97,-5 q-22,-8 -19,18 q3,30 24,30z M97,-5 q22,-8 19,18 q-3,30 -24,30z" fill="${SKIN}" stroke="${LINE}" stroke-width="2.4"/><path d="M-104,10 q2,14 9,18 M104,10 q-2,14 -9,18" fill="none" stroke="${SKIN_S}" stroke-width="3"/>`}
  <clipPath id="fc"><path d="${jaw}"/></clipPath><path d="${jaw}" fill="url(#skin)" stroke="${LINE}" stroke-width="2.6"/>
  <g clip-path="url(#fc)"><path d="M-110,-150 H110 V-26 Q70,-44 34,-22 Q0,-44 -34,-20 Q-70,-40 -110,-14Z" fill="${SKIN_S}" opacity=".7"/><path d="M104,-60 C100,40 84,90 30,140 L120,140Z" fill="${SKIN_S}" opacity=".38"/></g>
  ${blush(-62)}${blush(66)}
  <path d="M3,47 q7,8 -1,11" fill="none" stroke="#cf8f80" stroke-width="2.6" stroke-linecap="round"/>
  <g transform="translate(-49,8) scale(${g ? 1.2 : 1.16})">${eye('el', { closed }, -1, ex, g, p.iris)}</g><g transform="translate(52,8) scale(${g ? 1.2 : 1.16})">${eye('er', { closed }, 1, ex, g, p.iris)}</g>
  ${mouth}<g fill="none" stroke="${p.hair[1]}" stroke-width="${bw}" stroke-linecap="round"><path d="${brow[0]}"/><path d="${brow[1]}"/></g>`;
}
function hair(who) {
  const [b, d, l] = P[who].hair, o = { back: '', front: '' }, S = `stroke="${d}" stroke-width="2.4" stroke-linejoin="round"`;
  if (who === 'mio') {
    o.back = `<path d="M-128,-40 C-140,40 -150,96 -134,146 C-120,166 -98,160 -84,150 C-60,166 -30,164 0,150 C32,166 66,166 90,150 C106,164 132,164 144,140 C154,92 142,30 130,-40 C110,-190 -110,-190 -128,-40Z" fill="${d}"/>`;
    o.front = `<path d="M-131,40 C-146,-60 -122,-196 6,-198 C130,-196 148,-60 133,40 C140,90 146,118 126,150 C112,140 100,110 98,64 C96,26 94,-4 84,-44 C80,-26 76,-20 66,-12 C62,-34 52,-58 34,-82 C32,-48 22,-22 4,-6 C4,-30 0,-50 -8,-66 C-22,-42 -38,-24 -62,-12 C-60,-26 -64,-38 -72,-50 C-90,-6 -96,40 -98,70 C-100,112 -112,140 -130,154 C-148,120 -138,84 -131,40Z" fill="url(#hair)" ${S}/>
    <path d="M-96,-96 C-60,-134 64,-138 100,-98 C106,-86 104,-78 96,-84 C62,-112 -56,-110 -92,-82 C-102,-76 -102,-88 -96,-96Z" fill="${l}" opacity=".62"/>
    ${hairline('M8,-196 C-20,-150 -60,-110 -72,-42', d)}${hairline('M10,-196 C14,-150 34,-120 36,-80', d)}${hairline('M14,-196 C60,-160 84,-100 86,-38', d)}${hairline('M4,-196 C-60,-180 -112,-110 -116,20', d)}${hairline('M20,-195 C90,-170 116,-90 118,24', d)}${hairline('M112,60 C114,96 118,120 124,142 M-114,60 C-114,100 -122,124 -128,146', d)}${hairline('M-4,-150 C-14,-120 -16,-100 -12,-68 M50,-150 C64,-120 70,-90 72,-50', l, 2.5, 0.6)}`;
  } else if (who === 'hina') {
    o.back = `<path d="M70,-150 C150,-210 236,-150 240,-30 C244,70 222,150 250,240 C214,222 196,190 190,160 C188,196 196,222 206,250 C166,220 150,150 156,70 C160,-10 140,-70 84,-104Z" fill="url(#hair)" ${S}/>${hairline('M110,-140 C190,-130 206,-20 196,80 C192,130 200,180 226,222', l, 4, 0.5)}${hairline('M104,-126 C172,-90 180,0 174,90 C172,140 180,200 196,232', d, 3)}
    <path d="M-120,-40 C-128,20 -122,60 -104,90 L104,90 C122,60 128,20 120,-40 C104,-180 -104,-180 -120,-40Z" fill="${d}"/>
    <g transform="translate(92,-132) rotate(38)"><ellipse rx="17" ry="33" fill="#a9b7dc"/><path d="M-9,-24 q8,24 0,48 M4,-29 q9,28 0,58" stroke="#7485b5" stroke-width="3" fill="none"/></g>`;
    o.front = `<path d="M-121,24 C-134,-80 -106,-188 4,-190 C112,-188 134,-80 121,24 C118,60 120,104 108,140 C96,110 98,60 95,18 C92,-16 84,-46 74,-66 C70,-40 62,-22 50,-12 C48,-32 42,-52 30,-70 C26,-42 16,-20 -2,-6 C-2,-28 -8,-48 -18,-66 C-28,-42 -42,-24 -60,-12 C-60,-30 -66,-44 -74,-58 C-90,-20 -94,10 -95,30 C-98,70 -96,112 -110,142 C-122,104 -118,60 -121,24Z" fill="url(#hair)" ${S}/>
    <path d="M-88,-102 C-50,-136 54,-138 90,-102 C96,-92 92,-84 84,-90 C50,-114 -48,-112 -82,-88 C-92,-82 -94,-94 -88,-102Z" fill="${l}" opacity=".6"/>
    ${hairline('M90,-146 C40,-170 -50,-160 -106,-40', d)}${hairline('M92,-142 C50,-160 -10,-140 -20,-64', d)}${hairline('M94,-138 C70,-140 40,-120 32,-68', d)}${hairline('M98,-132 C96,-110 82,-90 76,-62', d)}${hairline('M-104,30 C-104,70 -104,100 -108,128 M106,30 C108,70 106,100 108,126', d)}`;
  } else {
    o.back = `<path d="M-116,-50 C-122,10 -112,54 -96,74 L96,74 C112,54 122,10 116,-50 C100,-170 -100,-170 -116,-50Z" fill="${d}"/>`;
    o.front = `<path d="M-112,34 C-124,16 -132,-14 -128,-44 C-140,-52 -146,-62 -150,-78 C-140,-76 -134,-78 -130,-84 C-136,-104 -138,-116 -134,-136 C-124,-128 -116,-128 -106,-134 C-104,-158 -92,-176 -74,-190 C-72,-178 -66,-172 -58,-172 C-36,-196 -8,-206 24,-206 C18,-198 20,-192 28,-188 C60,-196 88,-186 106,-166 C96,-164 94,-158 98,-150 C122,-142 136,-124 142,-102 C132,-102 128,-96 130,-86 C142,-76 146,-60 144,-44 C136,-48 130,-46 126,-38 C130,-10 124,16 112,34 C108,4 104,-22 94,-44 C88,-26 80,-14 66,-4 C68,-28 62,-46 50,-62 C44,-34 30,-14 10,-2 C14,-26 10,-46 0,-62 C-12,-32 -30,-14 -54,-4 C-50,-22 -54,-38 -62,-50 C-74,-28 -92,-18 -100,-14 C-106,2 -110,18 -112,34Z" fill="url(#hair)" ${S}/>
    <path d="M-92,-110 L-70,-126 L-62,-116 L-38,-136 L-24,-122 L6,-140 L22,-122 L50,-134 L62,-118 L88,-122 L96,-104 C60,-112 -50,-112 -92,-94Z" fill="${l}" opacity=".5"/>
    ${hairline('M20,-190 C-20,-170 -52,-120 -62,-52', d)}${hairline('M26,-188 C10,-150 0,-110 0,-64', d)}${hairline('M34,-188 C50,-150 54,-110 52,-64', d)}${hairline('M50,-184 C86,-150 96,-100 96,-46', d)}${hairline('M-4,-186 C-70,-170 -106,-100 -112,10', d)}${hairline('M70,-176 C110,-150 124,-90 120,-10', d)}`;
  }
  return o;
}
function body(who, carry = true) {
  const g = P[who].girl, w = g ? 176 : 214, top = g ? 186 : 202, neckW = g ? 35 : 47;
  const L = LINE, st = `stroke="${L}" stroke-width="2.6" stroke-linejoin="round"`;
  const W = w, hip = g ? 150 : 176, bot = 1120;
  const torso = `M${-neckW - 22},${top - 18} C${-W * 0.62},${top + 8} ${-W * 0.92},${top + 22} ${-W},${top + 92} C${-W * 0.9},${top + 250} ${-hip * 0.84},${top + 330} ${-hip * 0.86},${top + 400} C${-hip},${top + 480} ${-hip * 1.04},${top + 560} ${-hip * 1.05},${top + 610} L${hip * 1.05},${top + 610} C${hip * 1.04},${top + 560} ${hip},${top + 480} ${hip * 0.86},${top + 400} C${hip * 0.84},${top + 330} ${W * 0.9},${top + 250} ${W},${top + 92} C${W * 0.92},${top + 22} ${W * 0.62},${top + 8} ${neckW + 22},${top - 18}Z`;
  const arm = (s) => `<path d="M${s * W * 0.66},${top + 18} C${s * W * 0.97},${top + 26} ${s * (W + 18)},${top + 84} ${s * (W + 24)},${top + 200} C${s * (W + 30)},${top + 230} ${s * (W + 34)},${top + 250} ${s * (W + 36)},${top + 280} C${s * (W + 46)},${top + 380} ${s * (W + 40)},${top + 480} ${s * (W + 30)},${top + 600} L${s * (W - 36)},${top + 600} C${s * (W - 34)},${top + 470} ${s * (W - 38)},${top + 380} ${s * (W - 42)},${top + 250} C${s * (W - 44)},${top + 190} ${s * (W - 40)},${top + 150} ${s * (W - 30)},${top + 110}Z" fill="${s > 0 ? 'url(#navyS)' : 'url(#navy)'}" ${st}/>
   <path d="M${s * (W - 36)},${top + 596} L${s * (W + 31)},${top + 596} L${s * (W + 29)},${top + 616} L${s * (W - 34)},${top + 616}Z" fill="${WHITE}" ${st}/>
   <path d="M${s * (W - 30)},${top + 616} C${s * (W - 36)},${top + 660} ${s * (W - 30)},${top + 700} ${s * (W - 8)},${top + 716} C${s * (W + 18)},${top + 706} ${s * (W + 28)},${top + 660} ${s * (W + 26)},${top + 616}Z" fill="${SKIN}" ${st}/>
   <path d="M${s * (W + 12)},${top + 200} q${s * 10},60 ${s * 2},110 M${s * (W - 20)},${top + 330} q${s * 24},14 ${s * 46},2" fill="none" stroke="${NAVY_S}" stroke-width="5" opacity=".7"/>`;
  const sk = top + 590;
  const lower = g ? `<path d="M${-hip * 1.02},${sk} C${-hip * 1.15},${sk + 110} ${-hip * 1.3},${sk + 210} ${-hip * 1.36},${bot} L${hip * 1.36},${bot} C${hip * 1.3},${sk + 210} ${hip * 1.15},${sk + 110} ${hip * 1.02},${sk}Z" fill="#6b7186" ${st}/>` + [-0.8, -0.5, -0.18, 0.16, 0.48, 0.8].map((k) => `<path d="M${hip * k},${sk} L${hip * k * 1.36},${bot} L${hip * (k * 1.36 + 0.13)},${bot}Z" fill="#4d5369"/>`).join('')
    : `<path d="M${-hip * 1.0},${sk} L${-hip * 1.02},${bot} L-8,${bot} L0,${sk + 120} L8,${bot} L${hip * 1.02},${bot} L${hip},${sk}Z" fill="#474b5c" ${st}/>`;
  const v = top + (g ? 196 : 210);
  const shirt = `<path d="M${-neckW - 26},${top - 20} L0,${v + 14} L${neckW + 26},${top - 20}Z" fill="${WHITE}"/><path d="M${-neckW - 20},${top + 6} L0,${v + 10} L${neckW + 20},${top + 6} L${neckW},${top + 40} L0,${top + 74} L${-neckW},${top + 40}Z" fill="${WHITE_S}" opacity=".55"/>`;
  const lapel = (s) => `<path d="M${s * (neckW + 20)},${top - 26} C${s * (neckW + 50)},${top + 10} ${s * (neckW + 66)},${top + 40} ${s * (neckW + 62)},${top + 78} L${s * (neckW + 36)},${top + 84} L${s * (neckW + 52)},${top + 108} C${s * 56},${top + 150} ${s * 20},${v + 6} ${s * 2},${v + 34} C${s * 2},${v} ${s * 20},${top + 110} ${s * (neckW + 20)},${top - 26}Z" fill="${s < 0 ? NAVY_L : '#3a4767'}" ${st}/>`;
  const collar = (s) => `<path d="M${s * (neckW - 6)},${top - 48} L${s * (neckW + 26)},${top - 22} L${s * (neckW + 14)},${top + 40} L${s * 3},${top + 22}Z" fill="${s < 0 ? WHITE : '#e6e8f0'}" ${st}/>`;
  const tie = g ? `<g transform="translate(0,${top + 34})"><path d="M-4,8 C-22,40 -30,74 -40,92 L-14,100 C-6,70 2,40 4,12Z M4,8 C22,40 28,70 36,88 L12,98 C4,70 -2,40 -4,12Z" fill="#7d2b3c" ${st}/><path d="M0,0 C-24,-26 -54,-30 -66,-20 C-72,0 -68,28 -60,38 C-40,38 -14,20 0,6Z" fill="#a63d50" ${st}/><path d="M0,0 C24,-26 54,-30 66,-20 C72,0 68,28 60,38 C40,38 14,20 0,6Z" fill="#98364a" ${st}/><path d="M-54,-8 Q-30,0 -12,4 M-52,20 Q-30,14 -12,6 M54,-8 Q30,0 12,4 M52,20 Q30,14 12,6" stroke="#6f2335" stroke-width="2.4" fill="none"/><rect x="-13" y="-11" width="26" height="26" rx="8" fill="#b34a5c" ${st}/></g>`
    : `<path d="M-15,${top + 18} L15,${top + 18} L11,${top + 46} L24,${v - 8} L0,${v + 26} L-24,${v - 8} L-11,${top + 46}Z" fill="#8f3446" ${st}/><path d="M-18,${top + 92} L20,${top + 66} M-22,${top + 136} L23,${top + 104}" stroke="#c98b93" stroke-width="5"/>`;
  const strap = who === 'ren' ? [-1, 1].map((s) => `<path d="M${s * 104},${top - 2} C${s * 132},${top + 90} ${s * 138},${top + 200} ${s * 150},${top + 372} L${s * 192},${top + 352} C${s * 184},${top + 200} ${s * 172},${top + 80} ${s * 146},${top + 8}Z" fill="${s < 0 ? '#e3a92f' : '#c98e22'}" ${st}/><path d="M${s * 128},${top + 180} h${s * 46} v22 h${-s * 46}z" fill="#8d6418"/>`).join('') : '';
  const bag = who === 'mio' ? `<path d="M118,${top + 2} C40,${top + 210} -70,${top + 400} -150,${top + 520} L-122,${top + 532} C-44,${top + 420} 70,${top + 230} 150,${top + 12}Z" fill="#eadfcb" ${st}/>`
    : who === 'hina' ? [-1, 1].map((s) => `<path d="M${s * 90},${top} C${s * 112},${top + 90} ${s * 116},${top + 190} ${s * 124},${top + 350} L${s * 158},${top + 334} C${s * 150},${top + 190} ${s * 142},${top + 80} ${s * 124},${top + 6}Z" fill="${s < 0 ? '#c9a9b4' : '#ad8b98'}" ${st}/>`).join('') : '';
  const back = who === 'ren' ? `<path d="M-190,${top + 60} C-216,${top + 200} -214,${top + 420} -190,${top + 520} L190,${top + 520} C214,${top + 420} 216,${top + 200} 190,${top + 60}Z" fill="#c98e22" ${st}/>` : '';
  return `${carry ? back : ''}${lower}${arm(-1)}${arm(1)}<path d="${torso}" fill="url(#navy)" ${st}/>
  <clipPath id="tc"><path d="${torso}"/></clipPath><g clip-path="url(#tc)"><path d="M${W * 0.34},${top} C${W * 0.5},${top + 200} ${W * 0.3},${top + 400} ${W * 0.5},${top + 640} L${W * 1.3},${top + 640} L${W * 1.3},${top}Z" fill="${NAVY_S}" opacity=".55"/><path d="M${-W},${top + 60} C${-W * 0.92},${top + 240} ${-hip * 0.86},${top + 330} ${-hip * 0.84},${top + 420}" stroke="#7f8db4" stroke-width="9" fill="none" opacity=".5"/></g>
  ${shirt}<path d="M${-neckW},${g ? 90 : 100} L${-neckW - 2},${top - 30} Q0,${top + 44} ${neckW + 2},${top - 30} L${neckW},${g ? 90 : 100}Z" fill="${SKIN}" ${st}/><path d="M${-neckW},${g ? 108 : 124} Q4,${g ? 176 : 190} ${neckW + 1},${top - 52} L${neckW},90 H${-neckW}Z" fill="${SKIN_S}"/>
  ${lapel(-1)}${lapel(1)}${collar(-1)}${collar(1)}${tie}
  <path d="M2,${v + 32} C6,${v + 150} 2,${v + 260} 10,${top + 610}" stroke="${NAVY_S}" stroke-width="3.4" fill="none"/><circle cx="-12" cy="${v + 84}" r="8" fill="#c9a765" ${st}/><circle cx="-11" cy="${v + 180}" r="8" fill="#c9a765" ${st}/>
  <path d="M${-W * 0.62},${top + 168} h56 v7 h-56z" fill="${NAVY_S}"/><path d="M${-W * 0.62 + 20},${top + 142} q16,-8 30,0 v14 q-4,12 -15,17 q-12,-5 -15,-17z" fill="#c9a765" opacity=".9"/>${carry ? strap + bag : ''}`;
}
/* 素の部品を返す．写真や背景に重ねるときにも使う */
export function figure(who, ex = 'normal', tilt, carry = true) {
  const h = hair(who), t = tilt === undefined ? { ren: -2, mio: 5, hina: -4 }[who] : tilt;
  const H = (x) => `<g transform="translate(0,${P[who].girl ? 130 : 146}) rotate(${t}) translate(0,${P[who].girl ? -130 : -146})">${x}</g>`;
  const K = (x) => `<g transform="scale(1.13)">${x}</g>`;
  return K(H(h.back)) + body(who, carry) + K(H(face(who, ex) + `<g filter="url(#drop)">${h.front}</g>`));
}
export function defs(who) {
  const p = P[who];
  return `<linearGradient id="hair" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${p.hair[0]}"/><stop offset=".55" stop-color="${p.hair[0]}"/><stop offset="1" stop-color="${p.hair[1]}"/></linearGradient>
  <linearGradient id="iris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.iris[0]}"/><stop offset="1" stop-color="${p.iris[1]}"/></linearGradient>
  <linearGradient id="skin" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#fdeadd"/><stop offset="1" stop-color="#f8d9c8"/></linearGradient>
  <linearGradient id="navy" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="#3d4a6b"/><stop offset=".5" stop-color="${NAVY}"/><stop offset="1" stop-color="#28324e"/></linearGradient>
  <linearGradient id="navyS" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#27314c"/><stop offset="1" stop-color="#303c5a"/></linearGradient>
  <filter id="soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="drop" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="2" dy="7" stdDeviation="3" flood-color="#a8605a" flood-opacity=".35"/></filter>`;
}
/* 単体のSVG．ids が衝突しないよう，合成時は <image> として埋め込む */
export const W = 760, H = 1330;
export const charaSVG = (who, ex, tilt, carry) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="-380 -246 ${W} ${H}"><defs>${defs(who)}</defs>${figure(who, ex, tilt, carry)}</svg>`;
export const embed = (who, ex, x, y, s, extra = '', tilt, carry = true) => `<image x="${x}" y="${y}" width="${W * s}" height="${H * s}" ${extra} href="data:image/svg+xml;base64,${Buffer.from(charaSVG(who, ex, tilt, carry)).toString('base64')}"/>`;
