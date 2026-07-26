/* ════════════════════════════════════════════════════════════════
   CYBERPILOTE — Moteur de rendu dynamique Sanity
   Ce fichier lit le contenu depuis Sanity (trainingModule -> sections
   -> body[] + exercises[]) et construit toute la page : nav latérale,
   slides, simulateurs configurables, exercices notés.
   ════════════════════════════════════════════════════════════════ */

/* ─────────────────── CONFIGURATION (à adapter) ─────────────────── */
const SANITY_PROJECT_ID = '4kxzks59';
const SANITY_DATASET = 'production';
const SANITY_API_VERSION = 'v2024-01-01';
// Slug par défaut du module à afficher. Peut être surchargé avec ?slug=... dans l'URL.
const DEFAULT_MODULE_SLUG = 'gnss-brouillage-leurrage';
// Domaine utilisé UNIQUEMENT pour générer les liens de partage (onglet "Partager").
const PUBLIC_SITE_DOMAIN = 'https://cyberpilote.aniti.fr';

function getModuleSlug(){
  const params = new URLSearchParams(window.location.search);
  return params.get('slug') || DEFAULT_MODULE_SLUG;
}

/* ─────────────────── HELPERS ─────────────────── */
function escapeHtml(str){
  if(str===null||str===undefined) return '';
  return String(str).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}
function nl2p(str){
  // découpe un texte multi-lignes en paragraphes <p>
  return String(str||'').split(/\n{2,}/).map(p=>`<p class="reveal">${escapeHtml(p).replace(/\n/g,'<br>')}</p>`).join('');
}
function sanitizeId(str){
  let s = String(str||'').replace(/[^a-zA-Z0-9_]/g,'_');
  if(!/^[a-zA-Z_]/.test(s)) s = 'x_'+s;
  return s;
}
function severityClass(sev){
  return sev==='bad' ? 'status-bad' : (sev==='warn' ? 'status-warn' : 'status-ok');
}

/* ─────────────────── FETCH SANITY ─────────────────── */
async function fetchModule(slug){
  const query = `*[_type=="trainingModule" && slug.current==$slug][0]{
    ...,
    "sections": sections[]->{...}
  }`;
  const url = `https://${SANITY_PROJECT_ID}.apicdn.sanity.io/${SANITY_API_VERSION}/data/query/${SANITY_DATASET}`
    + `?query=${encodeURIComponent(query)}&$slug=${encodeURIComponent(JSON.stringify(slug))}`;
  const res = await fetch(url);
  if(!res.ok){
    const body = await res.text().catch(()=> '');
    throw new Error(`HTTP ${res.status} ${res.statusText}\n${body}`);
  }
  const json = await res.json();
  return json.result;
}

/* ─────────────────── ÉTAT GLOBAL ─────────────────── */
let moduleData = null;
let sections = [];                 // sections triées par "order"
let requiredKeysBySection = {};    // idx (1-based) -> [keys]
let keyToSection = {};             // key -> idx
let allExerciseKeys = [];
let completedKeys = new Set();
let score = 0;
let currentSection = 1;
let unlockedMax = 1;
let TOTAL_SECTIONS = 0;
const WIDGETS = {};   // instanceId -> config/state des simulateurs
const EXERCISES = {}; // instanceId -> config/state des exercices
const initQueue = []; // callbacks à exécuter une fois le HTML inséré dans le DOM

/* ─────────────────── COLLECTE DES CLÉS NOTÉES ─────────────────── */
function collectRequiredKeys(exercise){
  switch(exercise._type){
    case 'qcmExercise': return (exercise.questions||[]).map(q=>q.key).filter(Boolean);
    case 'trueFalseExercise': return (exercise.statements||[]).map(s=>s.key).filter(Boolean);
    case 'discriminationExercise': return (exercise.scenarios||[]).map(s=>s.key).filter(Boolean);
    case 'associationExercise': return exercise.exerciseKey ? [exercise.exerciseKey] : [];
    case 'decisionTreeExercise': return exercise.exerciseKey ? [exercise.exerciseKey] : [];
    case 'caseStudyExercise': return exercise.exerciseKey ? [exercise.exerciseKey] : [];
    case 'ctfExercise': return exercise.exerciseKey ? [exercise.exerciseKey] : [];
    default: return [];
  }
}

function buildKeyMaps(){
  requiredKeysBySection = {}; keyToSection = {}; allExerciseKeys = [];
  sections.forEach((sec, i)=>{
    const idx = i+1;
    const keys = [];
    (sec.exercises||[]).forEach(ex=>{
      collectRequiredKeys(ex).forEach(k=>{ keys.push(k); keyToSection[k]=idx; });
    });
    requiredKeysBySection[idx] = keys;
    allExerciseKeys = allExerciseKeys.concat(keys);
  });
}

