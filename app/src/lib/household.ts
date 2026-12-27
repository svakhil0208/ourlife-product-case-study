import { supabase } from '@/lib/supabase';

export type HouseholdContext = { householdId: string; userId: string };

export async function getHouseholdContext(): Promise<HouseholdContext> {
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError) throw authError;
  if (!user) throw new Error('Please sign in again.');
  const { data, error } = await supabase.from('household_members').select('household_id').eq('user_id', user.id).maybeSingle();
  if (error) throw error;
  if (!data?.household_id) throw new Error('This account is not in a household yet.');
  return { householdId: data.household_id, userId: user.id };
}

export function formatInr(value: number): string {
  return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}
