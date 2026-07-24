import {defineType, defineField, defineArrayMember} from 'sanity'

export const qcmExercise = defineType({
  name: 'qcmExercise',
  title: 'QCM',
  type: 'object',
  fields: [
    defineField({name: 'exerciseTitle', title: 'Titre affiché', type: 'string', initialValue: 'QCM'}),
    defineField({
      name: 'questions',
      title: 'Questions',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'qcmQuestion',
          fields: [
            defineField({name: 'key', title: 'Clé unique (ex: s2_q1)', type: 'string', validation: r => r.required()}),
            defineField({name: 'text', title: 'Énoncé', type: 'string', validation: r => r.required()}),
            defineField({name: 'options', title: 'Options', type: 'array', of: [{type: 'string'}], validation: r => r.min(2)}),
            defineField({name: 'correctIndex', title: 'Index de la bonne réponse', type: 'number', validation: r => r.required().min(0)}),
            defineField({name: 'explanation', title: 'Explication', type: 'text'})
          ],
          preview: {select: {title: 'text'}}
        })
      ]
    })
  ],
  preview: {select: {title: 'exerciseTitle'}, prepare: ({title}: any) => ({title: title || 'QCM'})}
})

export const trueFalseExercise = defineType({
  name: 'trueFalseExercise',
  title: 'Vrai / Faux',
  type: 'object',
  fields: [
    defineField({name: 'exerciseTitle', title: 'Titre affiché', type: 'string', initialValue: 'Vrai / Faux'}),
    defineField({
      name: 'statements',
      title: 'Affirmations',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'tfStatement',
          fields: [
            defineField({name: 'key', title: 'Clé unique (ex: s1_vf1)', type: 'string', validation: r => r.required()}),
            defineField({name: 'text', title: 'Affirmation', type: 'string', validation: r => r.required()}),
            defineField({name: 'answer', title: 'Réponse correcte', type: 'string', options: {list: [{title: 'VRAI', value: 'vrai'}, {title: 'FAUX', value: 'faux'}]}, validation: r => r.required()}),
            defineField({name: 'explanation', title: 'Explication', type: 'text'})
          ],
          preview: {select: {title: 'text'}}
        })
      ]
    })
  ],
  preview: {select: {title: 'exerciseTitle'}, prepare: ({title}: any) => ({title: title || 'Vrai / Faux'})}
})

export const discriminationExercise = defineType({
  name: 'discriminationExercise',
  title: 'Discrimination (scénarios cockpit)',
  type: 'object',
  fields: [
    defineField({name: 'exerciseTitle', title: 'Titre affiché', type: 'string', initialValue: 'Jamming ou Spoofing ?'}),
    defineField({
      name: 'scenarios',
      title: 'Scénarios',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'discScenario',
          fields: [
            defineField({name: 'key', title: 'Clé unique (ex: s6_disc1)', type: 'string', validation: r => r.required()}),
            defineField({name: 'label', title: 'Libellé du scénario', type: 'string'}),
            defineField({name: 'cockpitLines', title: 'Lignes cockpit', type: 'array', of: [{type: 'string'}]}),
            defineField({name: 'answer', title: 'Bonne réponse', type: 'string', options: {list: [{title: 'JAMMING', value: 'jam'}, {title: 'SPOOFING', value: 'spoof'}]}, validation: r => r.required()}),
            defineField({name: 'feedbackCorrect', title: 'Feedback si correct', type: 'text'}),
            defineField({name: 'feedbackWrong', title: 'Feedback si incorrect', type: 'text'})
          ],
          preview: {select: {title: 'label'}}
        })
      ]
    })
  ],
  preview: {select: {title: 'exerciseTitle'}, prepare: ({title}: any) => ({title: title || 'Discrimination'})}
})

export const associationExercise = defineType({
  name: 'associationExercise',
  title: 'Association',
  type: 'object',
  fields: [
    defineField({name: 'exerciseKey', title: 'Clé unique de l\'exercice', type: 'string', validation: r => r.required()}),
    defineField({name: 'exerciseTitle', title: 'Titre affiché', type: 'string', initialValue: 'Association'}),
    defineField({name: 'instructions', title: 'Consigne', type: 'text'}),
    defineField({
      name: 'pairs',
      title: 'Paires à associer',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'assocPair',
          fields: [
            defineField({name: 'id', title: 'Identifiant court', type: 'string', validation: r => r.required()}),
            defineField({name: 'itemLabel', title: 'Élément gauche', type: 'string', validation: r => r.required()}),
            defineField({name: 'itemIcon', title: 'Icône Material Design', type: 'string'}),
            defineField({name: 'matchLabel', title: 'Définition correspondante', type: 'text', validation: r => r.required()})
          ],
          preview: {select: {title: 'itemLabel'}}
        })
      ]
    })
  ],
  preview: {select: {title: 'exerciseTitle'}, prepare: ({title}: any) => ({title: title || 'Association'})}
})

