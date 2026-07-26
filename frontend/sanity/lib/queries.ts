import {defineQuery} from 'next-sanity'

export const settingsQuery = defineQuery(`*[_type == "settings"][0]`)

const postFields = /* groq */ `
  _id,
  "status": select(_originalId in path("drafts.**") => "draft", "published"),
  "title": coalesce(title, "Untitled"),
  "slug": slug.current,
  excerpt,
  coverImage,
  "date": coalesce(date, _updatedAt),
  "author": author->{firstName, lastName, picture},
`

const linkReference = /* groq */ `
  _type == "link" => {
    "page": page->slug.current,
    "post": post->slug.current
  }
`

const linkFields = /* groq */ `
  link {
      ...,
      ${linkReference}
      }
`

export const getPageQuery = defineQuery(`
  *[_type == 'page' && slug.current == $slug][0]{
    _id,
    _type,
    name,
    slug,
    heading,
    subheading,
    "pageBuilder": pageBuilder[]{
      ...,
      _type == "callToAction" => {
        ...,
        button {
          ...,
          ${linkFields}
        }
      },
      _type == "infoSection" => {
        content[]{
          ...,
          markDefs[]{
            ...,
            ${linkReference}
          }
        }
      },
    },
  }
`)

export const sitemapData = defineQuery(`
  *[_type == "page" || _type == "post" && defined(slug.current)] | order(_type asc) {
    "slug": slug.current,
    _type,
    _updatedAt,
  }
`)

export const allPostsQuery = defineQuery(`
  *[_type == "post" && defined(slug.current)] | order(date desc, _updatedAt desc) {
    ${postFields}
  }
`)

export const morePostsQuery = defineQuery(`
  *[_type == "post" && _id != $skip && defined(slug.current)] | order(date desc, _updatedAt desc) [0...$limit] {
    ${postFields}
  }
`)

export const postQuery = defineQuery(`
  *[_type == "post" && slug.current == $slug] [0] {
    content[]{
    ...,
    markDefs[]{
      ...,
      ${linkReference}
    }
  },
    ${postFields}
  }
`)

export const postPagesSlugs = defineQuery(`
  *[_type == "post" && defined(slug.current)]
  {"slug": slug.current}
`)

export const pagesSlugs = defineQuery(`
  *[_type == "page" && defined(slug.current)]
  {"slug": slug.current}
`)

// ═══════════════════════════════════════════════════
//  REQUÊTE POUR RÉCUPÉRER UN MODULE DE FORMATION
// ═══════════════════════════════════════════════════

export const getTrainingModuleQuery = defineQuery(`
  *[_type == "trainingModule" && slug.current == $slug][0] {
    _id,
    _type,
    title,
    name,
    description,
    heading,
    subheading,
    slug,
    "sections": sections[]->{
      _id,
      _type,
      title,
      description,
      order,
      "body": body[]{
        ...,
        // Les widgets (waveform, spectrum, nic, drift, nd) sont inclus automatiquement
        // via le spread, car ils ont des champs spécifiques (modes, thresholds, etc.)
        // On pourrait ajouter explicitement leurs champs si besoin, mais le spread suffit.
      },
      "exercises": exercises[]->{
        ...,
        // Tous les champs des exercices sont récupérés : _type, questions, statements,
        // scenarios, exerciseKey, etc. Le spread fonctionne pour les tableaux d'objets.
      }
    }
  }
`)