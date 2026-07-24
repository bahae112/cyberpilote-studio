import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'associationBlock',
  title: 'Jeu d\'association',
  type: 'object',
  fields: [
    defineField({name: 'exerciseKey', title: 'Clé unique (auto)', type: 'string'}),
    defineField({name: 'columnLeftLabel', title: 'Titre colonne gauche', type: 'string', initialValue: 'Instrument'}),
    defineField({name: 'columnRightLabel', title: 'Titre colonne droite', type: 'string', initialValue: 'Rôle'}),
    defineField({
      name: 'pairs',
      title: 'Paires à associer',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'pair',
          fields: [
            defineField({name: 'term', title: 'Terme (colonne gauche)', type: 'string', validation: (r) => r.required()}),
            defineField({name: 'definition', title: 'Définition (colonne droite)', type: 'text', validation: (r) => r.required()}),
          ],
          preview: {select: {title: 'term', subtitle: 'definition'}},
        },
      ],
    }),
  ],
  preview: {
    select: {pairs: 'pairs'},
    prepare({pairs}) {
      return {title: `Association — ${pairs?.length || 0} paire(s)`}
    },
  },
})
