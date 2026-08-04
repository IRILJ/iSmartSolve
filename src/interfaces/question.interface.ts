export type Difficulty = 'easy' | 'intermediate' | 'advanced'

export type Operation = 'addition' | 'subtraction' | 'multiply' | 'divide'

export interface Question {
  en: string
  ms: string
  operation: Operation

  // Only used for Advanced questions
  answer?: number
  working?: string
}
