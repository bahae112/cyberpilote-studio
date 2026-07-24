import {defineType, defineField, defineArrayMember} from 'sanity'

export const section = defineType({
  name: 'section',
  title: 'Partie de module',
  type: 'document',
  fields: [
    defineField({name: 'order', title: 'Ordre (1, 2, 3…)', type: 'number', validation: r => r.required()}),
    defineField({name: 'group', title: 'Groupe / catégorie', type: 'string',
      options: {list: ['Fondamentaux', 'Mécanismes techniques', 'Détection', 'Réaction & report']}}),
    defineField({name: 'title', title: 'Titre de la partie', type: 'string', validation: r => r.required()}),
    defineField({name: 'navLabel', title: 'Libellé court (menu latéral)', type: 'string'}),
    defineField({name: 'lead', title: 'Chapeau / intro', type: 'text'}),
    defineField({
      name: 'body',
      title: 'Contenu pédagogique',
      type: 'array',
      of: [
        defineArrayMember({type: 'block'}),
        defineArrayMember({type: 'waveformWidget'}),
        defineArrayMember({type: 'spectrumAnalyzerWidget'}),
        defineArrayMember({type: 'nicGaugeWidget'}),
        defineArrayMember({type: 'driftRadarWidget'}),
        defineArrayMember({type: 'ndMockWidget'}),
        defineArrayMember({
          type: 'object',
          name: 'callout',  
          title: 'Encadré (callout)',
          fields: [
            defineField({name: 'variant', type: 'string', options: {list: ['info', 'warning', 'danger', 'success']}}),
            defineField({name: 'icon', type: 'string'}),
            defineField({name: 'text', type: 'text'})
          ]
        }),
        defineArrayMember({
          type: 'object',
          name: 'compareTable',
          title: 'Tableau comparatif',
          fields: [
            defineField({name: 'headers', title: 'Colonnes (en-têtes)', type: 'array', of: [{type: 'string'}]}),
            defineField({
              name: 'rows',
              title: 'Lignes',
              type: 'array',
              of: [
                defineArrayMember({
                  type: 'object',
                  name: 'tableRow',
                  fields: [
                    defineField({name: 'cells', title: 'Cellules de la ligne', type: 'array', of: [{type: 'string'}]})
                  ],
                  preview: {
                    select: {cells: 'cells'},
                    prepare: ({cells}: any) => ({title: (cells || []).join(' | ')})
                  }
                })
              ]
            })
          ]
        }),
        defineArrayMember({
          type: 'object',
          name: 'procedure',
          title: 'Procédure numérotée',
          fields: [
            defineField({name: 'title', type: 'string'}),
            defineField({name: 'steps', type: 'array', of: [{type: 'text'}]})
          ]
        })
      ]
    }),
    defineField({
      name: 'exercises',
      title: 'Entraînement obligatoire',
      type: 'array',
      of: [
        defineArrayMember({type: 'qcmExercise'}),
        defineArrayMember({type: 'trueFalseExercise'}),
        defineArrayMember({type: 'discriminationExercise'}),
        defineArrayMember({type: 'associationExercise'}),
        defineArrayMember({type: 'decisionTreeExercise'}),
        defineArrayMember({type: 'caseStudyExercise'}),
        defineArrayMember({type: 'ctfExercise'})
      ]
    })
  ],
  orderings: [
    {title: 'Ordre d\'affichage', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]}
  ],
  preview: {
    select: {title: 'title', order: 'order', group: 'group'},
    prepare: ({title, order, group}: any) => ({title: `${order ?? '?'}. ${title}`, subtitle: group})
  }
})