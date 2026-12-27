export default function createPatchView(patchConnection) {
  const root = document.createElement('div');
  root.style.width = '100%';
  root.style.height = '100%';
  root.style.background = '#141414';
  root.style.overflow = 'auto';

  const style = document.createElement('style');
  style.textContent = `
    .synth-grid {
      width: 100%;
      height: 100%;
      min-width: 740px;
      min-height: 490px;
      background: #141414;
      color: #d4d4d4;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      user-select: none;
      box-sizing: border-box;
      padding: 28px 36px;
      display: grid;
      grid-template-columns: 260px minmax(220px, 1fr) 210px;
      grid-template-rows: auto 1fr;
      gap: 20px 32px;
      align-items: start;
    }

    /* Top-left: 3 Red Oscillator Knobs */
    .osc-row {
      grid-column: 1;
      grid-row: 1;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-top: 8px;
      min-width: 0;
    }
    .osc-unit {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      width: 76px;
    }
    .knob-svg {
      width: 66px;
      height: 66px;
      cursor: ns-resize;
      overflow: visible;
    }
    .osc-label {
      font-size: 10px;
      letter-spacing: 0.08em;
      color: #888;
      text-transform: uppercase;
    }
    .mini-row {
      display: flex;
      gap: 4px;
      font-size: 9px;
      color: #aaa;
    }
    .mini-drag {
      background: #1e1e1e;
      border: 1px solid #333;
      padding: 2px 4px;
      cursor: ns-resize;
      border-radius: 2px;
      min-width: 28px;
      text-align: center;
    }
    .mini-drag:hover {
      border-color: #ff443b;
      color: #fff;
    }

    /* Top-center: Horizontal Grey Bar Sliders */
    .sliders-col {
      grid-column: 2;
      grid-row: 1;
      display: flex;
      flex-direction: column;
      gap: 9px;
      padding-top: 4px;
      min-width: 0;
    }
    .bar-slider-wrap {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .bar-meta {
      display: flex;
      justify-content: space-between;
      font-size: 9px;
      letter-spacing: 0.08em;
      color: #7e7e7e;
      text-transform: uppercase;
    }
    .bar-track {
      position: relative;
      height: 18px;
      border: 1.5px solid #a6a6a6;
      background: #141414;
      cursor: ew-resize;
      box-sizing: border-box;
    }
    .bar-fill {
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      background: #a6a6a6;
      pointer-events: none;
    }
    .ctrl-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 2px;
    }
    .btn-group {
      display: flex;
      gap: 4px;
    }
    .chip-btn {
      background: transparent;
      border: 1px solid #383838;
      color: #777;
      font-family: inherit;
      font-size: 9px;
      letter-spacing: 0.06em;
      padding: 2px 6px;
      cursor: pointer;
    }
    .chip-btn.active {
      border-color: #a6a6a6;
      color: #e5e5e5;
    }
    .chip-btn.accent.active {
      border-color: #ff443b;
      color: #ff443b;
    }

    /* Top-right: Oscilloscope (thick white stroke) */
    .scope-box {
      grid-column: 3;
      grid-row: 1;
      width: 210px;
      height: 210px;
      border: 2.5px solid #ffffff;
      background: #141414;
      position: relative;
      justify-self: end;
      box-sizing: border-box;
    }
    .scope-box canvas {
      width: 100%;
      height: 100%;
      display: block;
    }
    .box-tag {
      position: absolute;
      top: 6px;
      left: 8px;
      font-size: 9px;
      letter-spacing: 0.1em;
      color: #666;
      pointer-events: none;
      text-transform: uppercase;
    }

    /* Bottom-left: Editable Waveshaper / Wavefolder (asymmetrically offset, thin stroke) */
    .shaper-area {
      grid-column: 1 / span 2;
      grid-row: 2;
      display: flex;
      align-items: flex-end;
      gap: 20px;
      padding-left: 14px;
      padding-bottom: 4px;
      align-self: end;
    }
    .shaper-col {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
    }
    .shaper-box {
      width: 218px;
      height: 218px;
      border: 1px solid #b8b8b8;
      background: #141414;
      position: relative;
      cursor: crosshair;
      box-sizing: border-box;
    }
    .shaper-box canvas {
      width: 100%;
      height: 100%;
      display: block;
    }
    .shaper-controls {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-top: 8px;
    }
    .shaper-row {
      display: flex;
      gap: 5px;
      align-items: center;
    }
    .fold-side {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding-bottom: 34px;
      min-width: 130px;
    }
    .fold-side.hidden {
      display: none;
    }
  `;
  root.appendChild(style);

  const grid = document.createElement('div');
  grid.className = 'synth-grid';
  root.appendChild(grid);

  // --- Parameter state cache ---
  const state = {
    osc1Pitch: 0, osc1Level: 1.0,
    osc2Pitch: 7, osc2Detune: 5, osc2Level: 0.7,
    osc3Pitch: -12, osc3Detune: -5, osc3Level: 0.8,
    shaperMode: 0, shaperDrive: 3.0, shaperBias: 0.0,
    foldSync: 1.0, foldDuty: 0.5,
    filterType: 0, filterCutoff: 1200, filterRes: 0.35, filterEnvAmt: 4000,
    fltAttack: 10, fltDecay: 250, fltSustain: 0.2, fltRelease: 300,
    ampAttack: 5, ampDecay: 200, ampSustain: 0.8, ampRelease: 250,
    masterDb: -6,
  };

  function setParam(id, value) {
    state[id] = value;
    patchConnection.sendEventOrValue(id, value);
  }

  // --- 1. Top-Left: 3 Red Oscillator Knobs ---
  const oscRow = document.createElement('div');
  oscRow.className = 'osc-row';
  const knobUpdaters = {};

  const oscDefs = [
    { name: 'OSC 1', level: 'osc1Level', pitch: 'osc1Pitch', detune: null },
    { name: 'OSC 2', level: 'osc2Level', pitch: 'osc2Pitch', detune: 'osc2Detune' },
    { name: 'OSC 3', level: 'osc3Level', pitch: 'osc3Pitch', detune: 'osc3Detune' },
  ];

  oscDefs.forEach((def) => {
    const unit = document.createElement('div');
    unit.className = 'osc-unit';

    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 68 68');
    svg.classList.add('knob-svg');

    const circle = document.createElementNS(svgNS, 'circle');
    circle.setAttribute('cx', '34');
    circle.setAttribute('cy', '34');
    circle.setAttribute('r', '32');
    circle.setAttribute('fill', '#FF443B');

    const notch = document.createElementNS(svgNS, 'rect');
    notch.setAttribute('x', '31');
    notch.setAttribute('y', '5');
    notch.setAttribute('width', '6');
    notch.setAttribute('height', '16');
    notch.setAttribute('fill', '#141414');

    svg.appendChild(circle);
    svg.appendChild(notch);

    const updateKnobVisual = (val) => {
      const deg = -135 + val * 270;
      notch.setAttribute('transform', `rotate(${deg} 34 34)`);
    };
    updateKnobVisual(state[def.level]);
    knobUpdaters[def.level] = updateKnobVisual;

    svg.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      svg.setPointerCapture(e.pointerId);
      const startY = e.clientY;
      const startVal = state[def.level];
      const onMove = (ev) => {
        const next = Math.max(0, Math.min(1, startVal + (startY - ev.clientY) * 0.006));
        setParam(def.level, next);
        updateKnobVisual(next);
      };
      const onUp = () => {
        svg.removeEventListener('pointermove', onMove);
        svg.removeEventListener('pointerup', onUp);
      };
      svg.addEventListener('pointermove', onMove);
      svg.addEventListener('pointerup', onUp);
    });

    const label = document.createElement('div');
    label.className = 'osc-label';
    label.textContent = def.name;

    const miniRow = document.createElement('div');
    miniRow.className = 'mini-row';

    const makeMini = (param, min, max, suffix) => {
      const el = document.createElement('div');
      el.className = 'mini-drag';
      const render = (v) => (el.textContent = `${v >= 0 ? '+' : ''}${Math.round(v)}${suffix}`);
      render(state[param]);
      knobUpdaters[param] = render;

      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        const startY = e.clientY;
        const startVal = state[param];
        const onMove = (ev) => {
          const next = Math.round(Math.max(min, Math.min(max, startVal + (startY - ev.clientY) * 0.25)));
          setParam(param, next);
          render(next);
        };
        const onUp = () => {
          el.removeEventListener('pointermove', onMove);
          el.removeEventListener('pointerup', onUp);
        };
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerup', onUp);
      });
      return el;
    };

    miniRow.appendChild(makeMini(def.pitch, -24, 24, 'st'));
    if (def.detune) miniRow.appendChild(makeMini(def.detune, -50, 50, 'c'));

    unit.appendChild(svg);
    unit.appendChild(label);
    unit.appendChild(miniRow);
    oscRow.appendChild(unit);
  });
  grid.appendChild(oscRow);

  // --- 2. Top-Center: Horizontal Grey Bar Sliders + Filter Topology Selector ---
  const sliderBanks = {
    MAIN: [
      { id: 'filterCutoff', label: 'Cutoff',  min: 20,    max: 18000, log: true,  fmt: (v) => `${Math.round(v)} Hz` },
      { id: 'filterRes',    label: 'Reso',    min: 0,     max: 0.95,  log: false, fmt: (v) => `${Math.round(v * 100)}%` },
      { id: 'shaperDrive',  label: 'Drive',   min: 1,     max: 20,    log: false, fmt: (v) => v.toFixed(1) },
      { id: 'shaperBias',   label: 'Bias',    min: -1,    max: 1,     log: false, fmt: (v) => v.toFixed(2) },
    ],
    FLT: [
      { id: 'fltAttack',    label: 'Flt Atk', min: 1,     max: 2000,  log: true,  fmt: (v) => `${Math.round(v)} ms` },
      { id: 'fltDecay',     label: 'Flt Dec', min: 1,     max: 4000,  log: true,  fmt: (v) => `${Math.round(v)} ms` },
      { id: 'fltSustain',   label: 'Flt Sus', min: 0,     max: 1,     log: false, fmt: (v) => `${Math.round(v * 100)}%` },
      { id: 'fltRelease',   label: 'Flt Rel', min: 1,     max: 4000,  log: true,  fmt: (v) => `${Math.round(v)} ms` },
      { id: 'filterEnvAmt', label: 'Env Amt', min: -8000, max: 8000,  log: false, fmt: (v) => `${Math.round(v)} Hz` },
    ],
    AMP: [
      { id: 'ampAttack',    label: 'Amp Atk', min: 1,     max: 2000,  log: true,  fmt: (v) => `${Math.round(v)} ms` },
      { id: 'ampDecay',     label: 'Amp Dec', min: 1,     max: 4000,  log: true,  fmt: (v) => `${Math.round(v)} ms` },
      { id: 'ampSustain',   label: 'Amp Sus', min: 0,     max: 1,     log: false, fmt: (v) => `${Math.round(v * 100)}%` },
      { id: 'ampRelease',   label: 'Amp Rel', min: 1,     max: 4000,  log: true,  fmt: (v) => `${Math.round(v)} ms` },
      { id: 'masterDb',     label: 'Master',  min: -36,   max: 6,     log: false, fmt: (v) => `${v.toFixed(1)} dB` },
    ],
  };

  const filterNames = ['TPT', 'MS-20', 'POLIVOKS', 'MOOG RK4'];

  let activeBank = 'MAIN';
  const slidersCol = document.createElement('div');
  slidersCol.className = 'sliders-col';

  const toNorm = (spec, v) => {
    if (spec.log) return Math.log(v / spec.min) / Math.log(spec.max / spec.min);
    return (v - spec.min) / (spec.max - spec.min);
  };
  const fromNorm = (spec, n) => {
    const c = Math.max(0, Math.min(1, n));
    if (spec.log) return spec.min * Math.pow(spec.max / spec.min, c);
    return spec.min + c * (spec.max - spec.min);
  };

  function makeBarSlider(spec) {
    const wrap = document.createElement('div');
    wrap.className = 'bar-slider-wrap';

    const meta = document.createElement('div');
    meta.className = 'bar-meta';
    const lbl = document.createElement('span');
    lbl.textContent = spec.label;
    const valEl = document.createElement('span');
    valEl.textContent = spec.fmt(state[spec.id]);
    meta.appendChild(lbl);
    meta.appendChild(valEl);

    const track = document.createElement('div');
    track.className = 'bar-track';
    const fill = document.createElement('div');
    fill.className = 'bar-fill';
    fill.style.width = `${Math.max(0, Math.min(1, toNorm(spec, state[spec.id]))) * 100}%`;
    track.appendChild(fill);

    const updateFromPointer = (clientX) => {
      const rect = track.getBoundingClientRect();
      const norm = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const val = fromNorm(spec, norm);
      setParam(spec.id, val);
      fill.style.width = `${norm * 100}%`;
      valEl.textContent = spec.fmt(val);
    };

    track.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      track.setPointerCapture(e.pointerId);
      updateFromPointer(e.clientX);
      const onMove = (ev) => updateFromPointer(ev.clientX);
      const onUp = () => {
        track.removeEventListener('pointermove', onMove);
        track.removeEventListener('pointerup', onUp);
      };
      track.addEventListener('pointermove', onMove);
      track.addEventListener('pointerup', onUp);
    });

    wrap.appendChild(meta);
    wrap.appendChild(track);
    return wrap;
  }

  function renderSliders() {
    slidersCol.innerHTML = '';
    sliderBanks[activeBank].forEach((spec) => {
      slidersCol.appendChild(makeBarSlider(spec));
    });

    const strip = document.createElement('div');
    strip.className = 'ctrl-strip';

    const tabs = document.createElement('div');
    tabs.className = 'btn-group';
    Object.keys(sliderBanks).forEach((key) => {
      const btn = document.createElement('button');
      btn.className = `chip-btn ${key === activeBank ? 'active' : ''}`;
      btn.textContent = key;
      btn.addEventListener('click', () => {
        activeBank = key;
        renderSliders();
      });
      tabs.appendChild(btn);
    });

    const fltGroup = document.createElement('div');
    fltGroup.className = 'btn-group';
    filterNames.forEach((name, idx) => {
      const btn = document.createElement('button');
      btn.className = `chip-btn accent ${Math.round(state.filterType) === idx ? 'active' : ''}`;
      btn.textContent = name;
      btn.addEventListener('click', () => {
        setParam('filterType', idx);
        renderSliders();
      });
      fltGroup.appendChild(btn);
    });

    strip.appendChild(tabs);
    strip.appendChild(fltGroup);
    slidersCol.appendChild(strip);
  }
  renderSliders();
  grid.appendChild(slidersCol);

  // --- 3. Top-Right: Oscilloscope ---
  const scopeBox = document.createElement('div');
  scopeBox.className = 'scope-box';
  const scopeTag = document.createElement('div');
  scopeTag.className = 'box-tag';
  scopeTag.textContent = 'SCOPE';
  const scopeCanvas = document.createElement('canvas');
  scopeCanvas.width = 210;
  scopeCanvas.height = 210;
  scopeBox.appendChild(scopeCanvas);
  scopeBox.appendChild(scopeTag);
  grid.appendChild(scopeBox);

  const scopeCtx = scopeCanvas.getContext('2d');
  function drawScope(samples) {
    const w = scopeCanvas.width;
    const h = scopeCanvas.height;
    scopeCtx.clearRect(0, 0, w, h);

    scopeCtx.strokeStyle = 'rgba(255,255,255,0.12)';
    scopeCtx.lineWidth = 1;
    scopeCtx.beginPath();
    scopeCtx.moveTo(0, h / 2);
    scopeCtx.lineTo(w, h / 2);
    scopeCtx.stroke();

    if (!samples || !samples.length) return;
    scopeCtx.strokeStyle = '#ffffff';
    scopeCtx.lineWidth = 1.75;
    scopeCtx.beginPath();
    for (let i = 0; i < samples.length; i++) {
      const x = (i / (samples.length - 1)) * w;
      const y = h / 2 - samples[i] * (h * 0.42);
      if (i === 0) scopeCtx.moveTo(x, y);
      else scopeCtx.lineTo(x, y);
    }
    scopeCtx.stroke();
  }
  drawScope(new Array(256).fill(0));

  // --- 4. Bottom-Left: Editable Waveshaper / Wavefolder ---
  const shaperArea = document.createElement('div');
  shaperArea.className = 'shaper-area';

  const shaperCol = document.createElement('div');
  shaperCol.className = 'shaper-col';

  const shaperBox = document.createElement('div');
  shaperBox.className = 'shaper-box';
  const shaperTag = document.createElement('div');
  shaperTag.className = 'box-tag';
  shaperTag.textContent = 'SHAPER';
  const shaperCanvas = document.createElement('canvas');
  shaperCanvas.width = 218;
  shaperCanvas.height = 218;
  shaperBox.appendChild(shaperCanvas);
  shaperBox.appendChild(shaperTag);
  shaperCol.appendChild(shaperBox);

  const CURVE_LEN = 65;
  const curve = new Array(CURVE_LEN).fill(0).map((_, i) => {
    const x = (i / 32) - 1;
    return Math.tanh(x * 3.0);
  });

  const shaperCtx = shaperCanvas.getContext('2d');
  function drawCurve() {
    const w = shaperCanvas.width;
    const h = shaperCanvas.height;
    shaperCtx.clearRect(0, 0, w, h);

    shaperCtx.strokeStyle = 'rgba(255,255,255,0.09)';
    shaperCtx.lineWidth = 1;
    shaperCtx.beginPath();
    shaperCtx.moveTo(w / 2, 0);
    shaperCtx.lineTo(w / 2, h);
    shaperCtx.moveTo(0, h / 2);
    shaperCtx.lineTo(w, h / 2);
    shaperCtx.stroke();

    shaperCtx.strokeStyle = '#ff443b';
    shaperCtx.lineWidth = 1.75;
    shaperCtx.beginPath();
    for (let i = 0; i < CURVE_LEN; i++) {
      const x = (i / (CURVE_LEN - 1)) * w;
      const y = (1 - (curve[i] * 0.5 + 0.5)) * h;
      if (i === 0) shaperCtx.moveTo(x, y);
      else shaperCtx.lineTo(x, y);
    }
    shaperCtx.stroke();
  }

  function sendCurve() {
    patchConnection.sendEventOrValue('shaperCurve', curve.slice());
  }

  let lastDrawIdx = null;
  function paintCurve(clientX, clientY) {
    const rect = shaperCanvas.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const idx = Math.round(nx * (CURVE_LEN - 1));
    const val = (1 - ny) * 2 - 1;

    if (lastDrawIdx !== null && Math.abs(idx - lastDrawIdx) > 1) {
      const step = idx > lastDrawIdx ? 1 : -1;
      const startVal = curve[lastDrawIdx];
      const span = Math.abs(idx - lastDrawIdx);
      for (let i = 0; i <= span; i++) {
        curve[lastDrawIdx + i * step] = startVal + (val - startVal) * (i / span);
      }
    } else {
      curve[idx] = val;
    }
    lastDrawIdx = idx;
    drawCurve();
    sendCurve();
  }

  shaperCanvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    shaperCanvas.setPointerCapture(e.pointerId);
    lastDrawIdx = null;
    paintCurve(e.clientX, e.clientY);
    const onMove = (ev) => paintCurve(ev.clientX, ev.clientY);
    const onUp = () => {
      lastDrawIdx = null;
      shaperCanvas.removeEventListener('pointermove', onMove);
      shaperCanvas.removeEventListener('pointerup', onUp);
    };
    shaperCanvas.addEventListener('pointermove', onMove);
    shaperCanvas.addEventListener('pointerup', onUp);
  });

  const shaperControls = document.createElement('div');
  shaperControls.className = 'shaper-controls';

  const modeRow = document.createElement('div');
  modeRow.className = 'shaper-row';

  const presetRow = document.createElement('div');
  presetRow.className = 'shaper-row';

  const foldSide = document.createElement('div');
  foldSide.className = 'fold-side hidden';
  foldSide.appendChild(makeBarSlider({
    id: 'foldSync', label: 'Sync', min: 0.5, max: 8.0, log: false, fmt: (v) => `${v.toFixed(2)}x`
  }));
  foldSide.appendChild(makeBarSlider({
    id: 'foldDuty', label: 'Duty', min: 0.05, max: 0.95, log: false, fmt: (v) => `${Math.round(v * 100)}%`
  }));

  const shaperPresets = [
    { name: 'TANH', fn: (x) => Math.tanh(x * 3.0) },
    { name: 'FOLD', fn: (x) => Math.sin(x * Math.PI * 1.5) },
    { name: 'CLIP', fn: (x) => Math.max(-1, Math.min(1, x * 2.5)) },
    { name: 'LIN',  fn: (x) => x },
  ];
  const foldPresets = [
    { name: 'SINE',     fn: (x) => Math.sin((x + 1) * Math.PI) },
    { name: 'LIN FOLD', fn: (x) => 1 - 2 * Math.abs(x) },
    { name: 'WRAP',     fn: (x) => x },
    { name: 'STEP',     fn: (x) => Math.round(x * 3) / 3 },
  ];

  function renderShaperControls() {
    const isFold = Math.round(state.shaperMode) === 1;
    shaperTag.textContent = isFold ? 'WAVEFOLD' : 'SHAPER';
    foldSide.classList.toggle('hidden', !isFold);

    modeRow.innerHTML = '';
    ['SHAPER', 'FOLD'].forEach((label, idx) => {
      const btn = document.createElement('button');
      btn.className = `chip-btn accent ${Math.round(state.shaperMode) === idx ? 'active' : ''}`;
      btn.textContent = label;
      btn.addEventListener('click', () => {
        setParam('shaperMode', idx);
        renderShaperControls();
      });
      modeRow.appendChild(btn);
    });

    presetRow.innerHTML = '';
    (isFold ? foldPresets : shaperPresets).forEach((p) => {
      const btn = document.createElement('button');
      btn.className = 'chip-btn';
      btn.textContent = p.name;
      btn.addEventListener('click', () => {
        for (let i = 0; i < CURVE_LEN; i++) {
          curve[i] = p.fn((i / 32) - 1);
        }
        drawCurve();
        sendCurve();
      });
      presetRow.appendChild(btn);
    });
  }

  shaperControls.appendChild(modeRow);
  shaperControls.appendChild(presetRow);
  shaperCol.appendChild(shaperControls);

  shaperArea.appendChild(shaperCol);
  shaperArea.appendChild(foldSide);
  grid.appendChild(shaperArea);

  renderShaperControls();
  drawCurve();

  // --- Wire Cmajor Listeners ---
  patchConnection.addEndpointListener('scopeData', (data) => {
    drawScope(data);
  });

  Object.keys(state).forEach((id) => {
    patchConnection.addParameterListener(id, (value) => {
      state[id] = value;
      if (knobUpdaters[id]) knobUpdaters[id](value);
      if (id === 'filterType') renderSliders();
      if (id === 'shaperMode') renderShaperControls();
    });
    patchConnection.requestParameterValue(id);
  });

  sendCurve();
  return root;
}