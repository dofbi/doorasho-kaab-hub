-- Update profiles RLS policy for moderators to only see their created users
DROP POLICY IF EXISTS "Admin users can view all profiles" ON public.profiles;

CREATE POLICY "Admins can view all profiles" 
ON public.profiles 
FOR SELECT 
USING (is_admin(auth.uid()));

CREATE POLICY "Moderators can view profiles they created" 
ON public.profiles 
FOR SELECT 
USING (
  is_moderator(auth.uid()) AND 
  EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_roles.user_id = profiles.id 
    AND user_roles.created_by = auth.uid()
  )
);

-- Update user_roles RLS policy for moderators
DROP POLICY IF EXISTS "Admin users can view all roles" ON public.user_roles;

CREATE POLICY "Admins can view all roles" 
ON public.user_roles 
FOR SELECT 
USING (is_admin(auth.uid()));

CREATE POLICY "Moderators can view roles they created" 
ON public.user_roles 
FOR SELECT 
USING (
  is_moderator(auth.uid()) AND created_by = auth.uid()
);

-- Allow moderators to insert user_roles (for viewers only - enforced in edge function)
DROP POLICY IF EXISTS "Only admins can insert roles" ON public.user_roles;

CREATE POLICY "Admins can insert roles" 
ON public.user_roles 
FOR INSERT 
WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Moderators can insert viewer roles" 
ON public.user_roles 
FOR INSERT 
WITH CHECK (
  is_moderator(auth.uid()) AND role = 'viewer'
);