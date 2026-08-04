import { supabase } from '@/lib/supabase'

export async function login(username: string, password: string) {
  const { data, error } = await supabase
    .from('users')
    .select('id,fullname,nric,role')
    .eq('nric', username)
    .eq('nric', password)
    .maybeSingle()

  if (error) {
    throw error
  }

  return data
}
