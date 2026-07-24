import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'
import {deskStructure} from './lib/deskStructure'

export default defineConfig({
  name: 'cyberpilote-studio',
  title: 'CyberPilote — Studio',

  // Remplacez par votre propre project ID / dataset (voir sanity.io/manage)
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'VOTRE_PROJECT_ID',
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',

  plugins: [
    structureTool({structure: deskStructure}),
    visionTool(), // utile pour tester des requêtes GROQ dans le studio
  ],

  schema: {
    types: schemaTypes,
  },
})
