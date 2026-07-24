import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'discriminationBlock',
  title: 'Discrimination (ex: Jamming vs Spoofing)',
  type: 'object',
  fields: [
    defineField({name: 'exerciseKey', title: 'Clé unique (auto)', type: 'string'}),
    defineField({
      name: 'labelA',
      title: 'Libellé du choix A',
      type: 'string',
      initialValue: 'JAMMING',
    }),
    defineField({
      name: 'labelB',
      title: 'Libellé du choix B',
      type: 'string',
      initialValue: 'SPOOFING',
    }),
    defineField({
      name: 'scenarios',
      title: 'Scénarios',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'scenario',
          fields: [
            defineField({name: 'label', title: 'Titre du scénario', type: 'string'}),
            defineField({
              name: 'lines',
              title: 'Lignes du scénario cockpit',
              type: 'array',
              of: [{type: 'string'}],
              description: 'Une ligne par indice affiché (FMS, ND, ATC, IRS...). Utilisez [!] au début pour surligner une ligne comme alarme.',
            }),
            defineField({
              name: 'correctAnswer',
              title: 'Bonne réponse',
              type: 'string',
              options: {list: [{title: 'A', value: 'a'}, {title: 'B', value: 'b'}]},
              validation: (r) => r.required(),
            }),
            defineField({name: 'feedbackCorrect', title: 'Feedback si correct', type: 'text'}),
            defineField({name: 'feedbackWrong', title: 'Feedback si incorrect', type: 'text'}),
          ],
          preview: {select: {title: 'label'}},
        },
      ],
    }),
  ],
  preview: {
    select: {scenarios: 'scenarios'},
    prepare({scenarios}) {
      return {title: `Discrimination — ${scenarios?.length || 0} scénario(s)`}
    },
  },
})
