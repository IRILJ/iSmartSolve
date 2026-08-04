<script setup lang="ts">
import * as Cookie from 'tiny-cookie'
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { getStudentCount } from '@/services/user.service'
import { useConfirm } from 'primevue/useconfirm'

import {
  getQuizResultCount,
  getTotalPassCount,
  getAverageScore,
  getLeaderboard,
} from '@/services/quiz-result.service'

// DIALOGS
import StudentFormDialog from '@/components/StudentFormDialog.vue'
import StudentListDialog from '@/components/StudentListDialog.vue'
import QuizResultListDialog from '@/components/QuizResultListDialog.vue'
import QuizStartDialog from '@/components/QuizStartDialog.vue'
import QuizReportDialog from '@/components/QuizReportDialog.vue'

// INTERFACES
import type { Student } from '@/interfaces/student.interface'
import type { Leaderboard } from '@/interfaces/leaderboard.interface'

// OTHERS
import logo from '@/assets/images/logo.png'

const confirm = useConfirm()
const router = useRouter()
const toast = useToast()
const totalStudents = ref(0)
const showStudentFormDialog = ref(false)
const showStudentListDialog = ref(false)
const showQuizResultDialog = ref(false)
const showQuizStartDialog = ref(false)
const showQuizReportDialog = ref(false)
const totalTestsTaken = ref(0)
const totalPass = ref(0)
const averageScore = ref(0)
const leaderboard = ref<Leaderboard[]>([])
const selectedDifficulty = ref('all')

const difficultyOptions = [
  { label: 'All Difficulties', value: 'all' },
  { label: 'Easy', value: 'easy' },
  { label: 'Intermediate', value: 'intermediate' },
  { label: 'Advanced', value: 'advanced' },
]

const statistics = [
  {
    title: 'Add Student',
    icon: 'pi pi-user-plus',
    action: () => (showStudentFormDialog.value = true),
    isAction: true,
  },
  {
    title: 'Total Students',
    value: totalStudents,
    isAction: false,
  },
  {
    title: 'Total Tests Taken',
    value: totalTestsTaken,
    isAction: false,
  },
  {
    title: 'Total Pass',
    value: totalPass,
    isAction: false,
  },
  {
    title: 'Average Score',
    suffix: '%',
    value: averageScore,
    isAction: false,
  },
]

const actions = [
  {
    title: 'Start Quiz',
    icon: 'pi pi-play-circle',
    click: () => (showQuizStartDialog.value = true),
  },
  {
    title: 'Results',
    icon: 'pi pi-chart-bar',
    click: () => (showQuizResultDialog.value = true),
  },
  {
    title: 'Students',
    icon: 'pi pi-users',
    click: () => (showStudentListDialog.value = true),
  },
  {
    title: 'Reports',
    icon: 'pi pi-print',
    click: () => (showQuizReportDialog.value = true),
  },
  {
    title: 'Sign Out',
    icon: 'pi pi-sign-out',
    click: signOut,
  },
]

// METHODS

