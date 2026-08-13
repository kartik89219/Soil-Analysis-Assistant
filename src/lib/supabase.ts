import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

console.log('Supabase URL:', supabaseUrl ? 'Configured' : 'Missing');
console.log('Supabase Key:', supabaseAnonKey ? 'Configured' : 'Missing');

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Test connection asynchronously without blocking
const testConnection = async () => {
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/`, {
      headers: {
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'apikey': supabaseAnonKey,
      },
      signal: AbortSignal.timeout(3000) // 3 second timeout
    });
    console.log('✅ Supabase connection successful');
    return true;
  } catch (error) {
    console.error('❌ Supabase connection failed:', error);
    console.error('URL being used:', supabaseUrl);
    return false;
  }
};

// Run test asynchronously without blocking
setTimeout(() => testConnection(), 100);

export type Profile = {
  id: string;
  user_id: string;
  full_name: string;
  phone: string | null;
  preferred_language: 'English' | 'Marathi' | 'Hindi';
  created_at: string;
  updated_at: string;
};

export type SoilReport = {
  id: string;
  user_id: string;
  file_name: string;
  file_url: string | null;
  file_type: string;
  farm_name: string | null;
  location: string | null;
  area_hectares: number | null;
  upload_date: string;
  status: 'pending' | 'analyzing' | 'completed' | 'failed';
  created_at: string;
};

export type ReportAnalysis = {
  id: string;
  report_id: string;
  user_id: string;
  language: 'English' | 'Marathi' | 'Hindi';
  parsed_values: Record<string, any>;
  status_table: Array<{
    parameter: string;
    value: string;
    status: 'LOW' | 'OPTIMUM' | 'HIGH';
    unit: string;
  }>;
  issues_and_solutions: Array<{
    parameter: string;
    issue: string;
    solution: string;
    quantity: string;
    method: string;
    timing: string;
  }>;
  summary_text: string | null;
  assumptions: string[];
  confidence: 'high' | 'medium' | 'low';
  analysis_date: string;
  created_at: string;
};

export type FertilizerPlan = {
  id: string;
  analysis_id: string;
  user_id: string;
  crop_name: string;
  language: 'English' | 'Marathi' | 'Hindi';
  npk_requirements: {
    nitrogen: number;
    phosphorus: number;
    potassium: number;
  };
  fertilizer_products: Array<{
    name: string;
    quantity_per_hectare: number;
    unit: string;
  }>;
  application_schedule: Array<{
    stage: string;
    products: string[];
    quantity: string;
    timing: string;
    method: string;
  }>;
  expected_yield: string | null;
  profit_tips: string[];
  created_at: string;
};

export type Crop = {
  id: string;
  name_english: string;
  name_marathi: string | null;
  name_hindi: string | null;
  category: string;
  default_n: number | null;
  default_p: number | null;
  default_k: number | null;
  growing_season: string | null;
  created_at: string;
};
