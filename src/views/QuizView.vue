<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Divider from 'primevue/divider'
import ProgressSpinner from 'primevue/progressspinner'
import logo from '@/assets/images/logo.png'
import * as Cookie from 'tiny-cookie'

import type { Student } from '@/interfaces/student.interface'
import type { Difficulty, Question } from '@/interfaces/question.interface'

import { getUserById } from '@/services/user.service'
import { questionBank } from '@/data/QuestionBank'
import { shuffle } from '@/utils/shuffle'
import QuizResultDialog from '@/components/QuizResultDialog.vue'
import type { QuizResult } from '@/interfaces/quiz-result.interface'
import { createQuizResult } from '@/services/quiz-result.service'
import { useConfirm } from 'primevue/useconfirm'

const route = useRoute()
const router = useRouter()
const confirm = useConfirm()
const studentId = route.query.studentId as string
const difficulty = route.query.difficulty as Difficulty
const student = ref<Student | null>(null)
const questions = ref<Question[]>([])
const selectedOperation = ref('')
const studentAnswer = ref<number | null>(null)
const answerRequired = ref(false)
const operationCorrect = ref(false)
const answerCorrect = ref(false)
const submitted = ref(false)
const score = ref(0)
const results = ref<QuizResult[]>([])
const showResultDialog = ref(false)
const quizSaved = ref(false)

const currentQuestionIndex = ref(0)

const question = computed<Question | null>(() => {
  return questions.value[currentQuestionIndex.value] ?? null
})

onMounted(async () => {
  questions.value = shuffle(questionBank[difficulty])

  const { data } = await getUserById(studentId)
  student.value = data
})

const operationOptions = computed(() => {
  if (difficulty === 'easy') {
    return [
      { label: 'Addition / Tambah (+)', value: 'addition' },
      { label: 'Subtraction / Tolak (-)', value: 'subtraction' },
    ]
  }

  return [
    { label: 'Addition / Tambah (+)', value: 'addition' },
    { label: 'Subtraction / Tolak (-)', value: 'subtraction' },
    { label: 'Multiplication / Darab (×)', value: 'multiply' },
    { label: 'Division / Bahagi (÷)', value: 'divide' },
  ]
})

const isCorrect = computed(() => {
  if (difficulty === 'advanced') {
    return operationCorrect.value && answerCorrect.value
  }

  return operationCorrect.value
})

const correctAnswerLabel = computed(() => {
  return operationOptions.value.find((x) => x.value === question.value?.operation)?.label ?? ''
})

const isLastQuestion = computed(() => {
  return currentQuestionIndex.value === questions.value.length - 1
})

const isAdministrator = computed(() => {
  const cookie = Cookie.get('ismartsolve')
  if (!cookie) return false
  try {
    const auth = JSON.parse(cookie)

    return auth.role === 'administrator'
  } catch {
    return false
  }
})

const isStudent = computed(() => {
  const cookie = Cookie.get('ismartsolve')
  if (!cookie) return false
  try {
    const auth = JSON.parse(cookie)
    return auth.role === 'student'
  } catch {
    return false
  }
})

function submitAnswer() {
  answerRequired.value = false

  if (!question.value) return
  if (!selectedOperation.value) return

  // Reset
  operationCorrect.value = false
  answerCorrect.value = false

  // ----------------------------
  // Advanced
  // ----------------------------
  if (difficulty === 'advanced') {
    if (studentAnswer.value === null) {
      answerRequired.value = true
      return
    }

    operationCorrect.value = selectedOperation.value === question.value.operation

    answerCorrect.value = studentAnswer.value === question.value.answer

    const correct = operationCorrect.value && answerCorrect.value

    if (correct) {
      score.value++
    }

    results.value.push({
      question: question.value,
      selectedOperation: selectedOperation.value,
      studentAnswer: studentAnswer.value,
      operationCorrect: operationCorrect.value,
      answerCorrect: answerCorrect.value,
      correct,
    })

    submitted.value = true
    return
  }

  // ----------------------------
  // Easy & Intermediate
  // ----------------------------
  operationCorrect.value = selectedOperation.value === question.value.operation

  if (operationCorrect.value) {
    score.value++
  }

  results.value.push({
    question: question.value,
    selectedOperation: selectedOperation.value,
    studentAnswer: null,
    operationCorrect: operationCorrect.value,
    answerCorrect: true,
    correct: operationCorrect.value,
  })

  submitted.value = true
}