/* ─────────────────── MOTEUR DE SCORE ─────────────────── */
function addScore(key){
  if(!key || completedKeys.has(key)) return;
  completedKeys.add(key);
  score++;
  const scoreValEl = document.getElementById('scoreVal');
  const snScoreValEl = document.getElementById('sn-score-val');
  if(scoreValEl) scoreValEl.textContent = score;
  if(snScoreValEl) snScoreValEl.textContent = score;
  const pct = allExerciseKeys.length ? (score/allExerciseKeys.length*100) : 0;
  const snBar = document.getElementById('sn-bar-fill');
  const stripBar = document.getElementById('scoreBarFill');
  if(snBar) snBar.style.width = pct+'%';
  if(stripBar) stripBar.style.width = pct+'%';
  refreshTrainCounts();
  const sIdx = keyToSection[key];
  if(sIdx) checkSectionUnlock(sIdx);
}

function refreshTrainCounts(){
  for(let i=1;i<=TOTAL_SECTIONS;i++){
    const req = requiredKeysBySection[i]||[];
    const done = req.filter(k=>completedKeys.has(k)).length;
    const el = document.getElementById('tm-count-'+i);
    if(el) el.textContent = done+'/'+req.length+' validés';
  }
}

function checkSectionUnlock(idx){
  const req = requiredKeysBySection[idx]||[];
  const done = req.length===0 || req.every(k=>completedKeys.has(k));
  if(done) unlockSlideCompletion(idx);
  if(idx===currentSection) updateNavButtons();
}

function unlockSlideCompletion(idx){
  const link = document.querySelector(`.sn-link[data-idx="${idx}"]`);
  if(link) link.classList.add('done');
  if(idx===unlockedMax && idx<TOTAL_SECTIONS){
    unlockedMax = idx+1;
    const nextLink = document.querySelector(`.sn-link[data-idx="${unlockedMax}"]`);
    if(nextLink){
      nextLink.classList.remove('locked');
      const num = nextLink.querySelector('.sn-num');
      if(num) num.innerHTML = unlockedMax;
    }
  }
}

function updateNavButtons(){
  const req = requiredKeysBySection[currentSection]||[];
  const done = req.length===0 || req.every(k=>completedKeys.has(k));
  const slide = document.getElementById('slide-s'+currentSection);
  if(!slide) return;
  const nextBtn = slide.querySelector('.btn-nav.next');
  const hint = slide.querySelector('.snb-hint');
  const prevBtn = slide.querySelector('.btn-nav.prev');
  if(prevBtn) prevBtn.disabled = (currentSection===1);
  if(nextBtn) nextBtn.disabled = !done;
  if(hint) hint.classList.toggle('hidden', done);
  if(currentSection===TOTAL_SECTIONS){
    const finishBtn = document.getElementById('finishBtn');
    if(done && finishBtn){ if(nextBtn) nextBtn.style.display='none'; finishBtn.style.display='inline-flex'; }
  }
}

/* ─────────────────── NAVIGATION ENTRE SECTIONS ─────────────────── */
function gotoSection(idx){
  if(idx>unlockedMax){
    showToast("Termine d'abord l'entraînement de la partie en cours pour débloquer la suite.");
    return;
  }
  document.querySelectorAll('.obj-slide').forEach(s=>s.classList.remove('active'));
  const slide = document.getElementById('slide-s'+idx);
  if(slide) slide.classList.add('active');
  document.querySelectorAll('.sn-link').forEach(l=>l.classList.remove('current'));
  const link = document.querySelector(`.sn-link[data-idx="${idx}"]`);
  if(link) link.classList.add('current');
  currentSection = idx;
  updateNavButtons();
  const mc = document.querySelector('.main-content');
  if(mc) mc.scrollIntoView({behavior:'smooth', block:'start'});
  setTimeout(reveal, 150);
}
function nextSection(){ if(currentSection<TOTAL_SECTIONS) gotoSection(currentSection+1); }
function prevSection(){ if(currentSection>1) gotoSection(currentSection-1); }
function markDone(btn){
  btn.innerHTML = '<i class="mdi mdi-check-circle"></i> MODULE TERMINÉ';
  btn.disabled = true; btn.style.opacity='.85'; btn.style.cursor='default';
  showToast('Félicitations ! Module entièrement validé.');
}

/* ════════════════════════════════════════════════════════════════
   RENDU DU CONTENU PÉDAGOGIQUE — section.body[]
   (block texte standard, callout, compareTable, procedure, + 5 widgets)
   ════════════════════════════════════════════════════════════════ */

