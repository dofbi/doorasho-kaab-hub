-- Allow moderators to update is_active for profiles of users they created
CREATE POLICY "Moderators can update is_active for users they created" 
ON public.profiles FOR UPDATE 
USING (
  is_moderator(auth.uid()) AND 
  EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_roles.user_id = profiles.id 
    AND user_roles.created_by = auth.uid()
  )
)
WITH CHECK (
  is_moderator(auth.uid()) AND 
  EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_roles.user_id = profiles.id 
    AND user_roles.created_by = auth.uid()
  )
);

-- Allow moderators to delete user_roles they created
CREATE POLICY "Moderators can delete roles they created" 
ON public.user_roles FOR DELETE 
USING (
  is_moderator(auth.uid()) AND 
  created_by = auth.uid() AND
  user_id <> auth.uid()
);