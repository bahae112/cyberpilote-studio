import {defineField, defineType} from 'sanity'

export const calloutBlock = defineType({
  name: 'calloutBlock',
  title: 'Encadré (callout)',
  type: 'object',
  fields: [
    defineField({
      name: 'kind',
      title: 'Type',
      type: 'string',
      options: {list: ['info', 'warning', 'danger', 'success']},
      initialValue: 'info',
    }),
    defineField({name: 'icon', title: 'Icône Material Design (mdi-*)', type: 'string', initialValue: 'information'}),
    defineField({name: 'text', title: 'Texte (markdown simple: **gras**)', type: 'text', validation: (r) => r.required()}),
  ],
  preview: {select: {title: 'text', kind: 'kind'}},
})

export const procedureBlock = defineType({
  name: 'procedureBlock',
  title: 'Procédure (étapes numérotées)',
  type: 'object',
  fields: [
    defineField({name: 'title', title: 'Titre', type: 'string'}),
    defineField({name: 'icon', title: 'Icône mdi-*', type: 'string'}),
    defineField({
      name: 'steps',
      title: 'Étapes',
      type: 'array',
      of: [{type: 'text'}],
    }),
  ],
  preview: {select: {title: 'title'}},
})

export const accordionBlock = defineType({
  name: 'accordionBlock',
  title: 'Accordéon',
  type: 'object',
  fields: [
    defineField({
      name: 'items',
      title: 'Entrées',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'item',
          fields: [
            defineField({name: 'title', title: 'Titre', type: 'string'}),
            defineField({name: 'icon', title: 'Icône mdi-*', type: 'string'}),
            defineField({name: 'color', title: 'Couleur pastille', type: 'string', options: {list: ['error', 'warning', 'secondary', 'primary']}}),
            defineField({name: 'content', title: 'Contenu', type: 'text'}),
            defineField({name: 'bullets', title: 'Puces additionnelles', type: 'array', of: [{type: 'string'}]}),
          ],
        },
      ],
    }),
  ],
})

export const compareTableBlock = defineType({
  name: 'compareTableBlock',
  title: 'Tableau comparatif',
  type: 'object',
  fields: [
    defineField({name: 'headers', title: 'En-têtes de colonnes', type: 'array', of: [{type: 'string'}]}),
    defineField({
      name: 'rows',
      title: 'Lignes',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'row',
          fields: [{name: 'cells', title: 'Cellules', type: 'array', of: [{type: 'string'}]}],
        },
      ],
    }),
  ],
})

export const simulationBlock = defineType({
  name: 'simulationBlock',
  title: 'Simulation interactive',
  type: 'object',
  fields: [
    defineField({
      name: 'kind',
      title: 'Type de simulation (moteur JS générique)',
      type: 'string',
      options: {
        list: [
          {title: 'Oscilloscope signal (normal/jam/spoof)', value: 'waveform'},
          {title: 'Analyseur de spectre (jamming)', value: 'jamSpectrum'},
          {title: 'Dérive de position (spoofing)', value: 'spoofDrift'},
          {title: 'Jauge NIC', value: 'nic'},
          {title: 'Maquette Navigation Display', value: 'ndMock'},
          {title: 'Constellations orbitales (décor)', value: 'orbit'},
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({name: 'title', title: 'Titre affiché dans la barre du simulateur', type: 'string'}),
    defineField({name: 'caption', title: 'Légende / sous-titre', type: 'string'}),
  ],
  preview: {select: {title: 'kind', subtitle: 'title'}},
})