function startQuiz({ student, difficulty }: { student: Student; difficulty: string }) {
  router.push({
    path: '/quiz',
    query: {
      studentId: student.id,
      difficulty,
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
    rejectClass: 'signout-confirm-btn',

    accept: () => {
      Cookie.remove('ismartsolve')
      router.replace('/login')
    },
  })
}

const filteredLeaderboard = computed(() => {
  if (selectedDifficulty.value === 'all') {
    return leaderboard.value
  }

  return leaderboard.value.filter((item) => item.difficulty === selectedDifficulty.value)
})

onMounted(async () => {
  // ----------------------------------
  // Authentication & Authorization
  // ----------------------------------
  const cookie = Cookie.get('ismartsolve')

  if (!cookie) {
    router.replace('/login')
    return
  }

  try {
    const auth = JSON.parse(cookie)

    if (auth.role !== 'administrator') {
      Cookie.remove('ismartsolve')
      router.replace('/login')
      return
    }
  } catch {
    Cookie.remove('ismartsolve')
    router.replace('/login')
    return
  }

  // ----------------------------------
  // Total students
  // ----------------------------------
  const { count: studentCount, error: studentError } = await getStudentCount()

  if (studentError) {
    console.error(studentError)
  } else {
    totalStudents.value = studentCount ?? 0
  }

  // ----------------------------------
  // Total tests taken
  // ----------------------------------
  const { count: quizCount, error: quizError } = await getQuizResultCount()

  if (quizError) {
    console.error(quizError)
  } else {
    totalTestsTaken.value = quizCount ?? 0
  }

  // ----------------------------------
  // Total pass
  // ----------------------------------
  const { count: passCount, error: passError } = await getTotalPassCount()

  if (passError) {
    console.error(passError)
  } else {
    totalPass.value = passCount ?? 0
  }

  // ----------------------------------
  // Average score
  // ----------------------------------
  const { average, error: averageError } = await getAverageScore()

  if (averageError) {
    console.error(averageError)
  } else {
    averageScore.value = average
  }

  // ----------------------------------
  // Leaderboard
  // ----------------------------------
  const { data: leaderboardData, error: leaderboardError } = await getLeaderboard()

  if (leaderboardError) {
    console.error(leaderboardError)
  } else {
    leaderboard.value = leaderboardData
  }
})
</script>

<template>
  <div class="page">
    <div class="container">
      <div class="logo-container">
        <img :src="logo" alt="iSmartSolve" class="logo" />
      </div>
      <div class="cards">
        <div
          v-for="item in statistics"
          :key="item.title"
          class="card"
          :class="{ 'action-card': item.isAction }"
          @click="item.action?.()"
        >
          <template v-if="item.isAction">
            <i :class="item.icon" class="action-icon"></i>
            <div class="action-title">
              {{ item.title }}
            </div>
          </template>

          <template v-else>
            <div class="card-title">
              {{ item.title }}
            </div>

            <div class="card-value">{{ item.value }}{{ item.suffix ?? '' }}</div>
          </template>
        </div>
      </div>

      <div class="cards">
        <div
          v-for="action in actions"
          :key="action.title"
          class="card action-card"
          @click="action.click?.()"
        >
          <i :class="action.icon" class="action-icon" />

          <div class="action-title">
            {{ action.title }}
          </div>
        </div>
      </div>

      <div class="table-card">
        <div class="leaderboard-header">
          <h2 class="m-0">🏆 Leaderboard</h2>

          <Select
            v-model="selectedDifficulty"
            :options="difficultyOptions"
            optionLabel="label"
            optionValue="value"
            class="difficulty-filter"
          />
        </div>

        <!-- Desktop -->
        <div class="leaderboard-table">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Student</th>
                <th>Difficulty</th>
                <th>Score</th>
                <th>Percentage</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="item in filteredLeaderboard" :key="item.rank">
                <td>#{{ item.rank }}</td>
                <td>{{ item.student }}</td>
                <td>{{ item.difficulty.toUpperCase() }}</td>
                <td>{{ item.score }}</td>
                <td>{{ item.percentage }}%</td>
              </tr>

              <tr v-if="filteredLeaderboard.length === 0">
                <td colspan="5">No data available.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Mobile -->
        <div class="leaderboard-mobile">
          <div
            class="leaderboard-item"
            v-for="item in filteredLeaderboard"
            :key="'mobile-' + item.rank"
          >
            <div class="leaderboard-top">
              <span class="rank">#{{ item.rank }}</span>
              <span class="difficulty">
                {{ item.difficulty.toUpperCase() }}
              </span>
            </div>

            <div class="student">
              {{ item.student }}
            </div>

            <div class="leaderboard-bottom">
              <span
                >Score: <strong>{{ item.score }}</strong></span
              >
              <span>{{ item.percentage }}%</span>
            </div>
          </div>

          <div v-if="filteredLeaderboard.length === 0" class="leaderboard-empty">
            No data available.
          </div>
        </div>
      </div>

      <!-- Dialog -->
      <StudentFormDialog v-model:visible="showStudentFormDialog" />
      <StudentListDialog v-model:visible="showStudentListDialog" />
      <QuizResultListDialog v-model:visible="showQuizResultDialog" />
      <QuizStartDialog v-model:visible="showQuizStartDialog" @start="startQuiz" />
      <QuizReportDialog v-model:visible="showQuizReportDialog" />
      <ConfirmDialog />
    </div>
  </div>
</template>

<style scoped>
* {
  box-sizing: border-box;
}

.logo-container {
  display: flex;
  justify-content: center;
  margin-bottom: 30px;
}

.logo {
  height: 90px; /* Adjust as needed */
  width: auto;
}

.page {
  min-height: 100vh;
  background-image: url('@/assets/images/abstract-quiz-bg.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
}

.cards {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
}

.card {
  flex: 1;
  background: white;
  border-radius: 15px;
  padding: 25px;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 170px;
}

.card-title {
  color: #666;
  font-size: 18px;
}

.card-value {
  font-size: 60px;
  color: #2196f3;
  font-weight: bold;
  margin-top: 15px;
}

.table-card {
  background: white;
  border-radius: 15px;
  padding: 25px;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1);
}

table {
  width: 100%;
  border-collapse: collapse;
}

thead {
  background: #2196f3;
  color: white;
}

th,
td {
  padding: 14px;
  text-align: center;
  border-bottom: 1px solid #ddd;
}

tbody tr:hover {
  background: #f5f5f5;
}

.action-card {
  cursor: pointer;
  transition: 0.25s;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.action-card:hover {
  transform: translateY(-5px);
  background: #2196f3;
  color: white;
}

.action-icon {
  font-size: 45px;
  margin-bottom: 10px;
}

.action-title {
  font-size: 20px;
  font-weight: bold;
}

.dialog-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
}

.dialog-box {
  width: 90%;
  max-width: 450px;
  background: white;
  border-radius: 15px;
  padding: 25px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.25);
}

