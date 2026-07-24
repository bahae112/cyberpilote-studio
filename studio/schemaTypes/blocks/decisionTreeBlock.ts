import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'decisionTreeBlock',
  title: 'Arbre de décision',
  type: 'object',
  fields: [
    defineField({name: 'exerciseKey', title: 'Clé unique (auto)', type: 'string'}),
    defineField({name: 'intro', title: 'Intro du scénario', type: 'text'}),
    defineField({
      name: 'steps',
      title: 'Étapes (nœuds successifs)',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'step',
          fields: [
            defineField({name: 'situation', title: 'Situation affichée', type: 'text', validation: (r) => r.required()}),
            defineField({name: 'question', title: 'Question posée', type: 'string'}),
            defineField({
              name: 'choices',
              title: 'Choix proposés',
              type: 'array',
              validation: (r) => r.min(2).max(2),
              of: [
                {
                  type: 'object',
                  name: 'choice',
                  fields: [
                    defineField({name: 'label', title: 'Texte du choix', type: 'string'}),
                    defineField({name: 'isCorrect', title: 'Bon choix ?', type: 'boolean'}),
                    defineField({name: 'feedback', title: 'Feedback', type: 'text'}),
                  ],
                },
              ],
            }),
          ],
          preview: {select: {title: 'question'}},
        },
      ],
    }),
  ],
  preview: {
    select: {steps: 'steps'},
    prepare({steps}) {
      return {title: `Arbre de décision — ${steps?.length || 0} étape(s)`}
    },
  },
})
