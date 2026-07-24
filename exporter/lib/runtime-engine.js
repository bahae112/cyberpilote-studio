/* Moteur générique CyberPilote — ne contient AUCUN contenu pédagogique.
   Toutes les réponses/textes viennent de window.CYBERPILOTE_DATA, injecté
   par l'exporter à partir de Sanity. Ce fichier ne change jamais entre modules. */
(function () {
  const DATA = window.CYBERPILOTE_DATA || {sections: [], answers: {}, totalSections: 0}
  const TOTAL = DATA.totalSections
  let currentSection = 1
  let unlockedMax = 1
  let score = 0
  const completed = new Set()
  const allKeys = DATA.sections.flatMap((s) => s.requiredKeys)

  document.getElementById('scoreMax') && (document.getElementById('scoreMax').textContent = allKeys.length)

  function addScore(key) {
    if (completed.has(key)) return
    completed.add(key)
    score++
    document.getElementById('scoreVal').textContent = score
    document.getElementById('sn-score-val').textContent = score
    const pct = (score / allKeys.length) * 100
    document.getElementById('sn-bar-fill').style.width = pct + '%'
    document.getElementById('scoreBarFill').style.width = pct + '%'
    refreshTrainCounts()
    checkSectionUnlock()
  }

  function refreshTrainCounts() {
    DATA.sections.forEach((s) => {
      const done = s.requiredKeys.filter((k) => completed.has(k)).length
      const el = document.querySelector(`[data-tm-count="${s.numero}"]`)
      if (el) el.textContent = `${done}/${s.requiredKeys.length} validés`
    })
  }

  function currentReq() {
    return DATA.sections.find((s) => s.numero === currentSection).requiredKeys
  }

  function checkSectionUnlock() {
    const done = currentReq().every((k) => completed.has(k))
    if (done) unlockSection(currentSection)
    updateNavButtons()
  }

  function unlockSection(idx) {
    const link = document.querySelector(`.sn-link[data-idx="${idx}"]`)
    if (link) link.classList.add('done')
    if (idx === unlockedMax && idx < TOTAL) {
      unlockedMax = idx + 1
      const nextLink = document.querySelector(`.sn-link[data-idx="${unlockedMax}"]`)
      if (nextLink) {
        nextLink.classList.remove('locked')
        nextLink.querySelector('.sn-num').textContent = unlockedMax
      }
    }
  }

  function updateNavButtons() {
    const done = currentReq().every((k) => completed.has(k))
    const slide = document.getElementById('slide-s' + currentSection)
    const nextBtn = slide.querySelector('.btn-nav.next')
    const hint = slide.querySelector('.snb-hint')
    const prevBtn = slide.querySelector('.btn-nav.prev')
    if (prevBtn) prevBtn.disabled = currentSection === 1
    if (nextBtn) nextBtn.disabled = !done
    if (hint) hint.classList.toggle('hidden', done)
    if (currentSection === TOTAL && done) {
      const finishBtn = slide.querySelector('.btn-nav.finish')
      if (nextBtn) nextBtn.style.display = 'none'
      if (finishBtn) finishBtn.style.display = 'inline-flex'
    }
  }

  function gotoSection(idx) {
    if (idx > unlockedMax) return showToast("Terminez d'abord l'entraînement de la partie en cours.")
    document.querySelectorAll('.obj-slide').forEach((s) => s.classList.remove('active'))
    document.getElementById('slide-s' + idx).classList.add('active')
    document.querySelectorAll('.sn-link').forEach((l) => l.classList.remove('current'))
    const link = document.querySelector(`.sn-link[data-idx="${idx}"]`)
    if (link) link.classList.add('current')
    currentSection = idx
    updateNavButtons()
    document.querySelector('.main-content').scrollIntoView({behavior: 'smooth', block: 'start'})
    setTimeout(reveal, 150)
  }

  // ---------- Delegation globale des clics ----------
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-action]')
    if (!t) return handleNonActionClicks(e)
    const action = t.dataset.action
    if (action === 'next-section') return gotoSection(currentSection + 1)
    if (action === 'prev-section') return gotoSection(currentSection - 1)
    if (action === 'finish') return markDone(t)
    if (action === 'check-qcm') return checkQcm(t)
    if (action === 'disc-next') return navDisc(t.closest('[data-exercise="discrimination"]'), 1)
    if (action === 'disc-prev') return navDisc(t.closest('[data-exercise="discrimination"]'), -1)
    if (action === 'assoc-reset') return resetAssoc(t.closest('[data-exercise="association"]'))
    if (action === 'ctf-check') return checkCtf(t.closest('[data-exercise="ctf"]'))
    if (action === 'case-check') return checkCaseStudy(t.closest('[data-exercise="caseStudy"]'))
  })

  function handleNonActionClicks(e) {
    const navLink = e.target.closest('.sn-link')
    if (navLink) return gotoSection(parseInt(navLink.dataset.idx))
    const vfBtn = e.target.closest('.vf-btn')
    if (vfBtn) return checkVf(vfBtn)
    const discChoice = e.target.closest('.disc-choice')
    if (discChoice) return checkDisc(discChoice)
    const dtreeBtn = e.target.closest('.dtree-btn')
    if (dtreeBtn) return checkDecisionTree(dtreeBtn)
    const assocItem = e.target.closest('.assoc-item')
    if (assocItem) return handleAssocClick(assocItem)
    const accHead = e.target.closest('.acc-head')
    if (accHead) return accHead.parentElement.classList.toggle('open')
    const tabBtn = e.target.closest('.tab-btn')
    if (tabBtn) return switchTab(tabBtn.dataset.tab)
    const toggleSidebarBtn = e.target.closest('[data-toggle-sidebar]')
    if (toggleSidebarBtn) return document.getElementById('sideNav').classList.toggle('collapsed')
    const copyBtn = e.target.closest('.copy-btn')
    if (copyBtn) return doCopy(copyBtn)
  }

  // ---------- QCM ----------
  function checkQcm(btn) {
    btn.dataset.keys.split(',').forEach((key) => {
      const ans = DATA.answers[key]
      const sel = document.querySelector(`input[name="${key}"]:checked`)
      const fb = document.querySelector(`[data-feedback-for="${key}"]`)
      document.querySelectorAll(`input[name="${key}"]`).forEach((r) => {
        const opt = r.closest('.qcm-opt')
        opt.classList.remove('correct', 'wrong')
        if (r.value === ans.correct) opt.classList.add('correct')
        else if (sel === r) opt.classList.add('wrong')
      })
      if (!sel || sel.value !== ans.correct) {
        if (fb) {
          fb.textContent = 'Incorrect. ' + ans.explanation
          fb.className = 'qcm-feedback show ko'
        }
      } else {
        if (fb) {
          fb.textContent = 'Correct ! ' + ans.explanation
          fb.className = 'qcm-feedback show ok'
        }
        addScore(key)
      }
    })
  }

  // ---------- Vrai/Faux ----------
  function checkVf(btn) {
    const item = btn.closest('.vf-item')
    const key = item.dataset.key
    const ans = DATA.answers[key]
    const chosen = btn.dataset.choice
    item.querySelectorAll('.vf-btn').forEach((b) => (b.style.pointerEvents = 'none'))
    const explain = item.querySelector('.vf-explain')
    if (chosen === ans.correct) {
      btn.classList.add('correct-ans')
      explain.classList.add('show')
      addScore(key)
    } else {
      btn.classList.add('wrong-ans')
      explain.classList.add('show')
    }
  }

  // ---------- Discrimination ----------
  function checkDisc(btn) {
    const wrap = btn.closest('.disc-scenario-wrap')
    const key = wrap.dataset.key
    const ans = DATA.answers[key]
    wrap.querySelectorAll('.disc-choice').forEach((b) => (b.style.pointerEvents = 'none'))
    const fb = wrap.querySelector('[data-feedback-for]')
    if (btn.dataset.choice === ans.correct) {
      btn.classList.add('selected-correct')
      fb.innerHTML = '<i class="mdi mdi-check-circle"></i> ' + ans.feedbackCorrect
      fb.className = 'disc-feedback show ok'
      addScore(key)
    } else {
      btn.classList.add('selected-wrong')
      fb.innerHTML = '<i class="mdi mdi-close-circle"></i> ' + ans.feedbackWrong
      fb.className = 'disc-feedback show ko'
    }
  }
  function navDisc(exercise, dir) {
    const wraps = [...exercise.querySelectorAll('.disc-scenario-wrap')]
    const currentIdx = wraps.findIndex((w) => w.style.display !== 'none')
    const nextIdx = Math.max(0, Math.min(wraps.length - 1, currentIdx + dir))
    wraps[currentIdx].style.display = 'none'
    wraps[nextIdx].style.display = 'block'
    exercise.querySelector('.disc-ctr').textContent = `Scénario ${nextIdx + 1} / ${wraps.length}`
    exercise.querySelector('[data-action="disc-prev"]').disabled = nextIdx === 0
    exercise.querySelector('[data-action="disc-next"]').disabled = nextIdx === wraps.length - 1
  }

  // ---------- Association ----------
  let assocSelection = null
  function handleAssocClick(el) {
    const exercise = el.closest('[data-exercise="association"]')
    if (el.classList.contains('assoc-def')) return matchAssoc(exercise, el)
    if (el.classList.contains('matched')) return
    exercise.querySelectorAll('.assoc-item:not(.assoc-def):not(.matched)').forEach((i) => i.classList.remove('selected'))
    el.classList.add('selected')
    assocSelection = el.dataset.id
  }
  function matchAssoc(exercise, defEl) {
    if (!assocSelection || defEl.classList.contains('matched')) return
    const srcEl = exercise.querySelector(`.assoc-item[data-id="${assocSelection}"]`)
    const expectedMatch = 'p' + [...exercise.querySelectorAll('.assoc-col:first-child .assoc-item')].findIndex(
      (i) => i.dataset.id === assocSelection
    )
    if (defEl.dataset.match === assocSelection) {
      defEl.classList.add('matched')
      srcEl.classList.remove('selected')
      srcEl.classList.add('matched')
      assocSelection = null
      const key = exercise.dataset.baseKey
      const pairCount = parseInt(exercise.dataset.pairCount)
      if (exercise.querySelectorAll('.assoc-item.matched').length === pairCount * 2) addScore(key)
    } else {
      defEl.classList.add('wrong-match')
      srcEl.classList.add('wrong-match')
      srcEl.classList.remove('selected')
      assocSelection = null
      setTimeout(() => {
        defEl.classList.remove('wrong-match')
        srcEl.classList.remove('wrong-match')
      }, 800)
    }
  }
  function resetAssoc(exercise) {
    exercise.querySelectorAll('.assoc-item').forEach((i) => i.classList.remove('matched', 'selected', 'wrong-match'))
    assocSelection = null
  }

  // ---------- Arbre de décision ----------
  function checkDecisionTree(btn) {
    const node = btn.closest('.dtree-node')
    const exercise = btn.closest('[data-exercise="decisionTree"]')
    const stepIndex = parseInt(node.dataset.stepIndex)
    const isCorrect = btn.dataset.correct === 'true'
    node.querySelectorAll('.dtree-btn').forEach((b) => (b.style.pointerEvents = 'none'))
    btn.classList.add(isCorrect ? 'selected-ok' : 'selected-bad')
    const feedbackData = JSON.parse(node.querySelector('.dtree-feedback-data').textContent)
    const choiceIdx = parseInt(btn.dataset.choice)
    const fb = node.querySelector('[data-feedback-index]')
    fb.classList.add('show')
    fb.className = 'dtree-feedback show ' + (isCorrect ? 'ok' : 'ko')
    fb.textContent = feedbackData[choiceIdx] || ''
    if (isCorrect) {
      const totalSteps = parseInt(exercise.dataset.stepCount)
      const nextNode = exercise.querySelector(`[data-step-index="${stepIndex + 1}"]`)
      if (nextNode) {
        nextNode.style.opacity = '1'
        nextNode.style.pointerEvents = 'auto'
      } else if (stepIndex === totalSteps - 1) {
        addScore(exercise.dataset.baseKey)
      }
    }
  }

  // ---------- CTF ----------
  function checkCtf(exercise) {
    const input = exercise.querySelector('.ctf-input')
    const res = exercise.querySelector('.ctf-result')
    const key = exercise.dataset.baseKey
    const ans = DATA.answers[key]
    const val = input.value.trim().toUpperCase()
    if (ans.flags.includes(val)) {
      res.innerHTML = '<i class="mdi mdi-trophy"></i> ' + ans.successMessage
      res.className = 'ctf-result show ok'
      addScore(key)
    } else {
      res.innerHTML = '<i class="mdi mdi-close"></i> ' + ans.failMessage
      res.className = 'ctf-result show ko'
    }
  }

  // ---------- Étude de cas ----------
  function checkCaseStudy(exercise) {
    const key = exercise.dataset.baseKey
    const ans = DATA.answers[key]
    const decision = exercise.querySelector(`input[name="${key}_decision"]:checked`)
    const fb = exercise.querySelector('[data-feedback]')
    const correctIdx = exercise.dataset.correctDecision
    if (!decision) {
      fb.textContent = 'Sélectionnez un critère de décision.'
      fb.className = 'disc-feedback show ko'
      return
    }
    if (decision.value === correctIdx) {
      fb.innerHTML = '<i class="mdi mdi-check-circle"></i> ' + ans.successMessage
      fb.className = 'disc-feedback show ok'
      addScore(key)
    } else {
      fb.innerHTML = '<i class="mdi mdi-close-circle"></i> ' + ans.failMessage
      fb.className = 'disc-feedback show ko'
    }
  }

  function markDone(btn) {
    btn.innerHTML = '<i class="mdi mdi-check-circle"></i> MODULE TERMINÉ'
    btn.disabled = true
    btn.style.opacity = '.85'
    showToast('Félicitations ! Module entièrement validé.')
  }

  // ---------- Tabs / Toast / Copy / Reveal ----------
  function switchTab(id) {
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'))
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'))
    document.getElementById('tab-' + id).classList.add('active')
    document.querySelector(`[data-tab="${id}"]`).classList.add('active')
    setTimeout(reveal, 300)
  }
  let toastTimer
  function showToast(msg) {
    const t = document.getElementById('toast')
    t.textContent = msg
    t.classList.add('show')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => t.classList.remove('show'), 2800)
  }
  function doCopy(btn) {
    const text = btn.previousElementSibling.textContent
    navigator.clipboard &&
      navigator.clipboard.writeText(text).then(() => {
        showToast('Copié dans le presse-papiers !')
      })
  }
  function reveal() {
    document.querySelectorAll('.reveal:not(.vis)').forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight - 50) el.classList.add('vis')
    })
  }
  window.addEventListener('scroll', reveal, {passive: true})
  window.addEventListener('load', reveal)
  setTimeout(reveal, 150)

  // init
  refreshTrainCounts()
  updateNavButtons()
})()
