import { supabase } from '@/lib/supabase'

export async function createQuizResult(payload: any) {
  return await supabase.from('quiz_results').insert(payload)
}

export async function getQuizResultCount() {
  return await supabase.from('quiz_results').select('*', {
    count: 'exact',
    head: true,
  })
}

export async function getTotalPassCount() {
  return await supabase
    .from('quiz_results')
    .select('*', {
      count: 'exact',
      head: true,
    })
    .gt('percentage', 50)
}

export async function getAverageScore() {
  const { data, error } = await supabase.rpc('get_average_score')

  return {
    average: data ?? 0,
    error,
  }
}

export async function getQuizResults() {
  return await supabase
    .from('quiz_results')
    .select(
      `
      id,
      student_snapshot,
      difficulty,
      correct_answers,
      wrong_answers,
      percentage,
      created_at
    `,
    )
    .order('created_at', { ascending: false })
}

export async function getQuizReports() {
  return await supabase
    .from('quiz_results')
    .select(
      `
      student_snapshot,
      difficulty,
      total_questions,
      correct_answers,
      wrong_answers,
      percentage,
      results,
      created_at
    `,
    )
    .order('created_at', { ascending: false })
}

export async function getLeaderboard() {
  const { data, error } = await supabase
    .from('quiz_results')
    .select(
      `
      student_id,
      percentage,
      difficulty,
      correct_answers,
      wrong_answers,
      student_snapshot
    `,
    )
    .order('percentage', { ascending: false })

  if (error) {
    return { data: [], error }
  }

  const seen = new Set<string>()

  const leaderboard = data
    .filter((row) => {
      if (seen.has(row.student_id)) {
        return false
      }

      seen.add(row.student_id)
      return true
    })
    .map((row, index) => ({
      rank: index + 1,
      student: row.student_snapshot.fullname,
      percentage: row.percentage,
      score: row.correct_answers,
      difficulty: row.difficulty,
    }))

  return {
    data: leaderboard,
    error: null,
  }
}
