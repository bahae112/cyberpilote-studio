import {defineType, defineField, defineArrayMember} from 'sanity'

/* ---------- 1. Oscilloscope L1 (signal normal / jam / spoof) ---------- */
export const waveformWidget = defineType({
  name: 'waveformWidget',
  title: 'Simulateur — Oscilloscope signal',
  type: 'object',
  fields: [
    defineField({name: 'title', title: 'Titre affiché (barre du haut)', type: 'string', initialValue: 'SIMULATEUR — OSCILLOSCOPE L1'}),
    defineField({name: 'subtitle', title: 'Sous-titre (barre du haut, à droite)', type: 'string', initialValue: 'Trace du signal'}),
    defineField({
      name: 'modes',
      title: 'Modes du bouton (ex: normal, jam, spoof)',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'waveformMode',
          fields: [
            defineField({name: 'key', title: 'Identifiant technique (ex: normal, jam, spoof)', type: 'string', validation: r => r.required()}),
            defineField({name: 'buttonLabel', title: 'Texte du bouton', type: 'string', validation: r => r.required()}),
            defineField({name: 'buttonIcon', title: 'Icône Material Design (ex: mdi-radio-tower)', type: 'string'}),
            defineField({name: 'cn0Value', title: 'Valeur C/N₀ affichée (ex: 45 dB-Hz)', type: 'string', validation: r => r.required()}),
            defineField({name: 'statusText', title: 'Texte de statut (ex: SIGNAL NOMINAL)', type: 'string', validation: r => r.required()}),
            defineField({name: 'statusSeverity', title: 'Sévérité du statut', type: 'string',
              options: {list: [{title: 'OK (vert)', value: 'ok'}, {title: 'Avertissement (jaune)', value: 'warn'}, {title: 'Critique (rouge)', value: 'bad'}]}, validation: r => r.required()}),
            defineField({name: 'description', title: 'Description du mode', type: 'text', validation: r => r.required()}),
            defineField({name: 'waveShape', title: 'Forme du signal', type: 'string',
              options: {list: [{title: 'Propre (sinusoïde normale)', value: 'clean'}, {title: 'Bruité (jamming)', value: 'noisy'}, {title: 'Déformé (spoofing)', value: 'distorted'}]}, validation: r => r.required()})
          ],
          preview: {select: {title: 'buttonLabel'}}
        })
      ]
    }),
    defineField({
      name: 'legend',
      title: 'Légende',
      type: 'array',
      of: [defineArrayMember({
        type: 'object',
        name: 'legendItem',
        fields: [
          defineField({name: 'colorHex', title: 'Couleur (hex, ex: #3ad0ff)', type: 'string'}),
          defineField({name: 'label', title: 'Libellé', type: 'string'})
        ]
      })]
    })
  ],
  preview: {select: {title: 'title'}, prepare: ({title}: any) => ({title: title || 'Oscilloscope'})}
})

/* ---------- 2. Analyseur de spectre (jamming — slider de puissance) ---------- */
export const spectrumAnalyzerWidget = defineType({
  name: 'spectrumAnalyzerWidget',
  title: 'Simulateur — Analyseur de spectre (jamming)',
  type: 'object',
  fields: [
    defineField({name: 'title', title: 'Titre affiché', type: 'string', initialValue: 'ANALYSEUR DE SPECTRE'}),
    defineField({name: 'subtitle', title: 'Sous-titre', type: 'string', initialValue: 'L1 / L2'}),
    defineField({name: 'sliderLabel', title: 'Texte au-dessus du curseur', type: 'string', validation: r => r.required()}),
    defineField({name: 'frequencyLabel', title: 'Étiquette de fréquence sur le graphe', type: 'string', initialValue: 'L1 1575.42 MHz'}),
    defineField({name: 'baseCn0', title: 'C/N₀ de départ (puissance 0), en dB-Hz', type: 'number', initialValue: 45}),
    defineField({name: 'minCn0', title: 'C/N₀ minimum atteignable, en dB-Hz', type: 'number', initialValue: 8}),
    defineField({
      name: 'statusThresholds',
      title: 'Seuils de statut',
      type: 'array',
      of: [defineArrayMember({
        type: 'object',
        name: 'statusThreshold',
        fields: [
          defineField({name: 'belowCn0', title: 'Si C/N₀ est en dessous de (dB-Hz)', type: 'number', validation: r => r.required()}),
          defineField({name: 'statusText', title: 'Texte affiché', type: 'string', validation: r => r.required()}),
          defineField({name: 'statusSeverity', title: 'Sévérité', type: 'string',
            options: {list: [{title: 'OK', value: 'ok'}, {title: 'Avertissement', value: 'warn'}, {title: 'Critique', value: 'bad'}]}, validation: r => r.required()})
        ]
      })]
    })
  ],
  preview: {select: {title: 'title'}, prepare: ({title}: any) => ({title: title || 'Analyseur de spectre'})}
})

