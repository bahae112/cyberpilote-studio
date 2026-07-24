import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'partie',
  title: 'Partie du module',
  type: 'document',
  fields: [
    defineField({name: 'titre', title: 'Titre de la partie', type: 'string', validation: (r) => r.required()}),
    defineField({
      name: 'groupe',
      title: 'Groupe (catégorie dans le menu latéral)',
      type: 'string',
      options: {
        list: ['Fondamentaux', 'Mécanismes techniques', 'Détection', 'Réaction & report'],
      },
    }),
    defineField({
      name: 'introduction',
      title: 'Texte d\'introduction (lead)',
      type: 'text',
    }),
    defineField({
      name: 'contenu',
      title: 'Contenu pédagogique',
      type: 'array',
      of: [
        {type: 'block'}, // texte riche standard (paragraphes, gras, listes)
        {type: 'calloutBlock'},
        {type: 'procedureBlock'},
        {type: 'accordionBlock'},
        {type: 'compareTableBlock'},
        {type: 'simulationBlock'},
        {type: 'image', options: {hotspot: true}},
      ],
    }),
    defineField({
      name: 'exercices',
      title: 'Entraînement obligatoire (exercices)',
      type: 'array',
      description: 'Tous les exercices ci-dessous doivent être validés pour débloquer la partie suivante.',
      of: [
        {type: 'qcmBlock'},
        {type: 'vraiFauxBlock'},
        {type: 'discriminationBlock'},
        {type: 'associationBlock'},
        {type: 'decisionTreeBlock'},
        {type: 'ctfBlock'},
        {type: 'caseStudyBlock'},
      ],
    }),
  ],
  preview: {
    select: {title: 'titre', groupe: 'groupe'},
    prepare({title, groupe}) {
      return {title, subtitle: groupe}
    },
  },
})
