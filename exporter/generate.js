#!/usr/bin/env node
require('dotenv').config()
const fs = require('fs')
const path = require('path')
const Handlebars = require('handlebars')
const {createClient} = require('@sanity/client')

const {MODULE_BY_SLUG_QUERY, ALL_MODULES_QUERY} = require('./lib/queries')
const {renderPartie} = require('./lib/render-partie')

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token: process.env.SANITY_API_TOKEN, // lecture seule suffit
  useCdn: false, // false = toujours la dernière version publiée
})

function renderAboutTab(mod) {
  const tags = (mod.tags || []).map((t) => `<span class="tag">${t}</span>`).join('')
  const objCards = (mod.objectifsPedagogiques || [])
    .map(
      (o) => `<div class="obj-card">
        <h5><i class="mdi mdi-${o.icone || 'target'}"></i> ${o.titre}</h5>
        <ul>${(o.points || []).map((p) => `<li>${p}</li>`).join('')}</ul>
      </div>`
    )
    .join('')
  const description = (mod.descriptionLongue || [])
    .map((b) => `<p class="reveal">${(b.children || []).map((c) => c.text).join('')}</p>`)
    .join('')
  return `<div class="about-grid">
    <div>
      ${description}
      <div>${tags}</div>
    </div>
    <div><div class="side-card"><h4><i class="mdi mdi-target"></i> Objectifs pédagogiques</h4>${objCards}</div></div>
  </div>`
}

async function generateModule(slug) {
  const mod = await client.fetch(MODULE_BY_SLUG_QUERY, {slug})
  if (!mod) throw new Error(`Module introuvable pour le slug "${slug}"`)
  if (!mod.publie) {
    console.warn(`⚠️  Le module "${slug}" n'est pas marqué "Publié" dans Sanity — export quand même.`)
  }

  const total = mod.parties.length
  let sideNavHtml = ''
  let slidesHtml = ''
  let allRequiredKeys = []
  let allAnswers = {}
  const sectionsData = []
  let currentGroup = null

  mod.parties.forEach((partie, i) => {
    const numero = i + 1
    const {slideHtml, sideNavHtml: navHtml, requiredKeys, answers, groupe} = renderPartie(partie, numero, total)

    if (groupe !== currentGroup) {
      currentGroup = groupe
      sideNavHtml += `<div class="sn-group"><div class="sn-group-title">${groupe || ''}</div>`
    }
    sideNavHtml += navHtml
    // ferme le groupe si la partie suivante change de groupe (ou fin de liste)
    const next = mod.parties[i + 1]
    if (!next || next.groupe !== groupe) sideNavHtml += `</div>`

    slidesHtml += slideHtml
    allRequiredKeys = allRequiredKeys.concat(requiredKeys)
    allAnswers = {...allAnswers, ...answers}
    sectionsData.push({numero, requiredKeys})
  })

  const dataJson = JSON.stringify({
    totalSections: total,
    sections: sectionsData,
    answers: allAnswers,
  })

  const runtimeEngineJs = fs.readFileSync(path.join(__dirname, 'lib/runtime-engine.js'), 'utf-8')
  const stylesCss = fs.readFileSync(path.join(__dirname, 'templates/styles.css'), 'utf-8')
  const templateSrc = fs.readFileSync(path.join(__dirname, 'templates/shell.hbs'), 'utf-8')
  const template = Handlebars.compile(templateSrc, {noEscape: true})

  const html = template({
    module: {
      title: mod.title,
      subtitle: mod.subtitle,
      ordreModule: mod.ordreModule,
      duree: mod.duree,
      niveau: mod.niveau,
      totalParties: total,
      heroImageUrl: mod.heroImageUrl || '',
      licence: mod.licence,
      shareUrl: `https://cyberpilote.aniti.fr/module/${mod.slug}`,
    },
    aboutHtml: renderAboutTab(mod),
    sideNavHtml,
    slidesHtml,
    dataJson,
    runtimeEngineJs,
    stylesCss,
    currentYear: new Date().getFullYear(),
  })

  const outDir = path.join(__dirname, '..', 'dist')
  fs.mkdirSync(outDir, {recursive: true})
  const outPath = path.join(outDir, `${mod.slug}.html`)
  fs.writeFileSync(outPath, html, 'utf-8')
  console.log(`✅  Généré : ${outPath}`)
  return outPath
}

async function main() {
  const arg = process.argv[2]
  if (!arg || arg === '--all') {
    const modules = await client.fetch(ALL_MODULES_QUERY)
    for (const m of modules) {
      await generateModule(m.slug)
    }
  } else {
    await generateModule(arg)
  }
}

main().catch((err) => {
  console.error('❌ Échec de la génération :', err.message)
  process.exit(1)
})
