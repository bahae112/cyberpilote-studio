// Requête GROQ : un module + toutes ses parties, dans l'ORDRE défini dans le
// tableau "parties" du document module (l'ordre d'édition dans Sanity Studio
// = l'ordre d'affichage dans le .html généré).
const MODULE_BY_SLUG_QUERY = /* groq */ `
*[_type == "module" && slug.current == $slug][0]{
  title,
  "slug": slug.current,
  subtitle,
  programme,
  ordreModule,
  duree,
  niveau,
  tags,
  "heroImageUrl": heroImage.asset->url,
  descriptionLongue,
  objectifsPedagogiques,
  licence,
  publie,
  parties[]->{
    titre,
    groupe,
    introduction,
    contenu[]{
      ...,
      _type == "image" => { "url": asset->url }
    },
    exercices[]{
      ...
    }
  }
}
`

// Liste tous les modules (utile pour un export "tout générer d'un coup")
const ALL_MODULES_QUERY = /* groq */ `
*[_type == "module"] | order(ordreModule asc){
  "slug": slug.current,
  title,
  publie
}
`

module.exports = {MODULE_BY_SLUG_QUERY, ALL_MODULES_QUERY}