/* ---- Portable Text (type "block") ---- */
function renderSpans(children, markDefs){
  return (children||[]).map(span=>{
    let text = escapeHtml(span.text||'');
    (span.marks||[]).forEach(mark=>{
      if(mark==='strong') text = `<strong>${text}</strong>`;
      else if(mark==='em') text = `<em>${text}</em>`;
      else if(mark==='underline') text = `<u>${text}</u>`;
      else {
        const def = (markDefs||[]).find(d=>d._key===mark);
        if(def && def._type==='link' && def.href){
          text = `<a href="${escapeHtml(def.href)}" target="_blank" rel="noopener" style="color:var(--primary);text-decoration:underline">${text}</a>`;
        }
      }
    });
    return text;
  }).join('');
}

function renderPortableText(blocks){
  let html=''; let listBuffer=[]; let listType=null;
  function flushList(){
    if(listBuffer.length){
      const tag = listType==='number' ? 'ol' : 'ul';
      html += `<${tag} class="reveal" style="margin:0 0 14px 20px">`
        + listBuffer.map(li=>`<li style="list-style:${listType==='number'?'decimal':'disc'};margin-bottom:5px;font-size:14px;color:var(--dark)">${li}</li>`).join('')
        + `</${tag}>`;
      listBuffer=[]; listType=null;
    }
  }
  (blocks||[]).forEach(b=>{
    if(b.listItem){
      if(listType && listType!==b.listItem) flushList();
      listType = b.listItem;
      listBuffer.push(renderSpans(b.children, b.markDefs));
      return;
    }
    flushList();
    const text = renderSpans(b.children, b.markDefs);
    if(!text) return;
    if(b.style==='h3') html += `<h3 class="step reveal"><span class="step-ico"><i class="mdi mdi-chevron-right-circle-outline"></i></span> ${text}</h3>`;
    else if(b.style==='h4') html += `<h4 class="sub reveal">${text}</h4>`;
    else if(b.style==='blockquote') html += `<div class="lead reveal">${text}</div>`;
    else html += `<p class="reveal">${text}</p>`;
  });
  flushList();
  return html;
}

/* ---- Callout ---- */
function renderCallout(item){
  const variant = item.variant || 'info';
  const defaultIcons = {info:'mdi-information', warning:'mdi-alert', danger:'mdi-alert-octagon', success:'mdi-shield-check'};
  let icon = item.icon || defaultIcons[variant] || 'mdi-information';
  if(!icon.startsWith('mdi-')) icon = 'mdi-'+icon;
  return `<div class="callout ${escapeHtml(variant)} reveal"><i class="mdi ${escapeHtml(icon)}"></i><p>${nl2pInline(item.text)}</p></div>`;
}
function nl2pInline(str){
  return escapeHtml(str||'').replace(/\n/g,'<br>');
}

/* ---- Tableau comparatif ---- */
function renderCompareTable(item){
  const headers = item.headers||[];
  const rows = item.rows||[];
  let html = '<table class="compare-table reveal"><thead><tr>';
  headers.forEach(h=> html += `<th>${escapeHtml(h)}</th>`);
  html += '</tr></thead><tbody>';
  rows.forEach(r=>{
    html += '<tr>';
    (r.cells||[]).forEach(c=> html += `<td>${escapeHtml(c)}</td>`);
    html += '</tr>';
  });
  html += '</tbody></table>';
  return html;
}

/* ---- Procédure numérotée ---- */
function renderProcedure(item){
  let html = '<div class="procedure reveal">';
  if(item.title) html += `<h4><i class="mdi mdi-format-list-checks"></i> ${escapeHtml(item.title)}</h4>`;
  html += '<div class="proc-steps">';
  (item.steps||[]).forEach((s,i)=>{
    html += `<div class="proc-step"><div class="proc-num">${i+1}</div><p>${escapeHtml(s)}</p></div>`;
  });
  html += '</div></div>';
  return html;
}

/* ---- Dispatcher body[] ---- */
function renderBody(body){
  let html=''; let blockBuffer=[];
  function flushBlocks(){ if(blockBuffer.length){ html += renderPortableText(blockBuffer); blockBuffer=[]; } }
  (body||[]).forEach(item=>{
    if(item._type==='block'){ blockBuffer.push(item); return; }
    flushBlocks();
    switch(item._type){
      case 'callout': html += renderCallout(item); break;
      case 'compareTable': html += renderCompareTable(item); break;
      case 'procedure': html += renderProcedure(item); break;
      case 'waveformWidget': html += renderWaveformWidget(item); break;
      case 'spectrumAnalyzerWidget': html += renderSpectrumWidget(item); break;
      case 'nicGaugeWidget': html += renderNicWidget(item); break;
      case 'driftRadarWidget': html += renderDriftWidget(item); break;
      case 'ndMockWidget': html += renderNdWidget(item); break;
      default: break;
    }
  });
  flushBlocks();
  return html;
}