.dialog-title {
  font-size: 24px;
  font-weight: bold;
  color: #2196f3;
  margin-bottom: 20px;
  text-align: center;
}

.dialog-box input {
  width: 100%;
  padding: 12px;
  font-size: 16px;
  border: 1px solid #ccc;
  border-radius: 8px;
}

.leaderboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.difficulty-filter {
  width: 240px;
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

@media (max-width: 768px) {
  .container {
    padding: 20px 14px;
  }

  .logo {
    height: 65px;
  }

  .cards {
    display: flex;
    flex-wrap: wrap;
    gap: 15px;
  }

  .card {
    flex: 0 0 calc(50% - 7.5px);
    max-width: calc(50% - 7.5px);
    min-height: 120px;
    padding: 18px;
  }

  .card-title {
    font-size: 15px;
  }

  .card-value {
    font-size: 36px;
    margin-top: 8px;
  }

  .action-icon {
    font-size: 32px;
    margin-bottom: 8px;
  }

  .action-title {
    font-size: 16px;
    text-align: center;
  }

  .leaderboard-header {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .leaderboard-header h2 {
    text-align: center;
    font-size: 22px;
  }

  .difficulty-filter {
    width: 100%;
  }

  .table-card {
    padding: 18px;
    overflow-x: auto;
  }

  table {
    min-width: 650px;
  }

  th,
  td {
    white-space: nowrap;
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .card {
    min-height: 100px;
    padding: 14px;
  }

  .card-value {
    font-size: 30px;
  }

  .action-icon {
    font-size: 28px;
  }

  .action-title {
    font-size: 15px;
  }
}

/* Desktop */
.leaderboard-table {
  display: block;
}

.leaderboard-mobile {
  display: none;
}

/* Mobile */
@media (max-width: 768px) {
  .leaderboard-table {
    display: none;
  }

  .leaderboard-mobile {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .leaderboard-item {
    background: #f8f9fb;
    border-radius: 12px;
    padding: 14px;
    border: 1px solid #e5e7eb;
  }

  .leaderboard-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }

  .rank {
    font-size: 18px;
    font-weight: bold;
    color: #2196f3;
  }

  .difficulty {
    background: #2196f3;
    color: white;
    border-radius: 999px;
    padding: 4px 10px;
    font-size: 12px;
    font-weight: bold;
  }

  .student {
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 10px;
  }

  .leaderboard-bottom {
    display: flex;
    justify-content: space-between;
    color: #555;
    font-size: 15px;
  }

  .leaderboard-empty {
    text-align: center;
    padding: 20px;
    color: #888;
  }
}
</style>
