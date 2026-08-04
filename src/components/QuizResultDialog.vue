<script setup lang="ts">
import { computed } from 'vue'

import type { Student } from '@/interfaces/student.interface'
import type { QuizResult } from '@/interfaces/quiz-result.interface'
import { generateQuizResultPdf } from '@/utils/pdf/quiz-result.pdf'

const props = defineProps<{
  visible: boolean
  student: Student
  difficulty: string
  results: QuizResult[]
}>()

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
}>()

const correctCount = computed(() => props.results.filter((x) => x.correct).length)

const wrongCount = computed(() => props.results.length - correctCount.value)

const percentage = computed(() => {
  if (!props.results.length) return 0

  return Math.round((correctCount.value / props.results.length) * 100)
})

function operationLabel(operation: string) {
  switch (operation) {
    case 'addition':
      return 'Addition (+)'
    case 'subtraction':
      return 'Subtraction (-)'
    case 'multiply':
      return 'Multiplication (×)'
    case 'divide':
      return 'Division (÷)'
    default:
      return '-'
  }
}

function exportPdf() {
  generateQuizResultPdf(props.student, props.results, props.difficulty)
}

function closeDialog() {
  emit('update:visible', false)
}
</script>

<template>
  <Dialog
    :visible="visible"
    modal
    :closable="false"
    :draggable="false"
    :style="{ width: '1200px' }"
  >
    <template #header>
      <div class="dialog-title">🎉 Quiz Completed</div>
    </template>

    <!-- Student -->
    <Card class="mb-4">
      <template #title> Student Information </template>

      <template #content>
        <div class="grid">
          <div class="col-12 md:col-6">
            <div class="info-label">Name</div>

            <div class="info-value">
              {{ student.fullname }}
            </div>
          </div>

          <div class="col-12 md:col-6">
            <div class="info-label">NRIC</div>

            <div class="info-value">
              {{ student.nric }}
            </div>
          </div>
        </div>
      </template>
    </Card>

    <!-- Statistics -->
    <div class="grid mb-4">
      <div class="col-12 md:col-4">
        <Card class="stat-card success">
          <template #content>
            <div class="stat-title">Correct Answers</div>

            <div class="stat-value">
              {{ correctCount }}
            </div>
          </template>
        </Card>
      </div>

      <div class="col-12 md:col-4">
        <Card class="stat-card danger">
          <template #content>
            <div class="stat-title">Wrong Answers</div>

            <div class="stat-value">
              {{ wrongCount }}
            </div>
          </template>
        </Card>
      </div>

      <div class="col-12 md:col-4">
        <Card class="stat-card primary">
          <template #content>
            <div class="stat-title">Percentage</div>

            <div class="stat-value">{{ percentage }}%</div>
          </template>
        </Card>
      </div>
    </div>

    <!-- Summary -->

    <Card>
      <template #title> Question Summary </template>

      <template #content>
        <DataTable :value="results" stripedRows responsiveLayout="scroll">
          <Column header="#">
            <template #body="{ index }">
              {{ index + 1 }}
            </template>
          </Column>

          <Column field="question.en" header="Question">
            <template #body="{ data }">
              <div class="question-cell">
                <div class="question-en">
                  {{ data.question.en }}
                </div>

                <div class="question-ms">
                  {{ data.question.ms }}
                </div>
              </div>
            </template>
          </Column>

          <Column header="Correct Formula">
            <template #body="{ data }">
              {{ operationLabel(data.question.operation) }}
            </template>
          </Column>

          <Column header="Student Formula">
            <template #body="{ data }">
              {{ operationLabel(data.selectedOperation) }}
            </template>
          </Column>

          <Column header="Student Answer">
            <template #body="{ data }">
              <template v-if="data.studentAnswer !== null">
                {{ data.studentAnswer }}
              </template>

              <template v-else> - </template>
            </template>
          </Column>

          <Column header="Correct Answer">
            <template #body="{ data }">
              {{ data.question.answer }}
            </template>
          </Column>

          <Column header="Status">
            <template #body="{ data }">
              <Tag v-if="data.correct" value="Correct" severity="success" />

              <Tag v-else value="Wrong" severity="danger" />
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <template #footer>
      <Button label="Export PDF" icon="pi pi-file-pdf" severity="danger" @click="exportPdf" />

      <Button label="Close" icon="pi pi-times" severity="secondary" @click="closeDialog" />
    </template>
  </Dialog>
</template>

<style scoped>
.dialog-title {
  font-size: 1.6rem;
  font-weight: 700;
}

.info-label {
  color: #6b7280;
  font-size: 0.9rem;
  margin-bottom: 0.3rem;
}

.info-value {
  font-size: 1.2rem;
  font-weight: 700;
}

.stat-card {
  text-align: center;
}

.stat-title {
  font-size: 1rem;
  margin-bottom: 0.8rem;
  font-weight: 600;
}

.stat-value {
  font-size: 2.5rem;
  font-weight: bold;
}

.success {
  border-left: 6px solid #22c55e;
}

.danger {
  border-left: 6px solid #ef4444;
}

.primary {
  border-left: 6px solid #1976d2;
}

.question-cell {
  max-width: 450px;
}

.question-en {
  font-weight: 600;
}

.question-ms {
  margin-top: 0.5rem;
  color: #6b7280;
  font-size: 0.9rem;
}

:deep(.p-dialog-content) {
  padding-top: 1rem;
}
</style>