/* ════════════════════════════════════════════════════════════════
   LES 5 SIMULATEURS — configurables depuis Sanity
   ════════════════════════════════════════════════════════════════ */

function drawGridAxis(ctx,w,h,labels){
  ctx.strokeStyle='rgba(255,255,255,.06)'; ctx.lineWidth=1;
  for(let x=0;x<w;x+=40){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke(); }
  for(let y=0;y<h;y+=28){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }
  ctx.fillStyle='rgba(255,255,255,.28)'; ctx.font='9px Roboto Condensed';
  (labels||[]).forEach((lab,i)=>{ ctx.fillText(lab,4,h-6-i*28); });
}

/* ---------- 1. Oscilloscope (waveformWidget) ---------- */
function renderWaveformWidget(item){
  const id = sanitizeId(item._key);
  const modes = item.modes||[];
  const legend = item.legend||[];
  const title = item.title || 'SIMULATEUR — OSCILLOSCOPE L1';
  const subtitle = item.subtitle || '';
  WIDGETS[id] = {type:'waveform', modes, currentShape:'clean', t:0};

  const btnHtml = modes.map((m,i)=>`<button class="sim-toggle-btn ${i===0?'active':''}" id="wf_${id}_btn_${escapeHtml(m.key)}" data-action="widget-mode" data-widget="${id}" data-mode="${escapeHtml(m.key)}"><i class="mdi ${escapeHtml(m.buttonIcon||'')}"></i> ${escapeHtml(m.buttonLabel)}</button>`).join('');
  const legendHtml = legend.map(l=>`<span><i style="background:${escapeHtml(l.colorHex||'#3ad0ff')}"></i>${escapeHtml(l.label||'')}</span>`).join('');

  initQueue.push(()=>{ initWaveformCanvas(id); if(modes[0]) setWidgetMode(id, modes[0].key); });

  return `<div class="sim-box reveal">
    <div class="sim-top"><div class="dots"><span class="r"></span><span class="y"></span><span class="g"></span></div><span style="color:rgba(255,255,255,.6);font-size:12px;letter-spacing:1px">${escapeHtml(title)}</span><span class="ph-label">${escapeHtml(subtitle)}</span></div>
    <div class="sim-body">
      <div class="sim-toggle-row">${btnHtml}</div>
      <div class="sim-flex">
        <div class="sim-canvas-wrap"><canvas id="wf_${id}_canvas" width="640" height="170"></canvas></div>
        <div class="sim-info">
          <div id="wf_${id}_status" class="status-ok"></div>
          <div class="big" id="wf_${id}_cn0"></div>
          <div>C/N₀ (rapport porteuse/bruit)<br><span id="wf_${id}_desc"></span></div>
        </div>
      </div>
      <div class="sim-legend">${legendHtml}</div>
    </div>
  </div>`;
}
function initWaveformCanvas(id){
  const canvas = document.getElementById('wf_'+id+'_canvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  function draw(){
    const reg = WIDGETS[id]; if(!reg) return;
    const w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);
    drawGridAxis(ctx,w,h,['0','20','40 dB-Hz']);
    const thresholdY = h-1-((25/50)*h);
    ctx.strokeStyle='rgba(234,185,13,.5)'; ctx.setLineDash([5,4]);
    ctx.beginPath(); ctx.moveTo(0,thresholdY); ctx.lineTo(w,thresholdY); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath();
    for(let x=0;x<w;x++){
      let y=h/2;
      if(reg.currentShape==='clean'){ y += Math.sin((x+reg.t)*0.08)*14; }
      else if(reg.currentShape==='noisy'){ y += Math.sin((x+reg.t)*0.08)*8 + (Math.random()-0.5)*54; }
      else if(reg.currentShape==='distorted'){ y += Math.sin((x+reg.t)*0.08)*14 + Math.sin((x+reg.t)*0.021)*22; }
      if(x===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    }
    ctx.strokeStyle = reg.currentShape==='noisy' ? '#ff5b5b' : (reg.currentShape==='distorted' ? '#eab90d' : '#3ad0ff');
    ctx.lineWidth=1.6; ctx.stroke();
    reg.t += 2;
    requestAnimationFrame(draw);
  }
  draw();
}
function setWidgetModeWaveform(id, key, btnEl){
  const reg = WIDGETS[id]; if(!reg) return;
  const mode = reg.modes.find(m=>m.key===key); if(!mode) return;
  reg.currentShape = mode.waveShape || 'clean';
  reg.modes.forEach(m=>{
    const btn = document.getElementById(`wf_${id}_btn_${m.key}`);
    if(btn) btn.classList.toggle('active', m.key===key);
  });
  const statusEl = document.getElementById('wf_'+id+'_status');
  if(statusEl){ statusEl.textContent = mode.statusText||''; statusEl.className = severityClass(mode.statusSeverity); }
  const cn0El = document.getElementById('wf_'+id+'_cn0'); if(cn0El) cn0El.textContent = mode.cn0Value||'';
  const descEl = document.getElementById('wf_'+id+'_desc'); if(descEl) descEl.textContent = mode.description||'';
}

