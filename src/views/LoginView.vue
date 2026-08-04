<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Card from 'primevue/card'
import Password from 'primevue/password'
import Button from 'primevue/button'
import Message from 'primevue/message'
import InputText from 'primevue/inputtext'
import Dialog from 'primevue/dialog'

import * as Cookie from 'tiny-cookie'

import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { z } from 'zod'

import { login } from '@/services/auth.service'
import logo from '@/assets/images/logo.png'

const router = useRouter()
const showError = ref(false)

const resolver = zodResolver(
  z.object({
    username: z
      .string()
      .min(1, 'Please enter your IC Number.')
      .length(12, 'IC Number must contain 12 digits.'),

    password: z.string().min(1, 'Please enter your password.'),
  }),
)

const onFormSubmit = async ({ valid, values }: any) => {
  if (!valid) return

  try {
    console.log(values.username, values.password)
    const user = await login(values.username, values.password)
    if (!user) {
      console.log('Invalid username or password')
      showError.value = true
      return
    }

    // Save authentication data
    Cookie.set(
      'ismartsolve',
      JSON.stringify({
        id: user.id,
        auth: true,
        nric: user.nric,
        role: user.role,
      }),
    )

    switch (user.role) {
      case 'administrator':
        router.replace('/index')
        break
      case 'student':
        router.replace('/student-index')
        break
    }
    console.log('Login successful')

    console.log(user)
  } catch (err) {
    console.error(err)
  }
}

onMounted(() => {
  const cookie = Cookie.get('ismartsolve')
  if (!cookie) return
  try {
    const auth = JSON.parse(cookie)

    if (!auth.auth) return

    switch (auth.role) {
      case 'administrator':
        router.replace('/index')
        break

      case 'student':
        router.replace('/student-index')
        break

      default:
        Cookie.remove('ismartsolve')
    }
  } catch {
    Cookie.remove('ismartsolve')
  }
})
</script>

<template>
  <div class="pv-page">
    <Card class="login-card">
      <template #title>
        <div class="text-center">
          <img :src="logo" alt="iSmartSolve" class="logo" />

          <p>Please sign in to continue</p>
        </div>
      </template>

      <template #content>
        <Form
          :resolver="resolver"
          :initialValues="{
            username: '',
            password: '',
          }"
          @submit="onFormSubmit"
          v-slot="$form"
        >
          <div class="field">
            <label>IC Number</label>

            <InputText
              name="username"
              placeholder="19010613XXXX"
              maxlength="12"
              fluid
              @input="(e) => ((e as any).target.value = (e as any).target.value.replace(/\D/g, ''))"
            />

            <Message v-if="$form.username?.invalid" severity="error" size="small" variant="simple">
              {{ $form.username.error?.message }}
            </Message>
          </div>

          <div class="field mt-4">
            <label>Password</label>

            <Password name="password" :feedback="false" toggleMask fluid />

            <Message v-if="$form.password?.invalid" severity="error" size="small" variant="simple">
              {{ $form.password.error?.message }}
            </Message>
          </div>

          <Button type="submit" label="Login" icon="pi pi-sign-in" class="mt-3" fluid />
        </Form>
      </template>
    </Card>
  </div>
  <Dialog v-model:visible="showError" modal header="Login Failed" :style="{ width: '25rem' }">
    <p>Invalid username or password.</p>

    <template #footer>
      <Button label="OK" @click="showError = false" style="width: 70px" />
    </template>
  </Dialog>
</template>

<style scoped>
.login-card {
  width: 100%;
  max-width: 420px;
  border-radius: 16px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

:deep(.p-inputtext) {
  font-size: 1.2rem;
  padding: 0.9rem 1rem;
}

.text-center {
  text-align: center;
}

h2 {
  margin: 0;
}

p {
  margin-top: 0.5rem;
  color: #6b7280;
}

.pv-page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-image: url('@/assets/images/abstract-quiz-bg.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.p-button {
  height: 42px;
  font-size: 1.2rem;
  font-weight: 600;
  border-radius: 5px;
}

.logo {
  max-width: 280px;
  width: 100%;
  height: auto;
  display: block;
  margin: 0 auto 1rem;
}
</style>
