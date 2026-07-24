const {renderContentBlock, renderExerciseBlock} = require('./render-blocks')

function renderPartie(partie, numero, total) {
  const contenuHtml = (partie.contenu || []).map((b, i) => renderContentBlock(b, i)).join('\n')

  let requiredKeys = []
  let answers = {}
  const exercicesHtml = (partie.exercices || [])
    .map((ex, i) => {
      const {html, requiredKeys: keys, answers: exAnswers} = renderExerciseBlock(ex, numero, i + 1)
      requiredKeys = requiredKeys.concat(keys)
      answers = {...answers, ...exAnswers}
      return html
    })
    .join('\n')

  const slideHtml = `
  <div class="obj-slide${numero === 1 ? ' active' : ''}" id="slide-s${numero}">
    <span class="slide-progress-tag"><i class="mdi mdi-map-marker-path"></i> Partie ${numero} / ${total} — ${partie.groupe || ''}</span>
    <h2 class="section"><span class="sec-num">${numero}</span>${partie.titre}</h2>
    ${partie.introduction ? `<div class="lead reveal">${partie.introduction}</div>` : ''}
    ${contenuHtml}
    <div class="train-mandatory">
      <div class="train-mandatory-hd">
        <h4><i class="mdi mdi-lock-check-outline"></i> Entraînement obligatoire — validez pour ${numero === total ? 'terminer le module' : `débloquer la partie ${numero + 1}`}</h4>
        <span class="tm-count" data-tm-count="${numero}">0/${requiredKeys.length} validés</span>
      </div>
      <div class="train-mandatory-body">${exercicesHtml}</div>
    </div>
    <div class="slide-nav-bar">
      <button class="btn-nav prev" data-action="prev-section" ${numero === 1 ? 'disabled' : ''}><i class="mdi mdi-chevron-left"></i> Précédent</button>
      <div class="snb-center">
        <div class="snb-hint" data-hint-for="${numero}"><i class="mdi mdi-lock-outline"></i> Validez les ${requiredKeys.length} exercices ci-dessus pour continuer</div>
        <div class="snb-counter">Partie ${numero} / ${total}</div>
      </div>
      ${
        numero === total
          ? `<button class="btn-nav finish" data-action="finish" style="display:none"><i class="mdi mdi-check-circle"></i> Terminer le module</button>`
          : `<button class="btn-nav next" data-action="next-section" disabled>Suivant <i class="mdi mdi-chevron-right"></i></button>`
      }
    </div>
  </div>`

  const sideNavHtml = `<a class="sn-link${numero === 1 ? ' current' : ' locked'}" data-idx="${numero}">
    <span class="sn-num">${numero === 1 ? '1' : '<i class="mdi mdi-lock"></i>'}</span>
    <span class="sn-txt">${partie.titre}</span>
  </a>`

  return {slideHtml, sideNavHtml, requiredKeys, answers, groupe: partie.groupe}
}

module.exports = {renderPartie}
