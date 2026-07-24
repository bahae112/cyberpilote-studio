import {defineField, defineType} from 'sanity'

export const ctfBlock = defineType({
  name: 'ctfBlock',
  title: 'Mini-CTF',
  type: 'object',
  fields: [
    defineField({name: 'exerciseKey', title: 'Clé unique (auto)', type: 'string'}),
    defineField({name: 'title', title: 'Titre du challenge', type: 'string'}),
    defineField({name: 'briefing', title: 'Énoncé / rapport de vol', type: 'text', validation: (r) => r.required()}),
    defineField({name: 'hint', title: 'Indice', type: 'string'}),
    defineField({
      name: 'acceptedFlags',
      title: 'Flags acceptés',
      type: 'array',
      of: [{type: 'string'}],
      description: 'Ex: FLAG{SPOOFING}, FLAG{GPS_SPOOFING}. La comparaison ignore la casse.',
      validation: (r) => r.min(1),
    }),
    defineField({name: 'successMessage', title: 'Message de succès', type: 'text'}),
    defineField({name: 'failMessage', title: 'Message d\'échec', type: 'text'}),
  ],
  preview: {select: {title: 'title'}},
})

export const caseStudyBlock = defineType({
  name: 'caseStudyBlock',
  title: 'Étude de cas / Briefing',
  type: 'object',
  fields: [
    defineField({name: 'exerciseKey', title: 'Clé unique (auto)', type: 'string'}),
    defineField({name: 'scenario', title: 'Mise en situation', type: 'text', validation: (r) => r.required()}),
    defineField({
      name: 'checklistSteps',
      title: 'Étapes de checklist (cases à cocher)',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'checkItem',
          fields: [
            defineField({name: 'label', title: 'Libellé', type: 'string'}),
            defineField({name: 'shouldBeChecked', title: 'Doit être coché (bonne réponse)', type: 'boolean'}),
          ],
        },
      ],
    }),
    defineField({
      name: 'decisionOptions',
      title: 'Options de décision finale (choix unique)',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'decisionOption',
          fields: [
            defineField({name: 'label', title: 'Texte', type: 'string'}),
            defineField({name: 'isCorrect', title: 'Bonne décision ?', type: 'boolean'}),
          ],
        },
      ],
    }),
    defineField({name: 'successMessage', title: 'Message de succès', type: 'text'}),
    defineField({name: 'failMessage', title: 'Message d\'échec', type: 'text'}),
  ],
  preview: {select: {title: 'scenario'}},
})
