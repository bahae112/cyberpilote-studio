import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'vraiFauxBlock',
  title: 'Vrai / Faux',
  type: 'object',
  fields: [
    defineField({name: 'exerciseKey', title: 'Clé unique (auto)', type: 'string'}),
    defineField({
      name: 'statements',
      title: 'Affirmations',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'statement',
          fields: [
            defineField({name: 'text', title: 'Affirmation', type: 'text', validation: (r) => r.required()}),
            defineField({name: 'isTrue', title: 'Est-ce VRAI ?', type: 'boolean', initialValue: true}),
            defineField({name: 'explanation', title: 'Explication', type: 'text'}),
          ],
          preview: {select: {title: 'text', isTrue: 'isTrue'}},
        },
      ],
    }),
  ],
  preview: {
    select: {statements: 'statements'},
    prepare({statements}) {
      return {title: `Vrai/Faux — ${statements?.length || 0} affirmation(s)`}
    },
  },
})