/* ---------- 3. Jauge NIC (slider 0-11) ---------- */
export const nicGaugeWidget = defineType({
  name: 'nicGaugeWidget',
  title: 'Simulateur — Jauge NIC',
  type: 'object',
  fields: [
    defineField({name: 'title', title: 'Titre affiché', type: 'string', initialValue: 'SIMULATEUR'}),
    defineField({name: 'subtitle', title: 'Sous-titre', type: 'string', initialValue: 'NIC live'}),
    defineField({name: 'sliderLabel', title: 'Texte au-dessus du curseur', type: 'string', validation: r => r.required()}),
    defineField({name: 'sliderMin', title: 'Valeur minimum', type: 'number', initialValue: 0}),
    defineField({name: 'sliderMax', title: 'Valeur maximum', type: 'number', initialValue: 11}),
    defineField({name: 'sliderDefault', title: 'Valeur par défaut', type: 'number', initialValue: 11}),
    defineField({name: 'radiusCaption', title: 'Texte "rayon d\'incertitude"', type: 'string', initialValue: "Rayon d'incertitude ADS-B :"}),
    defineField({
      name: 'steps',
      title: 'Palier pour chaque valeur du curseur',
      type: 'array',
      of: [defineArrayMember({
        type: 'object',
        name: 'nicStep',
        fields: [
          defineField({name: 'value', title: 'Valeur du curseur (0 à 11)', type: 'number', validation: r => r.required()}),
          defineField({name: 'description', title: 'Description', type: 'string', validation: r => r.required()}),
          defineField({name: 'radiusLabel', title: "Rayon d'incertitude affiché (ex: 7,5 m)", type: 'string', validation: r => r.required()}),
          defineField({name: 'colorHex', title: 'Couleur associée (hex)', type: 'string', validation: r => r.required()})
        ]
      })]
    })
  ],
  preview: {select: {title: 'title'}, prepare: ({title}: any) => ({title: title || 'Jauge NIC'})}
})

/* ---------- 4. Radar de dérive (spoofing — écart IRS/GPS dans le temps) ---------- */
export const driftRadarWidget = defineType({
  name: 'driftRadarWidget',
  title: 'Simulateur — Radar de dérive (spoofing)',
  type: 'object',
  fields: [
    defineField({name: 'title', title: 'Titre affiché', type: 'string', initialValue: 'RADAR DE DÉRIVE'}),
    defineField({name: 'subtitle', title: 'Sous-titre', type: 'string', initialValue: 'Position IRS vs GPS'}),
    defineField({name: 'sliderLabel', title: 'Texte au-dessus du curseur', type: 'string', validation: r => r.required()}),
    defineField({name: 'sliderMin', title: 'Temps minimum (secondes)', type: 'number', initialValue: 0}),
    defineField({name: 'sliderMax', title: 'Temps maximum (secondes)', type: 'number', initialValue: 60}),
    defineField({name: 'driftPerSecond', title: 'Dérive en NM par seconde de curseur', type: 'number', initialValue: 0.75}),
    defineField({name: 'trackLabelReal', title: 'Étiquette piste réelle (ex: IRS)', type: 'string', initialValue: 'IRS (position réelle)'}),
    defineField({name: 'trackLabelFake', title: 'Étiquette piste leurrée (ex: GPS affiché)', type: 'string', initialValue: 'GPS affiché (leurré)'}),
    defineField({
      name: 'statusThresholds',
      title: 'Seuils de statut selon l\'écart (NM)',
      type: 'array',
      of: [defineArrayMember({
        type: 'object',
        name: 'driftThreshold',
        fields: [
          defineField({name: 'belowNm', title: 'Si écart en dessous de (NM)', type: 'number', validation: r => r.required()}),
          defineField({name: 'statusText', title: 'Texte affiché', type: 'string', validation: r => r.required()}),
          defineField({name: 'statusSeverity', title: 'Sévérité', type: 'string',
            options: {list: [{title: 'OK', value: 'ok'}, {title: 'Avertissement', value: 'warn'}, {title: 'Critique', value: 'bad'}]}, validation: r => r.required()})
        ]
      })]
    })
  ],
  preview: {select: {title: 'title'}, prepare: ({title}: any) => ({title: title || 'Radar de dérive'})}
})

/* ---------- 5. Écran ND cockpit (normal / jam / spoof) ---------- */
export const ndMockWidget = defineType({
  name: 'ndMockWidget',
  title: 'Simulateur — Écran cockpit (ND)',
  type: 'object',
  fields: [
    defineField({name: 'title', title: 'Titre affiché', type: 'string', initialValue: 'MAQUETTE COCKPIT'}),
    defineField({name: 'subtitle', title: 'Sous-titre', type: 'string', initialValue: 'Navigation Display'}),
    defineField({name: 'headingLabel', title: 'Texte cap/vitesse (bas de l\'écran)', type: 'string', initialValue: 'HDG 274° · GS 462kt'}),
    defineField({
      name: 'modes',
      title: 'Modes',
      type: 'array',
      of: [defineArrayMember({
        type: 'object',
        name: 'ndMode',
        fields: [
          defineField({name: 'key', title: 'Identifiant technique (ex: normal, jam, spoof)', type: 'string', validation: r => r.required()}),
          defineField({name: 'buttonLabel', title: 'Texte du bouton', type: 'string', validation: r => r.required()}),
          defineField({name: 'buttonIcon', title: 'Icône Material Design', type: 'string'}),
          defineField({name: 'statusText', title: 'Texte de statut sur l\'écran (ex: GPS PRIMARY LOST)', type: 'string', validation: r => r.required()}),
          defineField({name: 'statusSeverity', title: 'Sévérité', type: 'string',
            options: {list: [{title: 'OK', value: 'ok'}, {title: 'Avertissement', value: 'warn'}, {title: 'Critique', value: 'bad'}]}, validation: r => r.required()}),
          defineField({name: 'aircraftOffsetPercent', title: 'Décalage horizontal du symbole avion (%, 50 = centré)', type: 'number', initialValue: 50}),
          defineField({name: 'aircraftFaded', title: 'Symbole avion estompé (jamming)', type: 'boolean', initialValue: false}),
          defineField({name: 'explanation', title: 'Texte explicatif affiché à côté', type: 'text', validation: r => r.required()})
        ],
        preview: {select: {title: 'buttonLabel'}}
      })]
    })
  ],
  preview: {select: {title: 'title'}, prepare: ({title}: any) => ({title: title || 'Écran ND cockpit'})}
})