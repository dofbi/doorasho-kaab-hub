-- Add custom_data jsonb column for storing dynamic form field values
ALTER TABLE public.ambassador_applications
ADD COLUMN IF NOT EXISTS custom_data jsonb DEFAULT '{}'::jsonb;

-- Seed application_form block into existing page_ambassadors setting
UPDATE public.site_settings
SET setting_value = setting_value || jsonb_build_object(
  'application_form', jsonb_build_object(
    'title', 'Apply to Become an Ambassador',
    'title_so', 'Codso Inaad Noqoto Safiir',
    'subtitle', 'Fill out the form below — we''ll review your application and get back to you soon.',
    'subtitle_so', 'Buuxi foomka hoose — waanu dib u eegi doonnaa codsigaaga oo aanu kuu soo jawaabi doonnaa.',
    'submit_label', 'Submit Application',
    'submit_label_so', 'Gudbi Codsiga',
    'success_title', 'Thank you for applying!',
    'success_title_so', 'Mahadsanid codsigaaga!',
    'success_message', 'We''ve received your application. Our team will review it and contact you soon.',
    'success_message_so', 'Waan helnay codsigaaga. Kooxdayadu way dib u eegi doontaa oo ay ku soo xiriiri doontaa dhowaan.',
    'fields', jsonb_build_array(
      jsonb_build_object('key','full_name','type','text','label','Full Name','label_so','Magaca Buuxa','placeholder','','placeholder_so','','help_text','','help_text_so','','required',true,'visible',true,'sort_order',1,'is_system',true),
      jsonb_build_object('key','email','type','email','label','Email','label_so','Iimaylka','placeholder','','placeholder_so','','help_text','','help_text_so','','required',true,'visible',true,'sort_order',2,'is_system',true),
      jsonb_build_object('key','phone','type','tel','label','Phone','label_so','Taleefanka','placeholder','','placeholder_so','','help_text','','help_text_so','','required',true,'visible',true,'sort_order',3,'is_system',true),
      jsonb_build_object('key','age','type','number','label','Age (18–35)','label_so','Da''da (18–35)','placeholder','','placeholder_so','','help_text','','help_text_so','','required',true,'visible',true,'sort_order',4,'is_system',true),
      jsonb_build_object('key','city','type','text','label','City','label_so','Magaalada','placeholder','','placeholder_so','','help_text','','help_text_so','','required',true,'visible',true,'sort_order',5,'is_system',true),
      jsonb_build_object('key','region','type','text','label','Region / State','label_so','Gobolka','placeholder','','placeholder_so','','help_text','','help_text_so','','required',false,'visible',true,'sort_order',6,'is_system',true),
      jsonb_build_object('key','education','type','text','label','Education Level','label_so','Heerka Waxbarasho','placeholder','e.g. University, Secondary…','placeholder_so','tus. Jaamacad, Sare…','help_text','','help_text_so','','required',false,'visible',true,'sort_order',7,'is_system',true),
      jsonb_build_object('key','occupation','type','text','label','Occupation','label_so','Shaqada','placeholder','','placeholder_so','','help_text','','help_text_so','','required',false,'visible',true,'sort_order',8,'is_system',true),
      jsonb_build_object('key','availability','type','select','label','Weekly Availability','label_so','Wakhtiga Aad Heli Karto Toddobaadkii','placeholder','Select hours','placeholder_so','Dooro saacadaha','help_text','','help_text_so','','required',false,'visible',true,'sort_order',9,'is_system',true,
        'options', jsonb_build_array(
          jsonb_build_object('value','1-5 hours','label','1–5 hours','label_so','1–5 saacadood'),
          jsonb_build_object('value','5-10 hours','label','5–10 hours','label_so','5–10 saacadood'),
          jsonb_build_object('value','10-20 hours','label','10–20 hours','label_so','10–20 saacadood'),
          jsonb_build_object('value','20+ hours','label','20+ hours','label_so','20+ saacadood')
        )),
      jsonb_build_object('key','social_media','type','text','label','Social Media (optional)','label_so','Baraha Bulshada (ikhtiyaari)','placeholder','@username / link','placeholder_so','@username / link','help_text','','help_text_so','','required',false,'visible',true,'sort_order',10,'is_system',true),
      jsonb_build_object('key','motivation','type','textarea','label','Why do you want to become an Ambassador?','label_so','Maxaad u rabtaa inaad noqoto Safiir?','placeholder','Share your motivation…','placeholder_so','La wadaag dhiirrigelintaada…','help_text','','help_text_so','','required',true,'visible',true,'sort_order',11,'is_system',true),
      jsonb_build_object('key','experience','type','textarea','label','Relevant experience (optional)','label_so','Khibradda la xiriirta (ikhtiyaari)','placeholder','Civic, volunteer, or community work…','placeholder_so','Shaqo madani, iskaa wax u qabso, ama bulsho…','help_text','','help_text_so','','required',false,'visible',true,'sort_order',12,'is_system',true),
      jsonb_build_object('key','photo_url','type','photo','label','Photo (optional)','label_so','Sawir (ikhtiyaari)','placeholder','','placeholder_so','','help_text','','help_text_so','','required',false,'visible',true,'sort_order',13,'is_system',true)
    )
  )
)
WHERE setting_key = 'page_ambassadors'
  AND NOT (setting_value ? 'application_form');