async function nextQuestion() {
  // If this is the last question, show the result dialog
  if (currentQuestionIndex.value >= questions.value.length - 1) {
    if (!quizSaved.value) {
      await saveQuizResult()
      quizSaved.value = true
    }
    showResultDialog.value = true
    return
  }

  // Reset for next question
  submitted.value = false
  selectedOperation.value = ''
  studentAnswer.value = null
  operationCorrect.value = false
  answerCorrect.value = false
  answerRequired.value = false

  currentQuestionIndex.value++
}

async function saveQuizResult() {
  if (!student.value) return

  const correctAnswers = results.value.filter((x) => x.correct).length
  const wrongAnswers = results.value.length - correctAnswers
  const percentage = Math.round((correctAnswers / results.value.length) * 100)
  console.log(student.value)
  console.log(student.value.id)
  console.log(results.value)
  const { data, error } = await createQuizResult({
    student_id: student.value.id,
    difficulty,
    total_questions: results.value.length,
    correct_answers: correctAnswers,
    wrong_answers: wrongAnswers,
    percentage,
    student_snapshot: student.value,
    results: results.value,
  })

  if (error) {
    console.error(error)
    return
  }
}

function restartQuiz() {
  confirm.require({
    header: 'Restart Quiz',
    message: 'Are you sure you want to restart the quiz?\n\nYour current progress will be lost.',
    icon: 'pi pi-exclamation-triangle',
    acceptLabel: 'Restart',
    rejectLabel: 'Cancel',
    acceptClass: 'restart-confirm-btn',
    rejectClass: 'restart-cancel-btn',

    accept: () => {
      router.go(0)
    },
  })
}

function exitQuiz() {
  confirm.require({
    header: 'Exit Quiz',
    message: 'Are you sure you want to exit the quiz?\n\nYour current progress will be lost.',
    icon: 'pi pi-exclamation-triangle',
    acceptLabel: 'Exit',
    rejectLabel: 'Cancel',
    acceptClass: 'exit-confirm-btn',
    rejectClass: 'exit-cancel-btn',

    accept: () => {
      router.push('/index')
    },
  })
}

function backToStudentHome() {
  confirm.require({
    header: 'Leave Quiz',
    message: 'Are you sure you want to go back?\n\nYour current progress will be lost.',
    icon: 'pi pi-exclamation-triangle',
    acceptLabel: 'Back',
    rejectLabel: 'Cancel',
    acceptClass: 'exit-confirm-btn',
    rejectClass: 'exit-cancel-btn',

    accept: () => {
      router.replace('/student-index')
    },
  })
}
</script>

// const difficulty = ref('easy')

