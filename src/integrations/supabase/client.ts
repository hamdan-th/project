import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://foelqsbcbnsyolwijywn.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZvZWxxc2JjYm5zeW9sd2lqeXduIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYyNTU1MDUsImV4cCI6MjA4MTgzMTUwNX0.WrlSc2hTfVxDQs28oB2jOLE_WxnpVRn0V_D5X16VEu0'

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Import the supabase client like this:
// For React:
// import { supabase } from "@/integrations/supabase/client";
// For React Native:
// import { supabase } from "@/src/integrations/supabase/client";
