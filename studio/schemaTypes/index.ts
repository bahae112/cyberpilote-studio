import module from './module'
import partie from './partie'

import qcmBlock from './blocks/qcmBlock'
import vraiFauxBlock from './blocks/vraiFauxBlock'
import discriminationBlock from './blocks/discriminationBlock'
import associationBlock from './blocks/associationBlock'
import decisionTreeBlock from './blocks/decisionTreeBlock'
import {ctfBlock, caseStudyBlock} from './blocks/ctfAndCaseStudyBlocks'
import {
  calloutBlock,
  procedureBlock,
  accordionBlock,
  compareTableBlock,
  simulationBlock,
} from './blocks/contentBlocks'

export const schemaTypes = [
  // Documents principaux
  module,
  partie,

  // Blocs de contenu
  calloutBlock,
  procedureBlock,
  accordionBlock,
  compareTableBlock,
  simulationBlock,

  // Blocs d'exercices
  qcmBlock,
  vraiFauxBlock,
  discriminationBlock,
  associationBlock,
  decisionTreeBlock,
  ctfBlock,
  caseStudyBlock,
]