/* ---------- 2. Analyseur de spectre (spectrumAnalyzerWidget) ---------- */
function renderSpectrumWidget(item){
  const id = sanitizeId(item._key);
  const title = item.title || 'ANALYSEUR DE SPECTRE';
  const subtitle = item.subtitle || '';
  const sliderLabel = item.sliderLabel || '';
  const freqLabel = item.frequencyLabel || 'L1 1575.42 MHz';
  const baseCn0 = (item.baseCn0!==undefined && item.baseCn0!==null) ? item.baseCn0 : 45;
  const minCn0 = (item.minCn0!==undefined && item.minCn0!==null) ? item.minCn0 : 8;
  const thresholds = (item.statusThresholds||[]).slice().sort((a,b)=>a.belowCn0-b.belowCn0);
  WIDGETS[id] = {type:'spectrum', baseCn0, minCn0, thresholds, freqLabel, power:0, t:0};

  initQueue.push(()=>{ initSpectrumCanvas(id); updateSpectrum(id, 0); });

  return `<div class="sim-box reveal">
    <div class="sim-top"><div class="dots"><span class="r"></span><span class="y"></span><span class="g"></span></div><span style="color:rgba(255,255,255,.6);font-size:12px;letter-spacing:1px">${escapeHtml(title)}</span><span class="ph-label">${escapeHtml(subtitle)}</span></div>
    <div class="sim-body">
      <label for="spec_${id}_slider">${escapeHtml(sliderLabel)}</label>
      <input type="range" id="spec_${id}_slider" min="0" max="100" value="0" data-action="spectrum-slider" data-widget="${id}">
      <div class="sim-flex">
        <div class="sim-canvas-wrap"><canvas id="spec_${id}_canvas" width="640" height="170"></canvas></div>
        <div class="sim-info">
          <div class="big" id="spec_${id}_cn0"></div>
          <div>C/N₀ mesuré<br><span id="spec_${id}_status" class="status-ok"></span></div>
        </div>
      </div>
      <div class="sim-legend"><span><i style="background:#3ad0ff"></i>Porteuse satellite</span><span><i style="background:#ff5b5b"></i>Plancher de bruit du brouilleur</span></div>
    </div>
  </div>`;
}
function initSpectrumCanvas(id){
  const canvas = document.getElementById('spec_'+id+'_canvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  function draw(){
    const reg = WIDGETS[id]; if(!reg) return;
    const w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);
    drawGridAxis(ctx,w,h,[]);
    const bars=48, gap=2, barW=(w/bars)-gap;
    const noiseFloor = reg.power*0.011;
    for(let i=0;i<bars;i++){
      const centerDist = Math.abs(i-bars/2);
      let peak=0;
      if(centerDist<2){ peak = Math.max(0, 0.85-reg.power*0.009); }
      const noise = noiseFloor*(0.55+Math.random()*0.5);
      const val = Math.min(1, Math.max(noise, peak));
      const barH = val*(h-14);
      const x = i*(barW+gap);
      let color;
      if(peak>noise+0.05) color='#3ad0ff';
      else if(val>0.7) color='#ff5b5b';
      else if(val>0.35) color='#eab90d';
      else color='#2f6f8f';
      ctx.fillStyle=color;
      ctx.fillRect(x,h-8-barH,barW,barH);
    }
    ctx.fillStyle='rgba(255,255,255,.35)'; ctx.font='9px Roboto Condensed';
    ctx.fillText(reg.freqLabel||'', w/2-40, h-1);
    reg.t+=1;
    requestAnimationFrame(draw);
  }
  draw();
}
function updateSpectrum(id, value){
  const reg = WIDGETS[id]; if(!reg) return;
  const power = parseInt(value,10)||0;
  reg.power = power;
  const cn0 = Math.max(reg.minCn0, Math.round(reg.baseCn0 - (power/100)*(reg.baseCn0-reg.minCn0)));
  const cn0El = document.getElementById('spec_'+id+'_cn0');
  if(cn0El) cn0El.textContent = cn0+' dB-Hz';
  let status = {statusText:'SIGNAL VERROUILLÉ', statusSeverity:'ok'};
  for(const t of reg.thresholds){ if(cn0 < t.belowCn0){ status = t; break; } }
  const statusEl = document.getElementById('spec_'+id+'_status');
  if(statusEl){ statusEl.textContent = status.statusText; statusEl.className = severityClass(status.statusSeverity); }
}

