import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function setup() {
  console.log('Checking/Creating hvc_customers table...');
  
  // We use RPC or raw SQL via the dashboard usually, but we can try a simple query to see if it exists
  const { error: checkError } = await supabase.from('hvc_customers').select('id').limit(1);
  
  if (checkError && checkError.code === '42P01') {
    console.log('Table hvc_customers does not exist. Please create it in the Supabase Dashboard SQL Editor:');
    console.log(`
      CREATE TABLE hvc_customers (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        first_name TEXT,
        last_name TEXT,
        phone_number TEXT,
        email TEXT,
        service_type TEXT,
        urgency TEXT,
        zip_code TEXT,
        marketing_consent BOOLEAN DEFAULT FALSE,
        sms_verified BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      -- Enable RLS
      ALTER TABLE hvc_customers ENABLE ROW LEVEL SECURITY;

      -- Allow anonymous inserts (for the lead form)
      CREATE POLICY "Allow anonymous inserts" ON hvc_customers FOR INSERT WITH CHECK (true);

      -- Allow authenticated users to select (for admin dashboard)
      CREATE POLICY "Allow authenticated select" ON hvc_customers FOR SELECT USING (true);
    `);
  } else if (!checkError) {
    console.log('Table hvc_customers already exists.');
  } else {
    console.error('Error checking table:', checkError);
  }
}

setup();
