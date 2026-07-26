import type {Metadata} from 'next'
import Script from 'next/script'
import {sanityFetch} from '@/sanity/lib/live'
import {
  getPageQuery,
  pagesSlugs,
  // Ajoutez une requête pour récupérer un module
  getTrainingModuleQuery,
} from '@/sanity/lib/queries'
import {GetPageQueryResult} from '@/sanity.types'
import PageBuilderPage from '@/app/components/PageBuilder'
import {PageOnboarding} from '@/app/components/Onboarding'

// ──────────────────────────────────────────────────────────────
// 1. Génération des chemins statiques (inchangée)
// ──────────────────────────────────────────────────────────────
export async function generateStaticParams() {
  const {data} = await sanityFetch({
    query: pagesSlugs,
    perspective: 'published',
    stega: false,
  })
  return data
}

// ──────────────────────────────────────────────────────────────
// 2. Métadonnées (adaptées au module ou à la page classique)
// ──────────────────────────────────────────────────────────────
export async function generateMetadata(props: PageProps<'/[slug]'>): Promise<Metadata> {
  const params = await props.params
  // On tente d'abord de récupérer un module
  const {data: module} = await sanityFetch({
    query: getTrainingModuleQuery,
    params,
    stega: false,
  })

  if (module) {
    return {
      title: module.title || module.name,
      description: module.description || module.heading,
    }
  }

  // Sinon, page classique
  const {data: page} = await sanityFetch({
    query: getPageQuery,
    params,
    stega: false,
  })

  return {
    title: page?.name,
    description: page?.heading,
  }
}

// ──────────────────────────────────────────────────────────────
// 3. Composant principal
// ──────────────────────────────────────────────────────────────
export default async function Page(props: PageProps<'/[slug]'>) {
  const params = await props.params

  // Récupère le module (si c'en est un)
  const {data: module} = await sanityFetch({
    query: getTrainingModuleQuery,
    params,
  })

  // Si c'est un module de formation → affichage spécial avec cyberpilote
  if (module?._id) {
    return <TrainingModulePage module={module} />
  }

  // Sinon, comportement existant (page classique)
  const {data: page} = await sanityFetch({query: getPageQuery, params})

  if (!page?._id) {
    return (
      <div className="py-40">
        <PageOnboarding />
      </div>
    )
  }

  return (
    <div className="my-12 lg:my-24">
      <div className="container">
        <div className="pb-6 border-b border-gray-100">
          <div className="max-w-3xl">
            <h1 className="text-4xl text-gray-900 sm:text-5xl lg:text-7xl">
              {page.heading}
            </h1>
            <p className="mt-4 text-base lg:text-lg leading-relaxed text-gray-600 uppercase font-light">
              {page.subheading}
            </p>
          </div>
        </div>
      </div>
      <PageBuilderPage page={page as GetPageQueryResult} />
    </div>
  )
}

// ──────────────────────────────────────────────────────────────
// 4. Composant dédié aux modules de formation
// ──────────────────────────────────────────────────────────────
function TrainingModulePage({module}: {module: any}) {
  // On construit le squelette HTML attendu par cyberpilote.js
  // Les ID et classes sont importants : le script les utilise.
  return (
    <>
      {/* Barre latérale de navigation */}
      <aside className="sidebar sn-sidebar">
        <div className="sn-header">
          <span className="sn-title">CYBERPILOTE</span>
          <span className="sn-module-name">{module.title || module.name}</span>
        </div>
        <nav className="sn-nav">
          {/* Les liens seront remplis dynamiquement par le script */}
          <div id="sn-links-container"></div>
        </nav>
        <div className="sn-footer">
          <div className="sn-score">
            <span>Score : </span>
            <span id="scoreVal">0</span>
          </div>
          <div className="sn-progress">
            <div className="sn-bar" id="sn-bar-fill" style={{width: '0%'}}></div>
          </div>
        </div>
      </aside>

      {/* Contenu principal */}
      <main className="main-content">
        <div className="slides-container">
          {/* Les slides seront générées par le script */}
          <div id="slides-wrapper"></div>
        </div>

        {/* Boutons de navigation (le script les active) */}
        <div className="nav-buttons">
          <button className="btn-nav prev" onClick={() => window.prevSection?.()}>
            ← Précédent
          </button>
          <button className="btn-nav next" onClick={() => window.nextSection?.()}>
            Suivant →
          </button>
          <button id="finishBtn" style={{display: 'none'}}>
            Terminer
          </button>
        </div>

        {/* Éléments pour le toast (optionnel) */}
        <div id="toast" className="toast hidden"></div>
      </main>

      {/* Inclusion du script cyberpilote */}
      <Script
        src="/js/cyberpilote.js"
        strategy="afterInteractive"
        // Le script utilise window.location.search pour trouver le slug,
        // donc pas besoin de lui passer de paramètre.
      />
    </>
  )
}