/* ---------- 3. Jauge NIC (nicGaugeWidget) ---------- */
function renderNicWidget(item){
  const id = sanitizeId(item._key);
  const title = item.title || 'SIMULATEUR';
  const subtitle = item.subtitle || 'NIC live';
  const sliderLabel = item.sliderLabel || '';
  const min = (item.sliderMin!==undefined && item.sliderMin!==null) ? item.sliderMin : 0;
  const max = (item.sliderMax!==undefined && item.sliderMax!==null) ? item.sliderMax : 11;
  const def = (item.sliderDefault!==undefined && item.sliderDefault!==null) ? item.sliderDefault : max;
  const radiusCaption = item.radiusCaption || "Rayon d'incertitude ADS-B :";
  const steps = (item.steps||[]).slice().sort((a,b)=>a.value-b.value);
  const stepMap = {}; steps.forEach(s=>{ stepMap[s.value]=s; });
  WIDGETS[id] = {type:'nic', min, max, steps, stepMap};

  initQueue.push(()=>{ updateNic(id, def); });

  return `<div class="sim-box reveal">
    <div class="sim-top"><div class="dots"><span class="r"></span><span class="y"></span><span class="g"></span></div><span style="color:rgba(255,255,255,.6);font-size:12px;letter-spacing:1px">${escapeHtml(title)}</span><span class="ph-label">${escapeHtml(subtitle)}</span></div>
    <div class="sim-body">
      <label for="nic_${id}_slider">${escapeHtml(sliderLabel)}</label>
      <input type="range" id="nic_${id}_slider" min="${min}" max="${max}" value="${def}" data-action="nic-slider" data-widget="${id}">
      <div class="sim-flex">
        <div class="nic-ring-wrap">
          <div style="position:relative;width:140px;height:140px;margin:0 auto;border-radius:50%;background:#000">
            <div id="nic_${id}_circle" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);border-radius:50%;background:rgba(0,120,255,.08);border:1px solid rgba(0,180,255,.5);width:20px;height:20px;transition:width .3s,height .3s"></div>
            <span style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);color:#00ff88;font-size:18px">✈</span>
          </div>
          <div style="text-align:center;color:rgba(255,255,255,.4);font-size:10px;margin-top:8px;letter-spacing:1px">RAYON D'INCERTITUDE</div>
        </div>
        <div class="sim-info" style="flex:1 1 260px">
          <div class="big" id="nic_${id}_val"></div>
          <div id="nic_${id}_desc"></div>
          <div class="nic-gauge-wrap">
            <div class="nic-linear"><div class="nic-pointer" id="nic_${id}_pointer"></div></div>
            <div class="nic-linear-scale"><span>${min}</span><span>${max}</span></div>
          </div>
          <div style="margin-top:2px;font-size:11px;color:rgba(255,255,255,.4)">${escapeHtml(radiusCaption)}</div>
          <div style="font-size:15px;color:var(--cockpit-accent)" id="nic_${id}_radius"></div>
        </div>
      </div>
    </div>
  </div>`;
}
function updateNic(id, value){
  const reg = WIDGETS[id]; if(!reg) return;
  const v = Math.round(parseFloat(value));
  let step = reg.stepMap[v];
  if(!step && reg.steps.length){
    // valeur la plus proche définie (en dessous, sinon la première disponible)
    const below = reg.steps.filter(s=>s.value<=v).pop();
    step = below || reg.steps[0];
  }
  if(!step) step = {description:'', radiusLabel:'', colorHex:'#00d060'};
  const valEl = document.getElementById('nic_'+id+'_val');
  if(valEl){ valEl.textContent = v; valEl.style.color = step.colorHex||'#00d060'; }
  const descEl = document.getElementById('nic_'+id+'_desc'); if(descEl) descEl.textContent = step.description||'';
  const radEl = document.getElementById('nic_'+id+'_radius'); if(radEl) radEl.textContent = step.radiusLabel||'';
  const circle = document.getElementById('nic_'+id+'_circle');
  if(circle){
    const range = reg.max - reg.min || 1;
    const size = Math.max(16, Math.min(120, ((reg.max-v)/range)*104+16));
    circle.style.width = size+'px'; circle.style.height = size+'px';
    circle.style.borderColor = step.colorHex||'#00d060';
    circle.style.background = (v<=Math.round(reg.min+range*0.27)) ? 'rgba(193,0,31,0.12)' : (v<=Math.round(reg.min+range*0.55) ? 'rgba(234,185,13,0.1)' : 'rgba(0,208,96,0.08)');
  }
  const pointer = document.getElementById('nic_'+id+'_pointer');
  if(pointer){ const range = reg.max-reg.min || 1; pointer.style.left = (((v-reg.min)/range)*100)+'%'; }
}

