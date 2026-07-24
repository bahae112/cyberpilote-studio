import {defineType, defineField, defineArrayMember} from 'sanity'

export const trainingModule = defineType({
  name: 'trainingModule',
  title: 'Module de formation',
  type: 'document',
  fields: [
    defineField({name: 'title', title: 'Titre', type: 'string', validation: r => r.required()}),
    defineField({name: 'subtitle', title: 'Sous-titre', type: 'string'}),
    defineField({name: 'slug', title: 'Slug (URL)', type: 'slug', options: {source: 'title'}, validation: r => r.required()}),
    defineField({name: 'moduleNumber', title: 'Numéro du module', type: 'number'}),
    defineField({name: 'totalModules', title: 'Nombre total de modules', type: 'number', initialValue: 4}),
    defineField({name: 'estimatedDuration', title: 'Durée estimée', type: 'string'}),
    defineField({name: 'level', title: 'Niveau', type: 'string', initialValue: 'Niveau fondamental'}),
    defineField({name: 'audience', title: 'Public visé', type: 'string', initialValue: 'Pilotes aviation civile'}),
    defineField({name: 'aboutDescription', title: 'Description "À propos"', type: 'text'}),
    defineField({
      name: 'objectives',
      title: 'Objectifs pédagogiques',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'objectiveGroup',
          fields: [
            defineField({name: 'icon', type: 'string'}),
            defineField({name: 'title', type: 'string'}),
            defineField({name: 'items', type: 'array', of: [{type: 'string'}]})
          ]
        })
      ]
    }),
    defineField({name: 'tags', title: 'Tags', type: 'array', of: [{type: 'string'}]}),
    defineField({
      name: 'sections',
      title: 'Parties du module',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'section'}]})]
    })
  ],
  preview: {select: {title: 'title'}}
})