
DO $$
DECLARE
  default_form jsonb := jsonb_build_object(
    'page_title','Ambassador Application',
    'page_title_so','Codsiga Safiirka',
    'page_subtitle','Fill out the form below to start your journey.',
    'page_subtitle_so','Buuxi foomka hoose si aad u bilowdo safarkaaga.',
    'title','Apply to Become an Ambassador',
    'title_so','Codso Inaad Noqoto Safiir',
    'subtitle','Tell us about yourself',
    'subtitle_so','Noo sheeg wax kugu saabsan',
    'submit_label','Submit Application',
    'submit_label_so','Gudbi Codsiga',
    'success_title','Thank you for applying!',
    'success_title_so','Mahadsanid codsigaaga!',
    'success_message','We''ve received your application. Our team will review it and contact you soon.',
    'success_message_so','Waan helnay codsigaaga. Kooxdayadu way dib u eegi doontaa oo ay ku soo xiriiri doontaa dhowaan.',
    'fields', jsonb_build_array(
      jsonb_build_object('key','full_name','type','text','label','Full Name','label_so','Magaca Buuxa','placeholder','Your full name','placeholder_so','Magacaaga oo dhan','required',true,'visible',true,'sort_order',1,'is_system',true),
      jsonb_build_object('key','email','type','email','label','Email','label_so','Iimaylka','placeholder','you@example.com','placeholder_so','you@example.com','required',true,'visible',true,'sort_order',2,'is_system',true),
      jsonb_build_object('key','phone','type','tel','label','Phone Number','label_so','Telefoonka','placeholder','+252...','placeholder_so','+252...','required',true,'visible',true,'sort_order',3,'is_system',true),
      jsonb_build_object('key','age','type','number','label','Age','label_so','Da''da','placeholder','18','placeholder_so','18','required',true,'visible',true,'sort_order',4,'is_system',true),
      jsonb_build_object('key','region','type','text','label','Region / State','label_so','Gobolka','placeholder','Your region','placeholder_so','Gobolkaaga','required',true,'visible',true,'sort_order',5,'is_system',true),
      jsonb_build_object('key','city','type','text','label','City / District','label_so','Magaalada / Degmada','placeholder','Your city','placeholder_so','Magaaladaada','required',true,'visible',true,'sort_order',6,'is_system',true),
      jsonb_build_object('key','education','type','text','label','Education','label_so','Waxbarashada','placeholder','Highest level completed','placeholder_so','Heerka ugu sareeya','required',false,'visible',true,'sort_order',7,'is_system',true),
      jsonb_build_object('key','occupation','type','text','label','Occupation','label_so','Shaqada','placeholder','Student, teacher, ...','placeholder_so','Arday, macallin, ...','required',false,'visible',true,'sort_order',8,'is_system',true),
      jsonb_build_object('key','social_media','type','text','label','Social Media','label_so','Baraha Bulshada','placeholder','@handle or link','placeholder_so','@magac ama link','required',false,'visible',true,'sort_order',9,'is_system',true),
      jsonb_build_object('key','motivation','type','textarea','label','Why do you want to be an ambassador?','label_so','Maxaad u doonaysaa inaad noqoto safiir?','placeholder','Share your motivation...','placeholder_so','Sheeg dhiirrigelintaada...','required',true,'visible',true,'sort_order',10,'is_system',true),
      jsonb_build_object('key','experience','type','textarea','label','Relevant Experience','label_so','Khibrad La Xiriirta','placeholder','Volunteer work, community projects, ...','placeholder_so','Tabaruc, mashaariic bulshada, ...','required',false,'visible',true,'sort_order',11,'is_system',true),
      jsonb_build_object('key','availability','type','select','label','Weekly Availability','label_so','Helitaanka Toddobaadlaha','required',false,'visible',true,'sort_order',12,'is_system',true,
        'options', jsonb_build_array(
          jsonb_build_object('value','1-5','label','1–5 hours','label_so','1–5 saac'),
          jsonb_build_object('value','5-10','label','5–10 hours','label_so','5–10 saac'),
          jsonb_build_object('value','10+','label','10+ hours','label_so','10+ saac')
        )
      ),
      jsonb_build_object('key','photo_url','type','photo','label','Profile Photo','label_so','Sawirka Profile','help_text','Upload a clear photo of yourself.','help_text_so','Soo geli sawir cad oo adiga ah.','required',false,'visible',true,'sort_order',13,'is_system',true)
    )
  );
BEGIN
  UPDATE public.site_settings
  SET setting_value = jsonb_set(
        COALESCE(setting_value, '{}'::jsonb),
        '{application_form}',
        default_form || COALESCE(setting_value->'application_form', '{}'::jsonb),
        true
      ),
      updated_at = now()
  WHERE setting_key = 'page_ambassadors';
END $$;

-- If existing application_form has empty fields array, replace with defaults
UPDATE public.site_settings
SET setting_value = jsonb_set(
  setting_value,
  '{application_form,fields}',
  (
    SELECT setting_value->'application_form'->'fields'
    FROM (SELECT setting_value FROM public.site_settings WHERE setting_key='page_ambassadors') s
  )
)
WHERE setting_key='page_ambassadors'
  AND jsonb_array_length(COALESCE(setting_value->'application_form'->'fields','[]'::jsonb)) = 0;
