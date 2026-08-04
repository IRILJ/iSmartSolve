<script setup lang="ts">
import { ref, watch } from 'vue'
import { getUsers } from '@/services/user.service'
import type { Student } from '@/interfaces/student.interface'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
}>()

const loading = ref(false)
const students = ref<Student[]>([])

watch(
  () => props.visible,
  async (visible) => {
    if (!visible) return
    loading.value = true
    const { data, error } = await getUsers()
    if (!error) {
      students.value = data ?? []
    }

    loading.value = false
  },
)
</script>

<template>
  <Dialog
    :visible="visible"
    modal
    header=" Students"
    :style="{ width: '800px' }"
    @update:visible="emit('update:visible', $event)"
  >
    <DataTable
      :value="students"
      :loading="loading"
      stripedRows
      showGridlines
      paginator
      :rows="10"
      responsiveLayout="scroll"
    >
      <Column field="fullname" header="Student Name" />
      <Column field="nric" header="IC Number" />
    </DataTable>
  </Dialog>
</template>