export const decisionTreeExercise = defineType({
  name: 'decisionTreeExercise',
  title: 'Arbre de décision',
  type: 'object',
  fields: [
    defineField({name: 'exerciseKey', title: 'Clé unique globale', type: 'string', validation: r => r.required()}),
    defineField({name: 'exerciseTitle', title: 'Titre affiché', type: 'string'}),
    defineField({name: 'intro', title: 'Mise en situation', type: 'text'}),
    defineField({
      name: 'steps',
      title: 'Étapes',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'dtreeStep',
          fields: [
            defineField({name: 'situation', title: 'Contexte affiché', type: 'text', validation: r => r.required()}),
            defineField({name: 'question', title: 'Question posée', type: 'string'}),
            defineField({name: 'goodChoice', title: 'Choix correct', type: 'string', validation: r => r.required()}),
            defineField({name: 'goodFeedback', title: 'Feedback si bon choix', type: 'text'}),
            defineField({name: 'badChoice', title: 'Choix incorrect', type: 'string', validation: r => r.required()}),
            defineField({name: 'badFeedback', title: 'Feedback si mauvais choix', type: 'text'})
          ]
        })
      ]
    })
  ],
  preview: {select: {title: 'exerciseTitle'}, prepare: ({title}: any) => ({title: title || 'Arbre de décision'})}
})

export const caseStudyExercise = defineType({
  name: 'caseStudyExercise',
  title: 'Étude de cas',
  type: 'object',
  fields: [
    defineField({name: 'exerciseKey', title: 'Clé unique', type: 'string', validation: r => r.required()}),
    defineField({name: 'exerciseTitle', title: 'Titre affiché', type: 'string'}),
    defineField({name: 'scenario', title: 'Scénario', type: 'text', validation: r => r.required()}),
    defineField({
      name: 'checklistSteps',
      title: 'Étapes de checklist (informatives)',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'checklistStep',
          fields: [
            defineField({name: 'stepTitle', title: 'Titre de l\'étape', type: 'string'}),
            defineField({
              name: 'items', title: 'Items', type: 'array',
              of: [defineArrayMember({
                type: 'object', name: 'checkItem',
                fields: [
                  defineField({name: 'label', title: 'Libellé', type: 'string'}),
                  defineField({name: 'checked', title: 'Coché par défaut', type: 'boolean'})
                ]
              })]
            })
          ]
        })
      ]
    }),
    defineField({
      name: 'decisionOptions',
      title: 'Options de décision finale',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object', name: 'decisionOption',
          fields: [
            defineField({name: 'text', title: 'Texte de l\'option', type: 'string'}),
            defineField({name: 'isCorrect', title: 'C\'est la bonne réponse', type: 'boolean'})
          ]
        })
      ]
    }),
    defineField({name: 'feedbackCorrect', title: 'Feedback si correct', type: 'text'}),
    defineField({name: 'feedbackWrong', title: 'Feedback si incorrect', type: 'text'})
  ],
  preview: {select: {title: 'exerciseTitle'}, prepare: ({title}: any) => ({title: title || 'Étude de cas'})}
})

export const ctfExercise = defineType({
  name: 'ctfExercise',
  title: 'Mini-CTF',
  type: 'object',
  fields: [
    defineField({name: 'exerciseKey', title: 'Clé unique', type: 'string', validation: r => r.required()}),
    defineField({name: 'exerciseTitle', title: 'Titre affiché', type: 'string', initialValue: 'Mini-CTF Bonus'}),
    defineField({name: 'briefing', title: 'Énoncé / briefing', type: 'text', validation: r => r.required()}),
    defineField({name: 'hint', title: 'Indice', type: 'string'}),
    defineField({name: 'acceptedFlags', title: 'Flags acceptés', type: 'array', of: [{type: 'string'}]}),
    defineField({name: 'feedbackCorrect', title: 'Feedback si correct', type: 'text'}),
    defineField({name: 'feedbackWrong', title: 'Indice si incorrect', type: 'text'})
  ],
  preview: {select: {title: 'exerciseTitle'}, prepare: ({title}: any) => ({title: title || 'CTF'})}
})