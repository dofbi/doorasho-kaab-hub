
DO $$
DECLARE
  defaults jsonb := jsonb_build_object(
    'hero', jsonb_build_object(
      'badge','Youth-Led Civic Movement','badge_so','Dhaqdhaqaaq Madani oo Dhalinyaro Hogaaminayaan',
      'title','Digital Civic Ambassadors','title_so','Wakiillada Barnaamijka DoorashoKaab',
      'subtitle','Young volunteers leading civic education across Somalia.','subtitle_so','Waa dhalinyaro Soomaaliyeed oo mutadawiciin ah.',
      'description','Join a nationwide movement of young Somalis empowering their communities through civic education.',
      'description_so','Ku biir dhaqdhaqaaq qaran oo dhalinyaro Soomaaliyeed ah oo wacyigelinaya bulshooyinkooda.',
      'primary_cta_text','Apply Now','primary_cta_text_so','Codso Hadda','primary_cta_link','/ambassador-application',
      'secondary_cta_text','Learn More','secondary_cta_text_so','Wax Badan Baro','secondary_cta_link','#about',
      'background_image','','overlay_color','#1a1a2e','overlay_opacity',0.6
    ),
    'about', jsonb_build_object(
      'title','About the Program','title_so','Ku Saabsan Barnaamijka',
      'content','Digital Civic Ambassadors are young volunteers trained to lead civic and voter education in their communities.',
      'content_so','Wakiillada Madaniga ah waa dhalinyaro mutadawiciin ah oo loo tababaray inay hoggaamiyaan waxbarista madaniga ee bulshooyinkooda.'
    ),
    'training', jsonb_build_object(
      'title','Training You Receive','title_so','Tababarka Aad Heli Doonto',
      'subtitle','Practical skills to lead civic engagement.','subtitle_so','Xirfado wax-ku-ool ah oo hoggaamiya ka-qaybgalka madaniga.',
      'items', jsonb_build_array(
        jsonb_build_object('icon','BookOpen','title','Civic Education','title_so','Waxbarista Madaniga','desc','Foundations of citizenship and elections.','desc_so','Aasaaska muwaadinimada iyo doorashooyinka.'),
        jsonb_build_object('icon','Users','title','Community Outreach','title_so','Gaadhista Bulshada','desc','How to engage and mobilize your community.','desc_so','Sida loo gaadho oo loo dhiirrigeliyo bulshada.'),
        jsonb_build_object('icon','Megaphone','title','Public Speaking','title_so','Hadalka Fagaaraha','desc','Communicate ideas with clarity and confidence.','desc_so','Ka hadal fikradaha si cad oo kalsooni leh.')
      )
    ),
    'tasks', jsonb_build_object(
      'title','What Ambassadors Do','title_so','Waxa Ay Qabtaan Safiirrada',
      'subtitle','Real-world responsibilities that create impact.','subtitle_so','Mas''uuliyado dhab ah oo saameyn leh.',
      'items', jsonb_build_array(
        jsonb_build_object('icon','MessageCircle','title','Lead community discussions','title_so','Hoggaami doodaha bulshada'),
        jsonb_build_object('icon','FileText','title','Share civic resources','title_so','Wadaag agabka madaniga'),
        jsonb_build_object('icon','MapPin','title','Report local issues','title_so','Soo gudbi arrimaha deegaanka'),
        jsonb_build_object('icon','CalendarDays','title','Organize awareness events','title_so','Habi munaasabadaha wacyigelinta'),
        jsonb_build_object('icon','HelpCircle','title','Answer voter questions','title_so','Ka jawaab su''aalaha codbixiyayaasha'),
        jsonb_build_object('icon','ShieldCheck','title','Promote peaceful participation','title_so','Kor u qaad ka-qaybgal nabad ah')
      )
    ),
    'benefits', jsonb_build_object(
      'title','Why Become an Ambassador','title_so','Maxay Tahay Inaad Noqoto Safiir',
      'subtitle','Skills, network, and recognition.','subtitle_so','Xirfado, shabakad, iyo aqoonsi.',
      'items', jsonb_build_array(
        jsonb_build_object('icon','Award','title','Official Certificate','title_so','Shahaado Rasmi ah','desc','Recognition for your contribution.','desc_so','Aqoonsi ku saabsan tabarucaaga.'),
        jsonb_build_object('icon','Network','title','National Network','title_so','Shabakad Qaran','desc','Connect with peers across Somalia.','desc_so','Ku xidhan asxaab Soomaaliya oo dhan.'),
        jsonb_build_object('icon','TrendingUp','title','Leadership Growth','title_so','Kobcinta Hoggaaminta','desc','Build skills employers value.','desc_so','Hor u qaad xirfado loo qadariyo.')
      )
    ),
    'eligibility', jsonb_build_object(
      'title','Who Can Apply','title_so','Yaa Codsan Kara',
      'subtitle','Open to motivated young Somalis.','subtitle_so','Furan dhalinyaro Soomaaliyeed oo xamaasad leh.',
      'items', jsonb_build_array(
        jsonb_build_object('text','Aged 18–35','text_so','Da''du tahay 18–35'),
        jsonb_build_object('text','Somali citizen or resident','text_so','Muwaadin ama deggane Soomaaliyeed'),
        jsonb_build_object('text','Commitment to civic values','text_so','Hawlgelin qiyamka madaniga'),
        jsonb_build_object('text','Available a few hours per week','text_so','Hel saacado toddobaadlaha ah')
      )
    ),
    'apply', jsonb_build_object(
      'title','How to Apply','title_so','Sida Loo Codsado',
      'subtitle','A simple 3-step process.','subtitle_so','Hannaan fudud oo 3 tallaabo ah.',
      'steps', jsonb_build_array(
        jsonb_build_object('icon','ClipboardList','title','Fill the application','title_so','Buuxi codsiga','desc','Submit your details online.','desc_so','Soo gudbi xogtaada onlayn ah.'),
        jsonb_build_object('icon','UserCheck','title','Interview','title_so','Wareysi','desc','Brief virtual interview with the team.','desc_so','Wareysi gaaban oo onlayn ah.'),
        jsonb_build_object('icon','Rocket','title','Start your training','title_so','Bilow tababarkaaga','desc','Begin onboarding and join the program.','desc_so','Bilow tababarka oo ku biir barnaamijka.')
      )
    ),
    'cta', jsonb_build_object(
      'title','Become a Digital Civic Ambassador Today!','title_so','Kamid Noqo Wakiillada Barnaamijka DoorashoKaab!',
      'subtitle','Help educate your community.','subtitle_so','Gacan ka geyso waxbarista bulshada.',
      'button_text','Apply Now','button_text_so','Codso Hadda','button_link','/ambassador-application'
    )
  );
BEGIN
  UPDATE public.site_settings
  SET setting_value = defaults || COALESCE(setting_value, '{}'::jsonb),
      updated_at = now()
  WHERE setting_key = 'page_ambassadors';

  IF NOT FOUND THEN
    INSERT INTO public.site_settings (setting_key, setting_value)
    VALUES ('page_ambassadors', defaults);
  END IF;
END $$;
