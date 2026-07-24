// Convertit chaque type de bloc Sanity en HTML, en réutilisant EXACTEMENT
// les classes CSS et le comportement JS déjà définis dans le template
// GNSS d'origine (checkMiniQuiz, checkVF, checkDisc, etc. dans runtime-engine.js).
//
// Principe : le code (ce fichier) décide DU COMMENT afficher un bloc.
// Sanity décide QUEL contenu y mettre. L'encadrant ne touche jamais ce fichier.

function esc(str = '') {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

// Permet **gras** dans les textes simples saisis dans Sanity (type "text"/"string")
function md(str = '') {
  return esc(str).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
}

// ---------- BLOCS DE CONTENU (lecture) ----------

function renderCallout(b) {
  return `<div class="callout ${b.kind || 'info'} reveal">
    <i class="mdi mdi-${b.icon || 'information'}"></i>
    <p>${md(b.text)}</p>
  </div>`
}

function renderProcedure(b) {
  const steps = (b.steps || [])
    .map((s, i) => `<div class="proc-step"><div class="proc-num">${i + 1}</div><p>${md(s)}</p></div>`)
    .join('')
  return `<div class="procedure reveal">
    <h4><i class="mdi mdi-${b.icon || 'format-list-checks'}"></i> ${md(b.title || '')}</h4>
    <div class="proc-steps">${steps}</div>
  </div>`
}

function renderAccordion(b) {
  const items = (b.items || [])
    .map(
      (it, i) => `<div class="acc-item${i === 0 ? ' open' : ''}">
        <div class="acc-head" onclick="this.parentElement.classList.toggle('open')">
          <i class="mdi mdi-${it.icon || 'map-marker'}" style="color:var(--${it.color || 'primary'})"></i>
          ${md(it.title)} <i class="mdi mdi-chevron-down acc-ico"></i>
        </div>
        <div class="acc-body"><div class="acc-content">
          <p>${md(it.content || '')}</p>
          ${it.bullets && it.bullets.length ? `<ul>${it.bullets.map((x) => `<li>${md(x)}</li>`).join('')}</ul>` : ''}
        </div></div>
      </div>`
    )
    .join('')
  return `<div class="accordion reveal">${items}</div>`
}

function renderTable(b) {
  const head = `<tr>${(b.headers || []).map((h) => `<th>${md(h)}</th>`).join('')}</tr>`
  const rows = (b.rows || [])
    .map((r) => `<tr>${(r.cells || []).map((c) => `<td>${md(c)}</td>`).join('')}</tr>`)
    .join('')
  return `<table class="compare-table reveal"><thead>${head}</thead><tbody>${rows}</tbody></table>`
}

// Les simulations (canvas, oscilloscope, etc.) sont du CODE, pas du contenu :
// le "kind" choisi dans Sanity sélectionne le bon markup + moteur JS générique
// déjà présent dans runtime-engine.js. L'encadrant ne fait que choisir le type
// et rédiger le titre/légende.
function renderSimulation(b, uid) {
  const kinds = {
    waveform: `
      <div class="sim-box reveal" data-sim="waveform" data-uid="${uid}">
        <div class="sim-top"><div class="dots"><span class="r"></span><span class="y"></span><span class="g"></span></div>
        <span style="color:rgba(255,255,255,.6);font-size:12px;letter-spacing:1px">${md(b.title || 'SIMULATEUR')}</span></div>
        <div class="sim-body">
          <div class="sim-toggle-row">
            <button class="sim-toggle-btn active" data-mode="normal"><i class="mdi mdi-satellite-variant"></i> Signal normal</button>
            <button class="sim-toggle-btn jam-a" data-mode="jam"><i class="mdi mdi-radio-tower"></i> Simuler jamming</button>
            <button class="sim-toggle-btn spoof-a" data-mode="spoof"><i class="mdi mdi-ghost"></i> Simuler spoofing</button>
          </div>
          <div class="sim-flex">
            <div class="sim-canvas-wrap"><canvas class="wave-canvas" width="640" height="170"></canvas></div>
            <div class="sim-info">
              <div class="sim-status status-ok">SIGNAL NOMINAL</div>
              <div class="big sim-cn0">45 dB-Hz</div>
              <div class="sim-desc">Réception satellite propre, aucune perturbation.</div>
            </div>
          </div>
        </div>
      </div>`,
    jamSpectrum: `
      <div class="sim-box reveal" data-sim="jamSpectrum" data-uid="${uid}">
        <div class="sim-top"><div class="dots"><span class="r"></span><span class="y"></span><span class="g"></span></div>
        <span style="color:rgba(255,255,255,.6);font-size:12px;letter-spacing:1px">${md(b.title || 'ANALYSEUR DE SPECTRE')}</span></div>
        <div class="sim-body">
          <label>Puissance du brouilleur</label>
          <input type="range" class="jam-slider" min="0" max="100" value="0">
          <div class="sim-flex">
            <div class="sim-canvas-wrap"><canvas class="jam-canvas" width="640" height="170"></canvas></div>
            <div class="sim-info"><div class="big jam-cn0">45 dB-Hz</div><div class="jam-status status-ok">SIGNAL VERROUILLÉ</div></div>
          </div>
        </div>
      </div>`,
    spoofDrift: `
      <div class="sim-box reveal" data-sim="spoofDrift" data-uid="${uid}">
        <div class="sim-top"><div class="dots"><span class="r"></span><span class="y"></span><span class="g"></span></div>
        <span style="color:rgba(255,255,255,.6);font-size:12px;letter-spacing:1px">${md(b.title || 'RADAR DE DÉRIVE')}</span></div>
        <div class="sim-body">
          <label>Temps écoulé depuis le début du leurrage</label>
          <input type="range" class="spoof-slider" min="0" max="60" value="0">
          <div class="sim-flex">
            <div class="sim-canvas-wrap"><canvas class="spoof-canvas" width="640" height="170"></canvas></div>
            <div class="sim-info"><div class="big spoof-drift">0 NM</div><div class="spoof-status status-ok">Aucune alarme GPS déclenchée</div></div>
          </div>
        </div>
      </div>`,
    nic: `
      <div class="sim-box reveal" data-sim="nic" data-uid="${uid}">
        <div class="sim-body">
          <label>NIC VALUE</label>
          <input type="range" class="nic-slider" min="0" max="11" value="11">
          <div class="sim-flex">
            <div class="nic-ring-wrap"><div class="nic-circle-wrap"><div class="nic-circle"></div></div></div>
            <div class="sim-info"><div class="big nic-val">11</div><div class="nic-desc"></div></div>
          </div>
        </div>
      </div>`,
    ndMock: `
      <div class="sim-box reveal" data-sim="ndMock" data-uid="${uid}">
        <div class="sim-body">
          <div class="sim-toggle-row">
            <button class="sim-toggle-btn active" data-mode="normal">Normal</button>
            <button class="sim-toggle-btn jam-a" data-mode="jam">Jamming</button>
            <button class="sim-toggle-btn spoof-a" data-mode="spoof">Spoofing</button>
          </div>
          <div class="nd-mock"><div class="nd-screen"><div class="nd-status">GPS PRIMARY</div><div class="nd-acft">✈</div></div>
          <div class="sim-info nd-explain">Basculez les boutons pour observer l'effet.</div></div>
        </div>
      </div>`,
    orbit: `
      <div class="orbit-box reveal">
        <div class="orbit-stage">
          <div class="orbit-earth"></div>
          <div class="orbit-ring r1"><div class="orbit-sat"></div></div>
          <div class="orbit-ring r2"><div class="orbit-sat"></div></div>
          <div class="orbit-ring r3"><div class="orbit-sat"></div></div>
          <div class="orbit-caption">${md(b.caption || '')}</div>
        </div>
      </div>`,
  }
  return kinds[b.kind] || ''
}

function renderContentBlock(b, index) {
  switch (b._type) {
    case 'block':
      // texte riche standard Sanity -> on prend le texte brut simplement (Portable Text minimal)
      return `<p class="reveal">${(b.children || []).map((c) => esc(c.text)).join('')}</p>`
    case 'calloutBlock':
      return renderCallout(b)
    case 'procedureBlock':
      return renderProcedure(b)
    case 'accordionBlock':
      return renderAccordion(b)
    case 'compareTableBlock':
      return renderTable(b)
    case 'simulationBlock':
      return renderSimulation(b, `sim-${index}`)
    default:
      return ''
  }
}

// ---------- BLOCS D'EXERCICES ----------
// Chaque fonction retourne { html, requiredKeys, answerData } où answerData
// alimente le moteur JS générique (comparaison des réponses côté client).

function renderQcm(b, baseKey) {
  const keys = []
  const answers = {}
  const questionsHtml = (b.questions || [])
    .map((q, i) => {
      const key = `${baseKey}${i + 1}`
      keys.push(key)
      const correct = (q.options || []).find((o) => o.isCorrect)
      answers[key] = {type: 'qcm', correct: correct ? correct.label : null, explanation: q.explanation || ''}
      const opts = (q.options || [])
        .map(
          (o, oi) =>
            `<label class="qcm-opt"><input type="radio" name="${key}" value="${esc(o.label)}"> ${md(o.label)}</label>`
        )
        .join('')
      return `<div class="qcm-q" data-key="${key}">
        <div class="q-text">${md(q.text)}</div>
        <div class="qcm-opts">${opts}</div>
        <div class="qcm-feedback" data-feedback-for="${key}"></div>
      </div>`
    })
    .join('')
  return {
    html: `<div class="exercise"><div class="exercise-hd"><h3><i class="mdi mdi-help-circle-outline"></i> QCM</h3></div>
      <div class="exercise-body">
        ${questionsHtml}
        <div style="text-align:right;margin-top:10px"><button class="btn btn-primary btn-sm" data-action="check-qcm" data-keys="${keys.join(',')}"><i class="mdi mdi-check"></i> Valider</button></div>
      </div></div>`,
    requiredKeys: keys,
    answers,
  }
}

function renderVraiFaux(b, baseKey) {
  const keys = []
  const answers = {}
  const html = (b.statements || [])
    .map((s, i) => {
      const key = `${baseKey}${i + 1}`
      keys.push(key)
      answers[key] = {type: 'vf', correct: s.isTrue ? 'vrai' : 'faux'}
      return `<div class="vf-item" data-key="${key}">
        <div class="vf-stmt">${md(s.text)}</div>
        <div class="vf-opts">
          <button class="vf-btn vrai" data-choice="vrai">VRAI</button>
          <button class="vf-btn faux" data-choice="faux">FAUX</button>
        </div>
        <div class="vf-explain" data-explain-for="${key}"><strong>${s.isTrue ? 'VRAI.' : 'FAUX.'}</strong> ${md(s.explanation || '')}</div>
      </div>`
    })
    .join('')
  return {
    html: `<div class="exercise"><div class="exercise-hd"><h3><i class="mdi mdi-scale-balance"></i> Vrai / Faux</h3></div>
      <div class="exercise-body">${html}</div></div>`,
    requiredKeys: keys,
    answers,
  }
}

function renderDiscrimination(b, baseKey) {
  const keys = []
  const answers = {}
  const scenarios = (b.scenarios || [])
    .map((sc, i) => {
      const key = `${baseKey}${i + 1}`
      keys.push(key)
      answers[key] = {type: 'discrimination', correct: sc.correctAnswer, feedbackCorrect: sc.feedbackCorrect, feedbackWrong: sc.feedbackWrong}
      const lines = (sc.lines || [])
        .map((l) => (l.startsWith('[!]') ? `<div><span class="sc-alarm">${md(l.slice(3).trim())}</span></div>` : `<div>${md(l)}</div>`))
        .join('')
      return `<div class="disc-scenario-wrap" data-key="${key}" style="${i === 0 ? '' : 'display:none'}">
        <div class="disc-scenario"><div class="sc-label">${md(sc.label || `Scénario ${i + 1}`)}</div>${lines}</div>
        <div class="disc-choices">
          <div class="disc-choice jam-btn" data-choice="a">${esc(b.labelA || 'A')}</div>
          <div class="disc-choice spoof-btn" data-choice="b">${esc(b.labelB || 'B')}</div>
        </div>
        <div class="disc-feedback" data-feedback-for="${key}"></div>
      </div>`
    })
    .join('')
  return {
    html: `<div class="exercise" data-exercise="discrimination" data-base-key="${baseKey}" data-count="${keys.length}">
      <div class="exercise-hd"><h3><i class="mdi mdi-shuffle-variant"></i> Discrimination</h3></div>
      <div class="exercise-body">
        ${scenarios}
        <div class="disc-nav">
          <button class="btn btn-outline btn-sm" data-action="disc-prev" disabled>◀ Précédent</button>
          <span class="disc-ctr">Scénario 1 / ${keys.length}</span>
          <button class="btn btn-outline btn-sm" data-action="disc-next">Suivant ▶</button>
        </div>
      </div></div>`,
    requiredKeys: keys,
    answers,
  }
}

function renderAssociation(b, baseKey) {
  const left = (b.pairs || []).map((p, i) => `<div class="assoc-item" data-id="p${i}">${md(p.term)}</div>`).join('')
  const rightShuffled = [...(b.pairs || [])]
  const right = rightShuffled
    .map((p, i) => `<div class="assoc-item assoc-def" data-match="p${(b.pairs || []).indexOf(p)}">${md(p.definition)}</div>`)
    .join('')
  return {
    html: `<div class="exercise" data-exercise="association" data-base-key="${baseKey}" data-pair-count="${(b.pairs || []).length}">
      <div class="exercise-hd"><h3><i class="mdi mdi-graph-outline"></i> Association</h3></div>
      <div class="exercise-body">
        <div class="assoc-grid">
          <div class="assoc-col"><h5>${esc(b.columnLeftLabel || 'Terme')}</h5>${left}</div>
          <div class="assoc-col"><h5>${esc(b.columnRightLabel || 'Définition')}</h5>${right}</div>
        </div>
        <div style="text-align:right;margin-top:12px"><button class="btn btn-outline btn-sm" data-action="assoc-reset"><i class="mdi mdi-restore"></i> Réinitialiser</button></div>
      </div></div>`,
    requiredKeys: [baseKey],
    answers: {[baseKey]: {type: 'association'}},
  }
}

function renderDecisionTree(b, baseKey) {
  const nodes = (b.steps || [])
    .map((st, i) => {
      const choices = (st.choices || [])
        .map((c, ci) => `<button class="dtree-btn ${ci === 0 ? 'yes' : 'no'}" data-step="${i}" data-choice="${ci}" data-correct="${!!c.isCorrect}">${md(c.label)}</button>`)
        .join('')
      const feedbacks = (st.choices || []).map((c) => c.feedback || '')
      return `<div class="dtree-node${i === 0 ? '' : ''}" data-step-index="${i}" style="${i === 0 ? '' : 'opacity:.4;pointer-events:none'}">
        <div class="dn-q">${md(st.situation)}</div>
        <p style="font-size:13px;margin-bottom:10px">${md(st.question || '')}</p>
        <div class="dtree-choices">${choices}</div>
        <div class="dtree-feedback" data-feedback-index="${i}"></div>
        <script type="application/json" class="dtree-feedback-data">${JSON.stringify(feedbacks)}</script>
      </div>${i < (b.steps || []).length - 1 ? '<div class="dtree-connector">↓</div>' : ''}`
    })
    .join('')
  return {
    html: `<div class="exercise" data-exercise="decisionTree" data-base-key="${baseKey}" data-step-count="${(b.steps || []).length}">
      <div class="exercise-hd"><h3><i class="mdi mdi-source-branch"></i> Arbre de décision</h3></div>
      <div class="exercise-body"><p style="font-size:13px;color:var(--muted);margin-bottom:16px">${md(b.intro || '')}</p>${nodes}</div></div>`,
    requiredKeys: [baseKey],
    answers: {[baseKey]: {type: 'decisionTree'}},
  }
}

function renderCtf(b, baseKey) {
  return {
    html: `<div class="exercise" data-exercise="ctf" data-base-key="${baseKey}">
      <div class="exercise-hd"><h3><i class="mdi mdi-flag-variant"></i> ${md(b.title || 'Mini-CTF')}</h3></div>
      <div class="exercise-body">
        <div class="ctf-box">
          <p>${md(b.briefing)}</p>
          ${b.hint ? `<p style="color:rgba(255,255,255,.5);font-size:12px">Indice : ${md(b.hint)}</p>` : ''}
          <div class="ctf-input-wrap"><input type="text" class="ctf-input" placeholder="FLAG{...}"><button class="ctf-submit" data-action="ctf-check">Valider</button></div>
          <div class="ctf-result"></div>
        </div>
      </div></div>`,
    requiredKeys: [baseKey],
    answers: {
      [baseKey]: {
        type: 'ctf',
        flags: (b.acceptedFlags || []).map((f) => f.toUpperCase()),
        successMessage: b.successMessage || '',
        failMessage: b.failMessage || '',
      },
    },
  }
}

function renderCaseStudy(b, baseKey) {
  const checks = (b.checklistSteps || [])
    .map((c, i) => `<label class="qcm-opt"><input type="checkbox" data-check-index="${i}" ${c.shouldBeChecked ? 'data-should-check="true"' : ''}> ${md(c.label)}</label>`)
    .join('')
  const decisions = (b.decisionOptions || [])
    .map((d, i) => `<label class="qcm-opt"><input type="radio" name="${baseKey}_decision" value="${i}"> ${md(d.label)}</label>`)
    .join('')
  const correctIndex = (b.decisionOptions || []).findIndex((d) => d.isCorrect)
  return {
    html: `<div class="exercise" data-exercise="caseStudy" data-base-key="${baseKey}" data-correct-decision="${correctIndex}">
      <div class="exercise-hd"><h3><i class="mdi mdi-account-group-outline"></i> Étude de cas</h3></div>
      <div class="exercise-body">
        <div class="case-box">${md(b.scenario)}</div>
        <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px">${checks}</div>
        <div style="display:flex;flex-direction:column;gap:8px">${decisions}</div>
        <div style="text-align:right;margin-top:16px"><button class="btn btn-primary" data-action="case-check"><i class="mdi mdi-check"></i> Valider le briefing</button></div>
        <div class="disc-feedback" data-feedback></div>
      </div></div>`,
    requiredKeys: [baseKey],
    answers: {[baseKey]: {type: 'caseStudy', successMessage: b.successMessage || '', failMessage: b.failMessage || ''}},
  }
}

function renderExerciseBlock(b, partieIndex, exIndex) {
  const shortTypes = {
    qcmBlock: 'q',
    vraiFauxBlock: 'vf',
    discriminationBlock: 'disc',
    associationBlock: 'assoc',
    decisionTreeBlock: 'dtree',
    ctfBlock: 'ctf',
    caseStudyBlock: 'case',
  }
  const short = shortTypes[b._type] || 'x'
  const baseKey = b.exerciseKey || `s${partieIndex}_${short}${exIndex}`

  switch (b._type) {
    case 'qcmBlock':
      return renderQcm(b, baseKey)
    case 'vraiFauxBlock':
      return renderVraiFaux(b, baseKey)
    case 'discriminationBlock':
      return renderDiscrimination(b, baseKey)
    case 'associationBlock':
      return renderAssociation(b, baseKey)
    case 'decisionTreeBlock':
      return renderDecisionTree(b, baseKey)
    case 'ctfBlock':
      return renderCtf(b, baseKey)
    case 'caseStudyBlock':
      return renderCaseStudy(b, baseKey)
    default:
      return {html: '', requiredKeys: [], answers: {}}
  }
}

module.exports = {renderContentBlock, renderExerciseBlock, md, esc}
