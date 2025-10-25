import { environment } from '@/configs/environment';
import { createBrowserClient } from '@supabase/ssr';

const createClient = () => {
  const { SUPABASE_URL, SUPABASE_ANON_KEY } = environment;
  return createBrowserClient(SUPABASE_URL!, SUPABASE_ANON_KEY!);
};

export default createClient;
