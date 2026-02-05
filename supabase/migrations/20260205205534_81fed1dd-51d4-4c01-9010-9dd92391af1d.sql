-- Create is_supervision function to check if user has supervision role
CREATE OR REPLACE FUNCTION public.is_supervision(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT public.has_role(_user_id, 'supervision')
$$;

-- Update is_admin_user function to include supervision role for admin panel access
CREATE OR REPLACE FUNCTION public.is_admin_user(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('admin', 'moderator', 'viewer', 'supervision')
  )
$$;

-- Update get_user_role function with supervision in priority order
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id uuid)
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT role
  FROM public.user_roles
  WHERE user_id = _user_id
  ORDER BY 
    CASE role 
      WHEN 'admin' THEN 1 
      WHEN 'supervision' THEN 2
      WHEN 'moderator' THEN 3 
      WHEN 'viewer' THEN 4 
    END
  LIMIT 1
$$;