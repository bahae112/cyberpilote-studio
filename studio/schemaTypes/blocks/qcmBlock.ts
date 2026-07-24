import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'qcmBlock',
  title: 'QCM',
  type: 'object',
  fields: [
    defineField({
      name: 'exerciseKey',
      title: 'Clé unique (auto)',
      type: 'string',
      description: 'Identifiant technique utilisé par le moteur JS (ex: s2_q1). Généré si laissé vide.',
    }),
    defineField({
      name: 'questions',
      title: 'Questions',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'question',
          fields: [
            defineField({name: 'text', title: 'Énoncé', type: 'string', validation: (r) => r.required()}),
            defineField({
              name: 'options',
              title: 'Options',
              type: 'array',
              validation: (r) => r.min(2).max(6),
              of: [
                {
                  type: 'object',
                  name: 'option',
                  fields: [
                    defineField({name: 'label', title: 'Texte affiché', type: 'string', validation: (r) => r.required()}),
                    defineField({name: 'isCorrect', title: 'Bonne réponse ?', type: 'boolean', initialValue: false}),
                  ],
                  preview: {select: {title: 'label', correct: 'isCorrect'}},
                },
              ],
            }),
            defineField({name: 'explanation', title: 'Explication (affichée après réponse)', type: 'text'}),
          ],
          preview: {select: {title: 'text'}},
        },
      ],
    }),
  ],
  preview: {
    select: {questions: 'questions'},
    prepare({questions}) {
      return {title: `QCM — ${questions?.length || 0} question(s)`}
    },
  },
})
