import { supabase } from '@/lib/supabase'

export async function createUser(student: { name: string; ic: string }) {
  return await supabase
    .from('users')
    .insert({
      fullname: student.name.trim().toUpperCase(),
      nric: student.ic.trim(),
      role: 'student',
    })
    .select()
}

export async function getStudentCount() {
  const { count, error } = await supabase
    .from('users')
    .select('*', {
      count: 'exact',
      head: true,
    })
    .eq('role', 'student')

  return { count: count ?? 0, error }
}

export async function getUsers() {
  const { data, error } = await supabase
    .from('users')
    .select('id, fullname, nric')
    .eq('role', 'student')
    .order('fullname', { ascending: true })

  return { data, error }
}

export async function getUserById(id: string) {
  return await supabase.from('users').select('*').eq('id', id).single()
}