<template>
  <div class="quiz-page">
    <div class="quiz-container">
      <Card class="quiz-card outer-card">
        <template #title>
          <div class="flex justify-content-between align-items-center">
            <div>
              <img :src="logo" alt="iSmartSolve" class="app-logo" />

              <div v-if="student" class="student-info mt-3">
                <i class="pi pi-user mr-2" style="font-size: 1.5rem"></i>

                {{ student.fullname }}
              </div>
            </div>

            <Tag :value="difficulty.toUpperCase()" severity="info" class="difficulty-tag" />
          </div>
        </template>

        <template #content>
          <div v-if="student && question" class="mt-1">
            <div class="flex justify-content-between align-items-center mb-3">
              <h3 class="m-0">QUESTION {{ currentQuestionIndex + 1 }}</h3>

              <Tag
                :value="`${currentQuestionIndex + 1} / ${questions.length}`"
                severity="contrast"
              />
            </div>

            <ProgressBar
              :value="((currentQuestionIndex + 1) / questions.length) * 100"
              :showValue="false"
              class="mb-4"
            />

            <!-- Question -->
            <!-- Question Panel -->
            <div class="panel">
              <div class="text-primary">Question</div>

              <p class="question-text">
                {{ question.en }}
              </p>

              <Divider />

              <div class="text-primary">Soalan</div>

              <p class="question-text">
                {{ question.ms }}
              </p>
            </div>

            <!-- Answer Panel -->
            <div class="panel mt-4">
              <h3 class="text-primary operation-title">Choose the Correct Operation</h3>

              <div class="operation-list">
                <label
                  v-for="option in operationOptions"
                  :key="option.value"
                  class="operation-card"
                  :class="{
                    selected: selectedOperation === option.value,
                    correct: submitted && option.value === question.operation,
                    wrong:
                      submitted &&
                      selectedOperation === option.value &&
                      option.value !== question.operation,
                  }"
                >
                  <RadioButton
                    v-model="selectedOperation"
                    name="operation"
                    :value="option.value"
                    :disabled="submitted"
                  />

                  <span class="operation-label">
                    {{ option.label }}
                  </span>
                </label>
              </div>
              <div v-if="difficulty === 'advanced'" class="mt-5">
                <div class="text-primary mb-3">Find the answer</div>

                <div class="answer-input-wrapper">
                  <InputNumber
                    v-model="studentAnswer"
                    placeholder="Enter your answer..."
                    @input="answerRequired = false"
                  />
                  <Message v-if="answerRequired" severity="error" size="small" class="mt-2">
                    Please enter your answer.
                  </Message>
                </div>
              </div>

              <!-- Bottom Toolbar -->
              <!-- Feedback -->
              <div class="feedback-section">
                <!-- Easy / Intermediate -->
                <Message
                  v-if="submitted && difficulty !== 'advanced'"
                  :severity="operationCorrect ? 'success' : 'error'"
                  class="mb-3"
                >
                  <div class="feedback-block">
                    <div class="feedback-title">Result</div>

                    <template v-if="operationCorrect">
                      <span class="feedback-result success">✅ Correct</span>
                    </template>

                    <template v-else>
                      <span class="feedback-result error">❌ Wrong</span>
                      <br />
                      Correct Operation:
                      <strong>{{ correctAnswerLabel }}</strong>
                    </template>
                  </div>
                </Message>

                <!-- Advanced -->
                <div v-if="submitted && difficulty === 'advanced'">
                  <Message :severity="operationCorrect ? 'success' : 'error'" class="mb-3">
                    <div class="feedback-block">
                      <div class="feedback-title">Step 1 : Formula</div>

                      <template v-if="operationCorrect">
                        <span class="feedback-result success">✅ Correct</span>
                      </template>

                      <template v-else>
                        <span class="feedback-result error">❌ Wrong</span>

                        <br />

                        Correct Formula:

                        <strong>Answer: {{ correctAnswerLabel }}</strong>
                      </template>
                    </div>
                  </Message>

                  <Message :severity="answerCorrect ? 'success' : 'error'" class="mb-3">
                    <div class="feedback-block">
                      <div class="feedback-title">Step 2 : Answer</div>

                      <template v-if="answerCorrect">
                        <span class="feedback-result success">✅ Correct</span>
                        <br />
                        Answer: {{ question?.answer }}
                      </template>

                      <template v-else>
                        <span class="feedback-result error">❌ Wrong</span>
                        <br />
                        Correct Answer:
                        <strong>{{ question?.answer }}</strong>
                      </template>
                    </div>
                  </Message>

                  <div class="working-box">
                    <div class="feedback-title">Working / Jalan Kerja</div>

                    <div class="working-text">
                      {{ question?.working }}
                    </div>
                  </div>
                </div>
              </div>

              <!-- Button -->
              <div class="button-row">
                <!-- Left buttons -->
                <div class="button-group">
                  <Button
                    v-if="isAdministrator"
                    label="Exit"
                    icon="pi pi-sign-out"
                    severity="danger"
                    class="exit-button"
                    @click="exitQuiz"
                  />

                  <Button
                    v-if="isStudent"
                    label="Back"
                    icon="pi pi-arrow-left"
                    severity="warning"
                    @click="backToStudentHome"
                  />

                  <Button
                    label="Restart Quiz"
                    icon="pi pi-refresh"
                    severity="info"
                    @click="restartQuiz"
                  />
                </div>

                <!-- Right buttons -->
                <div class="button-group">
                  <Button
                    v-if="!submitted"
                    label="Submit Answer"
                    icon="pi pi-check"
                    severity="success"
                    :disabled="
                      !selectedOperation || (difficulty === 'advanced' && studentAnswer === null)
                    "
                    @click="submitAnswer"
                  />

                  <Button
                    v-else
                    :label="isLastQuestion ? 'View Result' : 'Next Question'"
                    :icon="isLastQuestion ? 'pi pi-chart-bar' : 'pi pi-arrow-right'"
                    iconPos="right"
                    @click="nextQuestion"
                  />
                </div>
              </div>
            </div>
          </div>

          <div v-else class="text-center p-5">
            <ProgressSpinner />
            <div class="mt-3">Loading questions...</div>
          </div>
        </template>
      </Card>
    </div>
  </div>
  <!-- DIALOGS -->
  <QuizResultDialog
    v-if="student"
    v-model:visible="showResultDialog"
    :student="student"
    :difficulty="difficulty"
    :results="results"
  />
  <ConfirmDialog />
