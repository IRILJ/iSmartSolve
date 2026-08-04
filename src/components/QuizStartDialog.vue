<script setup lang="ts">
import { ref, watch } from 'vue'
import { useToast } from 'primevue/usetoast'
import Select from 'primevue/select'
import type { Student } from '@/interfaces/student.interface'
import { getUsers } from '@/services/user.service'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (
    e: 'start',
    payload: {
      student: Student
      difficulty: string
    },
  ): void
}>()

const toast = useToast()

const loading = ref(false)
const students = ref<Student[]>([])
const selectedStudent = ref<Student | null>(null)
const difficulty = ref('easy')

const difficultyOptions = [
  { label: 'Easy', value: 'easy' },
  { label: 'Intermediate', value: 'intermediate' },
  { label: 'Advanced', value: 'advanced' },
]

watch(
  () => props.visible,
  async (visible) => {
    if (!visible) return

    selectedStudent.value = null
    difficulty.value = 'easy'

    loading.value = true

    const { data, error } = await getUsers()

    loading.value = false

    if (error) {
      toast.add({
        severity: 'error',
        summary: 'Error',
        detail: error.message,
        life: 3000,
      })
      return
    }

    students.value = data ?? []
  },
)

function startQuiz() {
  if (!selectedStudent.value) {
    toast.add({
      severity: 'warn',
      summary: 'Validation',
      detail: 'Please select a student.',
      life: 3000,
    })
    return
  }

  emit('start', {
    student: selectedStudent.value,
    difficulty: difficulty.value,
  })

  emit('update:visible', false)
}

function close() {
  emit('update:visible', false)
}
</script>

<template>
  <Dialog
    :visible="visible"
    modal
    header="Start Quiz"
    :style="{ width: '500px' }"
    @update:visible="emit('update:visible', $event)"
  >
    <div class="flex flex-column gap-4">
      <div>
        <label class="block mb-2 font-semibold"> Student </label>

        <Select
          v-model="selectedStudent"
          :options="students"
          optionLabel="fullname"
          placeholder="Select Student"
          filter
          fluid
          :loading="loading"
        >
          <template #option="{ option }">
            <div class="flex justify-content-between w-full">
              <span>{{ option.fullname }}</span>
              <small>{{ option.nric }}</small>
            </div>
          </template>
        </Select>
      </div>

      <div>
        <label class="block mb-2 font-semibold"> Difficulty </label>

        <Select
          v-model="difficulty"
          :options="difficultyOptions"
          optionLabel="label"
          optionValue="value"
          fluid
        />
      </div>
    </div>

    <template #footer>
      <Button label="Cancel" severity="secondary" @click="close" />

      <Button label="Start Quiz" @click="startQuiz" />
    </template>
  </Dialog>
</template>
<style scoped>
.p-button {
  height: 42px;
  font-size: 1.2rem;
  font-weight: 600;
  border-radius: 5px;
}

:deep(.p-select) {
  font-size: 1.2rem;
}

:deep(.p-select-label) {
  font-size: 1.2rem;
  padding: 0.9rem 1rem;
}

:global(.p-select-option) {
  font-size: 1.2rem;
}

:global(.p-select-option-label) {
  font-size: 1.2rem;
}
</style>