/* ---------- 4. Radar de dérive (driftRadarWidget) ---------- */
function renderDriftWidget(item){
  const id = sanitizeId(item._key);
  const title = item.title || 'RADAR DE DÉRIVE';
  const subtitle = item.subtitle || '';
  const sliderLabel = item.sliderLabel || '';
  const min = (item.sliderMin!==undefined && item.sliderMin!==null) ? item.sliderMin : 0;
  const max = (item.sliderMax!==undefined && item.sliderMax!==null) ? item.sliderMax : 60;
  const driftPerSecond = (item.driftPerSecond!==undefined && item.driftPerSecond!==null) ? item.driftPerSecond : 0.75;
  const trackReal = item.trackLabelReal || 'IRS (position réelle)';
  const trackFake = item.trackLabelFake || 'GPS affiché (leurré)';
  const thresholds = (item.statusThresholds||[]).slice().sort((a,b)=>a.belowNm-b.belowNm);
  WIDGETS[id] = {type:'drift', min, max, driftPerSecond, thresholds};

  initQueue.push(()=>{ updateDrift(id, min); });

  return `<div class="sim-box reveal">
    <div class="sim-top"><div class="dots"><span class="r"></span><span class="y"></span><span class="g"></span></div><span style="color:rgba(255,255,255,.6);font-size:12px;letter-spacing:1px">${escapeHtml(title)}</span><span class="ph-label">${escapeHtml(subtitle)}</span></div>
    <div class="sim-body">
      <label for="drift_${id}_slider">${escapeHtml(sliderLabel)}</label>
      <input type="range" id="drift_${id}_slider" min="${min}" max="${max}" value="${min}" data-action="drift-slider" data-widget="${id}">
      <div class="sim-flex">
        <div class="sim-canvas-wrap"><canvas id="drift_${id}_canvas" width="640" height="170"></canvas></div>
        <div class="sim-info">
          <div class="big" id="drift_${id}_val"></div>
          <div>Écart position GPS affichée / IRS réelle<br><span id="drift_${id}_status" class="status-ok"></span></div>
        </div>
      </div>
      <div class="sim-legend"><span><i style="background:#3ad0ff"></i>${escapeHtml(trackReal)}</span><span><i style="background:var(--warning)"></i>${escapeHtml(trackFake)}</span></div>
    </div>
  </div>`;
}
function drawDrift(canvas, driftPx){
  const ctx = canvas.getContext('2d');
  const w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h);
  const midY=h/2;
  ctx.strokeStyle='rgba(255,255,255,.05)'; ctx.lineWidth=1;
  for(let x=20;x<w-10;x+=44){ ctx.beginPath(); ctx.moveTo(x,10); ctx.lineTo(x,h-22); ctx.stroke(); }
  for(let y=10;y<h-22;y+=28){ ctx.beginPath(); ctx.moveTo(20,y); ctx.lineTo(w-10,y); ctx.stroke(); }
  ctx.fillStyle='rgba(255,255,255,.3)'; ctx.font='9px Roboto Condensed';
  for(let i=0;i<=4;i++){ ctx.fillText((i*20)+' NM', 22+i*(w-40)/4, h-8); }
  ctx.beginPath(); ctx.moveTo(20,midY); ctx.lineTo(w-20,midY);
  ctx.strokeStyle='#3ad0ff'; ctx.lineWidth=2; ctx.stroke();
  ctx.beginPath(); ctx.setLineDash([6,5]); ctx.moveTo(20,midY);
  for(let x=20;x<=w-20;x++){
    const progress=(x-20)/(w-40);
    const y=midY-progress*driftPx;
    ctx.lineTo(x,y);
  }
  ctx.strokeStyle='#eab90d'; ctx.lineWidth=2; ctx.stroke(); ctx.setLineDash([]);
  ctx.font='16px sans-serif';
  ctx.fillStyle='#3ad0ff'; ctx.fillText('✈', w-32, midY+6);
  ctx.fillStyle='#eab90d'; ctx.fillText('✈', w-32, midY-driftPx+6);
}
function updateDrift(id, value){
  const reg = WIDGETS[id]; if(!reg) return;
  const t = parseFloat(value)||0;
  const canvas = document.getElementById('drift_'+id+'_canvas');
  if(canvas) drawDrift(canvas, t*0.85);
  const nm = Math.round(t*reg.driftPerSecond);
  const valEl = document.getElementById('drift_'+id+'_val'); if(valEl) valEl.textContent = nm+' NM';
  let status = {statusText:'Décalage critique — GPS suspect, basculer sur IRS', statusSeverity:'bad'};
  for(const th of reg.thresholds){ if(nm < th.belowNm){ status = th; break; } }
  const statusEl = document.getElementById('drift_'+id+'_status');
  if(statusEl){ statusEl.textContent = status.statusText; statusEl.className = severityClass(status.statusSeverity); }
}

