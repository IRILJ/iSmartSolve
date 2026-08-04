<script setup lang="ts">
import { ref, watch } from 'vue'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import Dialog from 'primevue/dialog'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import ProgressSpinner from 'primevue/progressspinner'

import QuizResultDialog from '@/components/QuizResultDialog.vue'
import { getQuizReports } from '@/services/quiz-result.service'

import type { Difficulty } from '@/interfaces/question.interface'

const visible = defineModel<boolean>('visible')

const loading = ref(false)
const reports = ref<any[]>([])

const showQuizResultDialog = ref(false)
const selectedStudent = ref<any>(null)
const selectedResults = ref<any[]>([])
const selectedDifficulty = ref<Difficulty>('easy')

watch(
  visible,
  async (value) => {
    if (!value) return

    loading.value = true

    const { data, error } = await getQuizReports()

    if (error) {
      console.error(error)
    } else {
      reports.value = data ?? []
    }

    loading.value = false
  },
  { immediate: true },
)

function difficultySeverity(difficulty: string) {
  switch (difficulty) {
    case 'easy':
      return 'success'

    case 'intermediate':
      return 'warn'

    case 'advanced':
      return 'danger'

    default:
      return 'secondary'
  }
}

function percentageSeverity(percentage: number) {
  return percentage >= 50 ? 'success' : 'danger'
}

function formatDate(date: string) {
  return new Date(date).toLocaleString()
}

function openReport(event: any) {
  const report = event.data

  selectedStudent.value = report.student_snapshot
  selectedResults.value = report.results
  selectedDifficulty.value = report.difficulty

  showQuizResultDialog.value = true
}

function printReport() {
  const doc = new jsPDF('landscape', 'mm', 'a4')

  doc.setFontSize(18)
  doc.text('Quiz Results Report', 14, 15)

  doc.setFontSize(10)
  doc.text(`Printed: ${new Date().toLocaleString()}`, 14, 22)

  autoTable(doc, {
    startY: 30,
    head: [['Student', 'NRIC', 'Difficulty', 'Correct', 'Wrong', 'Percentage', 'Date Taken']],
    body: reports.value.map((r) => [
      r.student_snapshot.fullname,
      r.student_snapshot.nric,
      r.difficulty.toUpperCase(),
      r.correct_answers,
      r.wrong_answers,
      `${r.percentage}%`,
      new Date(r.created_at).toLocaleString(),
    ]),
    styles: {
      fontSize: 10,
      cellPadding: 3,
    },
    headStyles: {
      fillColor: [25, 118, 210],
    },
  })

  window.open(doc.output('bloburl'))
}
</script>

<template>
  <Dialog
    v-model:visible="visible"
    modal
    header="Quiz Reports"
    :style="{ width: '1100px', maxWidth: '98vw' }"
    :breakpoints="{
      '1200px': '95vw',
      '768px': '98vw',
      '640px': '100vw',
    }"
    :draggable="false"
  >
    <div v-if="loading" class="loading-container">
      <ProgressSpinner />
    </div>

    <template v-else>
      <div class="table-hint">
        <span><i>Click a row to view detailed report.</i></span>
      </div>
      <DataTable
        :value="reports"
        paginator
        :rows="10"
        stripedRows
        responsiveLayout="scroll"
        showGridlines
        selectionMode="single"
        @row-click="openReport"
        class="clickable-table mt-3"
      >
        <Column header="Student">
          <template #body="{ data }">
            {{ data.student_snapshot.fullname }}
          </template>
        </Column>

        <Column header="NRIC">
          <template #body="{ data }">
            {{ data.student_snapshot.nric }}
          </template>
        </Column>

        <Column field="difficulty" header="Difficulty">
          <template #body="{ data }">
            <Tag
              :value="data.difficulty.toUpperCase()"
              :severity="difficultySeverity(data.difficulty)"
            />
          </template>
        </Column>

        <Column field="correct_answers" header="Correct" />

        <Column field="wrong_answers" header="Wrong" />

        <Column header="Percentage">
          <template #body="{ data }">
            <Tag :value="`${data.percentage}%`" :severity="percentageSeverity(data.percentage)" />
          </template>
        </Column>

        <Column field="created_at" header="Date Taken">
          <template #body="{ data }">
            {{ formatDate(data.created_at) }}
          </template>
        </Column>

        <template #empty>
          <div class="empty-state">No reports found.</div>
        </template>
      </DataTable>
    </template>

    <div class="report-footer">
      <Button label="Print Report" icon="pi pi-print" severity="contrast" @click="printReport" />
    </div>

    <QuizResultDialog
      v-if="selectedStudent"
      v-model:visible="showQuizResultDialog"
      :student="selectedStudent"
      :difficulty="selectedDifficulty"
      :results="selectedResults"
    />
  </Dialog>
</template>

<style scoped>
.loading-container {
  display: flex;
  justify-content: center;
  padding: 50px;
}

.empty-state {
  text-align: center;
  padding: 30px;
  color: #777;
}

:deep(.p-dialog-title) {
  font-size: 1.5rem;
  font-weight: 700;
}

:deep(.p-datatable-thead > tr > th) {
  text-align: center;
  font-size: 1.05rem;
}

:deep(.p-datatable-tbody > tr > td) {
  text-align: center;
  font-size: 1rem;
}

:deep(.p-tag) {
  font-size: 0.95rem;
  font-weight: 600;
}

.clickable-table :deep(.p-datatable-tbody > tr) {
  cursor: pointer;
}

.clickable-table :deep(.p-datatable-tbody > tr:hover) {
  background: #eef6ff;
}

.report-footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 1.5rem;
}
/* ==========================================
   Tablet
========================================== */

@media (max-width: 992px) {
  :deep(.p-dialog-content) {
    padding: 1rem;
  }

  :deep(.p-datatable table) {
    min-width: 900px;
  }
}

/* ==========================================
   Mobile
========================================== */

@media (max-width: 768px) {
  :deep(.p-dialog-title) {
    font-size: 1.25rem;
  }

  :deep(.p-dialog-content) {
    padding: 0.75rem;
    max-height: 75vh;
    overflow-y: auto;
  }

  .table-hint {
    text-align: center;
    font-size: 0.9rem;
    margin-bottom: 0.75rem;
  }

  :deep(.p-datatable table) {
    min-width: 850px;
  }

  :deep(.p-datatable-thead > tr > th) {
    font-size: 0.9rem;
    white-space: nowrap;
  }

  :deep(.p-datatable-tbody > tr > td) {
    font-size: 0.9rem;
    white-space: nowrap;
    padding: 0.75rem;
  }

  :deep(.p-tag) {
    font-size: 0.8rem;
  }

  :deep(.p-paginator) {
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem;
  }

  .report-footer {
    margin-top: 1rem;
  }

  .report-footer .p-button {
    width: 100%;
  }

  .loading-container {
    padding: 30px;
  }

  .empty-state {
    font-size: 0.95rem;
    padding: 20px;
  }
}

/* ==========================================
   Small phones
========================================== */

@media (max-width: 480px) {
  :deep(.p-dialog-title) {
    font-size: 1.1rem;
  }

  :deep(.p-datatable-thead > tr > th),
  :deep(.p-datatable-tbody > tr > td) {
    font-size: 0.8rem;
  }

  :deep(.p-tag) {
    font-size: 0.75rem;
  }

  .table-hint {
    font-size: 0.85rem;
  }
}
</style>
