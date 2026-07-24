import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'module',
  title: 'Module de formation',
  type: 'document',
  fields: [
    defineField({name: 'title', title: 'Titre', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'slug', title: 'Slug (identifiant URL / nom de fichier)', type: 'slug', options: {source: 'title'}, validation: (r) => r.required()}),
    defineField({name: 'subtitle', title: 'Sous-titre', type: 'string'}),
    defineField({
      name: 'programme',
      title: 'Programme',
      type: 'string',
      options: {list: ['GNSS', 'ACARS_CPDLC', 'Ingénierie sociale', 'EFB']},
    }),
    defineField({name: 'ordreModule', title: 'Numéro du module (1 à 4)', type: 'number'}),
    defineField({name: 'duree', title: 'Durée estimée', type: 'string', initialValue: '~50 min'}),
    defineField({
      name: 'niveau',
      title: 'Niveau',
      type: 'string',
      options: {list: ['Fondamental', 'Intermédiaire', 'Avancé']},
    }),
    defineField({name: 'tags', title: 'Tags', type: 'array', of: [{type: 'string'}]}),
    defineField({name: 'heroImage', title: 'Image de bannière (hero)', type: 'image'}),
    defineField({
      name: 'descriptionLongue',
      title: 'Description (onglet "À propos")',
      type: 'array',
      of: [{type: 'block'}],
    }),
    defineField({
      name: 'objectifsPedagogiques',
      title: 'Objectifs pédagogiques (cartes)',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'objectifGroupe',
          fields: [
            defineField({name: 'titre', title: 'Titre de la carte', type: 'string'}),
            defineField({name: 'icone', title: 'Icône mdi-*', type: 'string'}),
            defineField({name: 'points', title: 'Points', type: 'array', of: [{type: 'string'}]}),
          ],
        },
      ],
    }),
    defineField({
      name: 'parties',
      title: 'Parties du parcours (ordre = ordre d\'affichage)',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'partie'}]}],
      validation: (r) => r.min(1),
    }),
    defineField({
      name: 'licence',
      title: 'Licence de partage',
      type: 'string',
      initialValue: 'CC BY-NC-ND',
    }),
    defineField({name: 'publie', title: 'Publié / prêt pour export', type: 'boolean', initialValue: false}),
  ],
  preview: {
    select: {title: 'title', programme: 'programme', ordre: 'ordreModule'},
    prepare({title, programme, ordre}) {
      return {title, subtitle: `Module ${ordre ?? '?'} — ${programme ?? ''}`}
    },
  },
})
