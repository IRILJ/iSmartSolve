<script setup lang="ts">
import { ref, watch } from 'vue'

import Dialog from 'primevue/dialog'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import ProgressSpinner from 'primevue/progressspinner'

import { getQuizResults } from '@/services/quiz-result.service'

const visible = defineModel<boolean>('visible')

const loading = ref(false)
const results = ref<any[]>([])

watch(
  visible,
  async (value) => {
    if (!value) return

    loading.value = true

    const { data, error } = await getQuizResults()

    if (error) {
      console.error(error)
    } else {
      results.value = data ?? []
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
</script>

<template>
  <Dialog
    v-model:visible="visible"
    modal
    header="Quiz Results"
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

    <DataTable
      v-else
      :value="results"
      paginator
      :rows="10"
      stripedRows
      responsiveLayout="scroll"
      removableSort
      showGridlines
    >
      <Column header="Student" sortable>
        <template #body="{ data }">
          {{ data.student_snapshot.fullname }}
        </template>
      </Column>

      <Column header="NRIC" sortable>
        <template #body="{ data }">
          {{ data.student_snapshot.nric }}
        </template>
      </Column>

      <Column field="difficulty" header="Difficulty" sortable>
        <template #body="{ data }">
          <Tag
            :value="data.difficulty.toUpperCase()"
            :severity="difficultySeverity(data.difficulty)"
          />
        </template>
      </Column>

      <Column field="correct_answers" header="Correct" sortable />

      <Column field="wrong_answers" header="Wrong" sortable />

      <Column field="percentage" header="Percentage" sortable>
        <template #body="{ data }">
          <Tag :value="`${data.percentage}%`" :severity="percentageSeverity(data.percentage)" />
        </template>
      </Column>

      <Column field="created_at" header="Date Taken" sortable>
        <template #body="{ data }">
          {{ formatDate(data.created_at) }}
        </template>
      </Column>

      <template #empty>
        <div class="empty-state">No quiz results found.</div>
      </template>
    </DataTable>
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

:deep(.p-datatable-header) {
  font-size: 1.1rem;
}

:deep(.p-datatable-thead > tr > th) {
  font-size: 1.05rem;
  text-align: center;
}

:deep(.p-datatable-tbody > tr > td) {
  text-align: center;
  font-size: 1rem;
}

:deep(.p-tag) {
  font-size: 0.95rem;
  font-weight: 600;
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
}
</style>
