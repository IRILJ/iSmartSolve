<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import * as Cookie from 'tiny-cookie'
import { useConfirm } from 'primevue/useconfirm'

import Card from 'primevue/card'
import Button from 'primevue/button'
import Select from 'primevue/select'
import InputText from 'primevue/inputtext'
import ProgressSpinner from 'primevue/progressspinner'

import logo from '@/assets/images/logo.png'

import type { Student } from '@/interfaces/student.interface'
import { getUserById } from '@/services/user.service'

const router = useRouter()
const confirm = useConfirm()
const loading = ref(true)
const student = ref<Student | null>(null)
const difficulty = ref('easy')

const difficultyOptions = [
  {
    label: 'Easy',
    value: 'easy',
  },
  {
    label: 'Intermediate',
    value: 'intermediate',
  },
  {
    label: 'Advanced',
    value: 'advanced',
  },
]

onMounted(async () => {
  const cookie = Cookie.get('ismartsolve')

  if (!cookie) {
    router.replace('/login')
    return
  }

  try {
    const auth = JSON.parse(cookie)

    // Must be a student
    if (auth.role !== 'student') {
      Cookie.remove('ismartsolve')
      router.replace('/login')
      return
    }

    const { data, error } = await getUserById(auth.id)

    if (error || !data) {
      Cookie.remove('ismartsolve')
      router.replace('/login')
      return
    }

    student.value = data
  } catch {
    Cookie.remove('ismartsolve')
    router.replace('/login')
  } finally {
    loading.value = false
  }
})

function startQuiz() {
  if (!student.value) return

  router.push({
    path: '/quiz',
    query: {
      studentId: student.value.id,
      difficulty: difficulty.value,
    },
  })
}

function signOut() {
  confirm.require({
    header: 'Sign Out',
    message: 'Are you sure you want to sign out?',
    icon: 'pi pi-sign-out',
    acceptLabel: 'Sign Out',
    rejectLabel: 'Cancel',
    acceptClass: 'signout-confirm-btn',
    rejectClass: 'signout-cancel-btn',

    accept: () => {
      Cookie.remove('ismartsolve')

      router.replace('/login')
    },
  })
}
</script>

<template>
  <div class="student-page">
    <Card class="student-card">
      <template #title>
        <div class="text-center">
          <img :src="logo" class="logo" />

          <h2>Start Quiz</h2>

          <p>Select the quiz difficulty to begin.</p>
        </div>
      </template>

      <template #content>
        <div v-if="loading" class="loading">
          <ProgressSpinner />
        </div>

        <template v-else-if="student">
          <div class="field">
            <label>Student Name</label>

            <InputText :modelValue="student.fullname" disabled fluid />
          </div>

          <div class="field mt-4">
            <label>IC Number</label>

            <InputText :modelValue="student.nric" disabled fluid />
          </div>

          <div class="field mt-4">
            <label>Difficulty</label>

            <Select
              v-model="difficulty"
              :options="difficultyOptions"
              optionLabel="label"
              optionValue="value"
              fluid
            />
          </div>

          <Button label="Start Quiz" icon="pi pi-play" class="mt-5" fluid @click="startQuiz" />
          <Button
            label="Sign Out"
            icon="pi pi-sign-out"
            severity="danger"
            outlined
            class="mt-3"
            fluid
            @click="signOut"
          />
        </template>
      </template>
    </Card>
  </div>
  <ConfirmDialog />
</template>

<style scoped>
.student-page {
  min-height: 100vh;

  display: flex;
  justify-content: center;
  align-items: center;

  background-image: url('@/assets/images/abstract-quiz-bg.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.student-card {
  width: 100%;
  max-width: 520px;
  border-radius: 18px;
}

.logo {
  width: 270px;
  display: block;
  margin: 0 auto 1rem;
}

.text-center {
  text-align: center;
}

.text-center h2 {
  margin-bottom: 0.5rem;
}

.text-center p {
  color: #666;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.field label {
  font-weight: 600;
}

.loading {
  display: flex;
  justify-content: center;
  padding: 2rem;
}

:deep(.p-inputtext) {
  font-size: 1.2rem;
  padding: 0.9rem 1rem;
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

.p-button {
  height: 45px;
  font-size: 1.2rem;
  font-weight: 600;
}
</style>