/* ---------- 5. Écran ND cockpit (ndMockWidget) ---------- */
function renderNdWidget(item){
  const id = sanitizeId(item._key);
  const title = item.title || 'MAQUETTE COCKPIT';
  const subtitle = item.subtitle || 'Navigation Display';
  const headingLabel = item.headingLabel || '';
  const modes = item.modes||[];
  WIDGETS[id] = {type:'nd', modes};

  const btnHtml = modes.map((m,i)=>`<button class="sim-toggle-btn ${i===0?'active':''}" id="nd_${id}_btn_${escapeHtml(m.key)}" data-action="widget-mode" data-widget="${id}" data-mode="${escapeHtml(m.key)}"><i class="mdi ${escapeHtml(m.buttonIcon||'')}"></i> ${escapeHtml(m.buttonLabel)}</button>`).join('');

  initQueue.push(()=>{ if(modes[0]) setWidgetMode(id, modes[0].key); });

  return `<div class="sim-box reveal">
    <div class="sim-top"><div class="dots"><span class="r"></span><span class="y"></span><span class="g"></span></div><span style="color:rgba(255,255,255,.6);font-size:12px;letter-spacing:1px">${escapeHtml(title)}</span><span class="ph-label">${escapeHtml(subtitle)}</span></div>
    <div class="sim-body">
      <div class="sim-toggle-row">${btnHtml}</div>
      <div class="nd-mock">
        <div class="nd-screen" id="nd_${id}_screen">
          <div class="nd-ticks"></div>
          <div class="nd-status" id="nd_${id}_status"></div>
          <div class="nd-ring ring1"></div><div class="nd-ring ring2"></div><div class="nd-ring ring3"></div>
          <span class="nd-ring-label" style="top:29%;left:52%;font-size:8.5px;color:rgba(0,255,140,.45)">10</span>
          <span class="nd-ring-label" style="top:14%;left:52%;font-size:8.5px;color:rgba(0,255,140,.45)">20</span>
          <span class="nd-ring-label" style="top:2%;left:52%;font-size:8.5px;color:rgba(0,255,140,.45)">40</span>
          <div class="nd-acft" id="nd_${id}_acft">✈</div>
          <div class="nd-hdg">${escapeHtml(headingLabel)}</div>
        </div>
        <div class="sim-info"><p id="nd_${id}_explain" style="color:rgba(255,255,255,.75)"></p></div>
      </div>
    </div>
  </div>`;
}

/* ---------- Dispatcher générique pour les widgets à boutons (waveform / nd) ---------- */
function setWidgetMode(id, key, btnEl){
  const reg = WIDGETS[id]; if(!reg) return;
  if(reg.type==='waveform'){ setWidgetModeWaveform(id, key, btnEl); return; }
  if(reg.type==='nd'){ setWidgetModeNd(id, key, btnEl); return; }
}
function setWidgetModeNd(id, key){
  const reg = WIDGETS[id]; if(!reg) return;
  const mode = reg.modes.find(m=>m.key===key); if(!mode) return;
  reg.modes.forEach(m=>{
    const btn = document.getElementById(`nd_${id}_btn_${m.key}`);
    if(btn) btn.classList.toggle('active', m.key===key);
  });
  const screen = document.getElementById('nd_'+id+'_screen');
  const statusEl = document.getElementById('nd_'+id+'_status');
  const acftEl = document.getElementById('nd_'+id+'_acft');
  const explainEl = document.getElementById('nd_'+id+'_explain');
  if(screen){
    screen.classList.remove('nd-jam','nd-spoof');
    if(mode.statusSeverity==='bad') screen.classList.add('nd-jam');
    else if(mode.statusSeverity==='warn') screen.classList.add('nd-spoof');
  }
  if(statusEl) statusEl.textContent = mode.statusText||'';
  if(acftEl){
    const offset = (mode.aircraftOffsetPercent!==undefined && mode.aircraftOffsetPercent!==null) ? mode.aircraftOffsetPercent : 50;
    acftEl.style.left = offset+'%';
    acftEl.style.opacity = mode.aircraftFaded ? '.2' : '1';
  }
  if(explainEl) explainEl.textContent = mode.explanation||'';
}