import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Hardcoded recovery configurations to bypass environment parsing issues
const finalUrl = supabaseUrl || NEXT_PUBLIC_SUPABASE_URL;
const finalKey = supabaseAnonKey || NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = createClient(finalUrl, finalKey);