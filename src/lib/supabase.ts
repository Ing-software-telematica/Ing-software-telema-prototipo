import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type MilkSale = {
  id: string;
  date: string;
  quantity_liters: number;
  sale_method: string;
  price_per_liter: number;
  total_amount: number;
  notes: string;
  created_at: string;
};

export type Expense = {
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
  created_at: string;
};