</template>

<style scoped>
.quiz-page {
  min-height: 100vh;

  background-image: url('@/assets/images/abstract-quiz-bg.png');
  background-repeat: no-repeat;
  background-position: center;
  background-size: cover;

  padding: 40px 0;
}

.quiz-container {
  width: 70%;
  max-width: 1400px;
  margin: 0 auto;
}

.quiz-card {
  max-height: 90vh;
  overflow-y: auto;
  overflow-x: hidden;

  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE/Edge */
}

.quiz-card::-webkit-scrollbar {
  display: none; /* Chrome, Safari */
}

:deep(.outer-card.p-card) {
  height: 100%;
  display: flex;
  flex-direction: column;

  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(8px);
  border-radius: 20px;
}

.question-text {
  font-size: 1.35rem;
  line-height: 1.5;
}

.text-primary {
  color: #1976d2;
  font-weight: 400;
  font-size: 1.35rem;
}
.operation-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.operation-card {
  display: flex;
  align-items: center;
  gap: 18px;

  padding: 10px;

  border: 2px solid #d9e2ec;
  border-radius: 16px;

  cursor: pointer;

  transition: 0.25s;
  background: white;
}

.operation-card:hover {
  border-color: #2196f3;
  background: #f8fbff;
}

.operation-label {
  font-size: 1.35rem;
  font-weight: 600;
}

:deep(.p-radiobutton) {
  transform: scale(1.4);
}

.operation-title {
  margin-top: 0;
  margin-bottom: 1rem;
}

.operation-card.selected {
  border-color: #1976d2;
  background: #e3f2fd;
}

.operation-card.selected {
  border-color: #1976d2;
  background: #e3f2fd;
}

.operation-card.correct {
  border-color: #4caf50;
  background: #e8f5e9;
}

.operation-card.wrong {
  border-color: #f44336;
  background: #ffebee;
}

.p-button {
  height: 42px;
  font-size: 1.2rem;
  font-weight: 600;
  border-radius: 5px;
}

.feedback-area {
  min-height: 90px;
  margin-top: 1rem;
}

.panel {
  background: white;
  border-radius: 18px;
  border: 1px solid #e5e7eb;
  padding: 1rem;
}

.feedback-section {
  margin-top: 2rem;
}

