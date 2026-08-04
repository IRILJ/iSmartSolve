<script setup lang="ts">
import { ref, watch } from 'vue'
import { createUser } from '@/services/user.service'
import { useToast } from 'primevue/usetoast'
import { z } from 'zod'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { Form } from '@primevue/forms'

const formRef = ref()
const formKey = ref(0)
const initialValues = {
  studentName: '',
  studentIC: '',
}

const resolver = zodResolver(
  z.object({
    studentName: z.string().trim().min(1, 'Student name is required'),

    studentIC: z
      .string()
      .length(12, 'IC number must be exactly 12 digits')
      .regex(/^\d+$/, 'IC number must contain only numbers'),
  }),
)

const toast = useToast()
const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'save', student: { name: string; ic: string }): void
}>()

watch(
  () => props.visible,

  (visible) => {
    if (visible) {
      formKey.value++
    }
  },
)

async function save({ valid, values }: any) {
  if (!valid) return
  console.log(values.studentName)
  console.log(values.studentIC)

  const { data, error } = await createUser({
    name: values.studentName.toUpperCase(),
    ic: values.studentIC,
  })

  if (error) {
    if (error.code === '23505') {
      // Duplicate key
      toast.add({
        severity: 'warn',
        summary: 'Duplicate IC',
        detail: 'IC number already exists.',
        life: 5000,
      })
    } else {
      toast.add({
        severity: 'error',
        summary: 'Error',
        detail: error.message,
        life: 5000,
      })
    }
    return
  }

  toast.add({
    severity: 'success',
    summary: 'Success',
    detail: 'Student added successfully.',
    life: 5000,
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
    header="Add Student"
    :style="{ width: '450px' }"
    @update:visible="emit('update:visible', $event)"
  >
    <template #default>
      <Form
        :key="formKey"
        ref="formRef"
        v-slot="$form"
        :resolver="resolver"
        :initialValues="initialValues"
        @submit="save"
      >
        <div class="flex flex-column gap-4">
          <div>
            <label class="block mb-2 font-medium"> Student Name </label>

            <InputText name="studentName" fluid style="text-transform: uppercase" />
            <Message
              v-if="$form.studentName?.invalid"
              severity="error"
              size="small"
              variant="simple"
            >
              {{ $form.studentName.error?.message }}
            </Message>
          </div>

          <div>
            <label class="block mb-2 font-medium"> IC Number </label>
            <InputMask
              name="studentIC"
              mask="999999999999"
              slotChar=""
              placeholder="19010213XXXX"
              fluid
            />

            <Message v-if="$form.studentIC?.invalid" severity="error" size="small" variant="simple">
              {{ $form.studentIC.error?.message }}
            </Message>
          </div>
        </div>
      </Form>
    </template>
    <template #footer>
      <Button label="Cancel" severity="secondary" @click="close" />

      <Button label="Save" icon="pi pi-check" @click="formRef?.submit()" />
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

:deep(.p-inputtext) {
  font-size: 1.2rem;
  padding: 0.9rem 1rem;
}
</style>
