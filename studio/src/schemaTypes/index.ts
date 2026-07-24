import {trainingModule} from './documents/module'
import {section} from './documents/section'
import {
  qcmExercise,
  trueFalseExercise,
  discriminationExercise,
  associationExercise,
  decisionTreeExercise,
  caseStudyExercise,
  ctfExercise
} from './objects/exercises'
import {
  waveformWidget,
  spectrumAnalyzerWidget,
  nicGaugeWidget,
  driftRadarWidget,
  ndMockWidget
} from './objects/widgets'

export const schemaTypes = [
  trainingModule,
  section,
  qcmExercise,
  trueFalseExercise,
  discriminationExercise,
  associationExercise,
  decisionTreeExercise,
  caseStudyExercise,
  ctfExercise,
  waveformWidget,
  spectrumAnalyzerWidget,
  nicGaugeWidget,
  driftRadarWidget,
  ndMockWidget,
]