.button-row {
  margin-top: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.button-group {
  display: flex;
  gap: 0.75rem;
}

.feedback {
  flex: 1;
  display: flex;
  align-items: center;
  min-height: 48px; /* same height as button */
}

.buttons {
  display: flex;
  align-items: center;
}

:deep(.difficulty-tag) {
  font-size: 1.1rem;
  font-weight: 700;
  padding: 0.6rem 1rem;
}

.app-logo {
  height: 50px;
  width: auto;
  display: block;
}

.feedback-text {
  font-size: 1.2rem;
  font-weight: 500;
}

.feedback-result {
  font-size: 1.5rem;
  font-weight: 700;
}

.feedback-result.success {
  color: #16a34a;
}

.feedback-result.error {
  color: #dc2626;
}

.answer-input-wrapper {
  width: 350px;
}

.feedback-title {
  font-size: 1.25rem; /* Increase from default */
  font-weight: 700;
  margin-bottom: 0.5rem;
  color: #1976d2;
}

.answer-input-wrapper :deep(.p-inputnumber) {
  width: 100%;
}

.answer-input-wrapper :deep(.p-inputtext) {
  width: 100%;
  font-size: 1.5rem;
  text-align: center;
  text-align: left;
}

.working-box {
  margin-top: 1rem;
  padding: 0.8rem;
  border: 1px solid #1976d2;
  border-radius: 8px;
  background: #f8fbff;
}

.working-title {
  color: #1976d2;
  font-size: 1rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.working-text {
  font-size: 1.4rem;
  font-weight: 600;
}

.exit-button {
  width: 120px !important;
}

/* ==========================================
   Tablet
========================================== */

@media (max-width: 992px) {
  .quiz-container {
    width: 92%;
  }

  .question-text,
  .text-primary,
  .operation-label {
    font-size: 1.2rem;
  }

  .answer-input-wrapper {
    width: 100%;
    max-width: 400px;
  }
}

/* ==========================================
   Mobile
========================================== */

@media (max-width: 768px) {
  .quiz-page {
    padding: 15px 0;
  }

  .quiz-container {
    width: 96%;
  }

  .quiz-card {
    max-height: none;
    overflow: visible;
  }

  /* Header */
  :deep(.p-card-title > div) {
    display: flex;
    flex-direction: column;
    gap: 15px;
    align-items: flex-start !important;
  }

  .app-logo {
    height: 40px;
  }

  .student-info {
    font-size: 1rem;
  }

  :deep(.difficulty-tag) {
    align-self: flex-start;
  }

  /* Question */

  h3 {
    font-size: 1.1rem;
  }

  .question-text {
    font-size: 1.05rem;
  }

  .text-primary {
    font-size: 1.05rem;
  }

  /* Operation cards */

  .operation-card {
    padding: 12px;
    gap: 12px;
  }

  .operation-label {
    font-size: 1rem;
  }

  :deep(.p-radiobutton) {
    transform: scale(1.1);
  }

  /* Answer */

  .answer-input-wrapper {
    width: 100%;
  }

  .answer-input-wrapper :deep(.p-inputtext) {
    font-size: 1.2rem;
  }

  /* Feedback */

  .feedback-title {
    font-size: 1rem;
  }

  .feedback-result {
    font-size: 1.15rem;
  }

  .working-text {
    font-size: 1rem;
  }

  /* Buttons */

  .button-row {
    flex-direction: column;
    gap: 15px;
    align-items: stretch;
  }

  .button-group {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .button-group .p-button {
    width: 100%;
  }

  /* Right button group (Submit / Next) comes first */
  .button-group:last-child {
    order: 1;
  }

  /* Left button group (Restart / Exit) comes second */
  .button-group:first-child {
    order: 2;
  }

  /* Individual button order */
  .button-group:first-child .p-button:nth-child(2) {
    order: 1; /* Restart */
  }

  .button-group:first-child .p-button:first-child {
    order: 2; /* Exit or Back */
  }

  .exit-button {
    width: 100% !important;
  }
}

/* ==========================================
   Small phones
========================================== */

@media (max-width: 480px) {
  .question-text {
    font-size: 1rem;
  }

  .operation-label {
    font-size: 0.95rem;
  }

  .feedback-result {
    font-size: 1rem;
  }

  .working-text {
    font-size: 0.95rem;
  }

  :deep(.difficulty-tag) {
    font-size: 0.9rem;
  }

  .p-button {
    font-size: 1rem;
  }
}
</style>
