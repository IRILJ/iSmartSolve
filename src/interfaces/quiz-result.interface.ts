import type { Question } from './question.interface'

export interface QuizResult {
  question: Question
  selectedOperation: string
  studentAnswer: number | null
  operationCorrect: boolean
  answerCorrect: boolean
  correct: boolean
}
