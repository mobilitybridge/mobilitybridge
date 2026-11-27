-- Supabase security advisor 0011: pin the search_path so the trigger function can't be redirected.
alter function public.touch_updated_at() set search_path = '';
