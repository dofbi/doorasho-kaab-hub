INSERT INTO public.site_settings (setting_key, setting_value)
VALUES (
  'page_ambassadors',
  jsonb_build_object(
    'hero', jsonb_build_object(
      'badge', 'Youth-Led Civic Movement',
      'badge_so', 'Dhaqdhaqaaq Madani oo Dhalinyaro Hogaaminayaan',
      'title', 'Digital Civic Ambassadors',
      'title_so', 'Safiirada Madaniga ee Dhijitaalka',
      'subtitle', 'Young volunteers leading civic education and voter awareness across Somalia.',
      'subtitle_so', 'Mutadawiciin dhalinyaro ah oo hogaaminaya waxbarashada madaniga iyo wacyigelinta cod-bixinta Soomaaliya oo dhan.',
      'description', 'The DoorashoKaab Digital Civic Ambassadors Program empowers youth to educate communities, promote democratic participation, and support responsible use of the DoorashoKaab platform.',
      'description_so', 'Barnaamijka Safiirada Madaniga ee Dhijitaalka ee DoorashoKaab wuxuu awood u siiyaa dhalinyarada inay wax baraan bulshooyinka, kor u qaadaan ka qaybgalka dimuqraadiga, oo ay taageeraan isticmaalka mas''uul ee madasha DoorashoKaab.',
      'primary_cta_text', 'Apply Now',
      'primary_cta_text_so', 'Codso Hadda',
      'primary_cta_link', '#apply',
      'secondary_cta_text', 'Learn More',
      'secondary_cta_text_so', 'Wax Badan Baro',
      'secondary_cta_link', '#about',
      'background_image', '',
      'overlay_color', '#1a1a2e',
      'overlay_opacity', 0.7
    ),
    'about', jsonb_build_object(
      'title', 'Who Are Digital Civic Ambassadors?',
      'title_so', 'Yaa ah Safiirada Madaniga ee Dhijitaalka?',
      'content', 'Digital Civic Ambassadors are youth under the age of 35 who are passionate about civic engagement, community development, and democratic participation. They actively engage peers in civic education, raise awareness of electoral rights, and promote the DoorashoKaab platform using online tools and grassroots outreach.',
      'content_so', 'Safiirada Madaniga ee Dhijitaalka waa dhalinyaro ka yar 35 jir oo xiiseeya ka qaybgalka madaniga, horumarka bulshada, iyo ka qaybgalka dimuqraadiga.'
    ),
    'training', jsonb_build_object(
      'title', 'Training & Capacity Building',
      'title_so', 'Tababar & Kor u Qaadidda Awoodda',
      'subtitle', 'Comprehensive training to equip ambassadors with the skills they need.',
      'subtitle_so', 'Tababar buuxa oo lagu qalabeeyo safiirada xirfadaha ay u baahan yihiin.',
      'items', jsonb_build_array(
        jsonb_build_object('icon', 'Award', 'title', 'Civic Ambassador Certification Course', 'title_so', 'Koorsada Shahaadada Safiirka Madaniga', 'desc', 'Complete an accredited civic leadership program.', 'desc_so', 'Dhamaystir barnaamij hogaamineed madani oo aqoonsan.'),
        jsonb_build_object('icon', 'Users', 'title', 'Leadership & Community Engagement', 'title_so', 'Hogaamin & Ka Qaybgalka Bulshada', 'desc', 'Build skills to mobilize and inspire your peers.', 'desc_so', 'Dhis xirfado lagu kicinayo lana dhiirrigelinayo asxaabtaada.'),
        jsonb_build_object('icon', 'BookOpen', 'title', 'Civic Education Modules', 'title_so', 'Qaybaha Waxbarashada Madaniga', 'desc', 'Master core voter rights and democratic principles.', 'desc_so', 'Baro xuquuqda asaasiga ah ee codbixiyaha iyo mabaadii''da dimuqraadiga.'),
        jsonb_build_object('icon', 'ShieldCheck', 'title', 'Digital Literacy & Misinformation Awareness', 'title_so', 'Aqoonta Dhijitaalka & Wacyigelinta Warbaahinta Khaldan', 'desc', 'Learn to identify and counter false narratives online.', 'desc_so', 'Baro sida loo aqoonsado loona hor istaago war been ah ee online.'),
        jsonb_build_object('icon', 'Smartphone', 'title', 'Practical DoorashoKaab Platform Training', 'title_so', 'Tababar Caamil ah ee Madasha DoorashoKaab', 'desc', 'Hands-on training to use and promote the platform.', 'desc_so', 'Tababar gacanta ku jira si loo isticmaalo loona kor u qaado madasha.')
      )
    ),
    'tasks', jsonb_build_object(
      'title', 'What Do Ambassadors Do?',
      'title_so', 'Maxay Sameeyaan Safiiradu?',
      'subtitle', 'Driving change through education, outreach, and community action.',
      'subtitle_so', 'Wax-ka-beddel kee waxbarasho, gaarsiin, iyo ficil bulsho.',
      'items', jsonb_build_array(
        jsonb_build_object('icon', 'Megaphone', 'title', 'Lead peer-to-peer civic education sessions', 'title_so', 'Hogaami fadhiyada waxbarashada madaniga ee asxaabta'),
        jsonb_build_object('icon', 'Sparkles', 'title', 'Promote DoorashoKaab in local communities', 'title_so', 'Kor u qaad DoorashoKaab bulshooyinka deegaanka'),
        jsonb_build_object('icon', 'Calendar', 'title', 'Organize youth discussions and awareness events', 'title_so', 'Abaabul wadahadalada dhalinyarada iyo munaasibadaha wacyigelinta'),
        jsonb_build_object('icon', 'ShieldCheck', 'title', 'Counter misinformation with verified information', 'title_so', 'Ka hortag warka khaldan macluumaad la xaqiijiyay'),
        jsonb_build_object('icon', 'MessageCircle', 'title', 'Collect community feedback and insights', 'title_so', 'Ururi jawaabaha iyo aragtida bulshada'),
        jsonb_build_object('icon', 'Network', 'title', 'Coordinate through the ambassador network', 'title_so', 'Iskaashi shabakada safiirada')
      )
    ),
    'benefits', jsonb_build_object(
      'title', 'Why Join the Program?',
      'title_so', 'Maxaad ugu Biiri Lahayd Barnaamijka?',
      'subtitle', 'Grow personally, professionally, and as a leader in your community.',
      'subtitle_so', 'Koroo shakhsi ahaan, xirfad ahaan, iyo hogaamiye ahaan bulshadaada.',
      'items', jsonb_build_array(
        jsonb_build_object('icon', 'GraduationCap', 'title', 'Gain leadership skills', 'title_so', 'Hel xirfado hogaamineed', 'desc', 'Develop real-world leadership and communication abilities.', 'desc_so', 'Horumar awooda hogaamineed iyo isgaarsiin oo dhabta ah.'),
        jsonb_build_object('icon', 'Award', 'title', 'Receive certified training', 'title_so', 'Hel tababar shahaadaysan', 'desc', 'Earn recognized certificates to boost your CV.', 'desc_so', 'Hel shahaadooyin la aqoonsan yahay si aad u kor u qaaddo CV-gaaga.'),
        jsonb_build_object('icon', 'Network', 'title', 'Join a national youth network', 'title_so', 'Ku biir shabakad dhalinyaro qaran', 'desc', 'Connect with passionate young leaders across Somalia.', 'desc_so', 'La xiriir hogaamiyeyaal dhalinyaro ah oo Soomaaliya oo dhan.'),
        jsonb_build_object('icon', 'Heart', 'title', 'Support democracy and peace', 'title_so', 'Taageer dimuqraadiyada iyo nabadda', 'desc', 'Make a real impact in strengthening civic values.', 'desc_so', 'Saamayn dhab ah ku samee xoojinta qiyamka madaniga.'),
        jsonb_build_object('icon', 'Briefcase', 'title', 'Build experience for the future', 'title_so', 'Dhis khibrad mustaqbalka', 'desc', 'Open doors to future career and study opportunities.', 'desc_so', 'Furo albaabbada fursadaha shaqo iyo waxbarasho mustaqbalka.')
      )
    ),
    'eligibility', jsonb_build_object(
      'title', 'Who Can Apply?',
      'title_so', 'Yaa Codsan Kara?',
      'subtitle', 'We welcome enthusiastic young Somalis ready to make a difference.',
      'subtitle_so', 'Waxaan soo dhaweyneynaa dhalinyaro Soomaali ah oo xiiseeya inay wax bedelaan.',
      'items', jsonb_build_array(
        jsonb_build_object('text', 'Somali youth aged 18–35', 'text_so', 'Dhalinyaro Soomaali ah oo da''doodu u dhaxayso 18–35'),
        jsonb_build_object('text', 'Interested in civic education and community work', 'text_so', 'Xiiseeya waxbarashada madaniga iyo shaqada bulshada'),
        jsonb_build_object('text', 'Basic smartphone/social media skills', 'text_so', 'Xirfado aasaasi ah oo taleefan casri/baraha bulshada'),
        jsonb_build_object('text', 'Willing to commit time for training and outreach', 'text_so', 'Diyaar u ah inay waqti u huraan tababar iyo gaarsiin')
      )
    ),
    'apply', jsonb_build_object(
      'title', 'How to Apply',
      'title_so', 'Sida loo Codsado',
      'subtitle', 'A simple four-step journey to becoming an ambassador.',
      'subtitle_so', 'Safar afar tallaabo oo fudud oo aad ku noqonayso safiir.',
      'steps', jsonb_build_array(
        jsonb_build_object('icon', 'ClipboardList', 'title', 'Fill out the online application form', 'title_so', 'Buuxi foomka codsiga ee online-ka', 'desc', 'Complete a short form with your basic information.', 'desc_so', 'Dhamaystir foom gaaban oo macluumaadkaaga aasaasiga ah.'),
        jsonb_build_object('icon', 'Send', 'title', 'Submit a short motivation statement', 'title_so', 'Soo gudbi qoraal gaaban oo dhiirrigelin ah', 'desc', 'Tell us why you want to be an ambassador.', 'desc_so', 'Noo sheeg sababta aad u rabto inaad noqoto safiir.'),
        jsonb_build_object('icon', 'UserCheck', 'title', 'Wait for selection and confirmation', 'title_so', 'Sug doorashada iyo xaqiijinta', 'desc', 'Our team reviews applications and confirms candidates.', 'desc_so', 'Kooxdayadu way dib u eegaan codsiyada xaqiijiyaanna musharaxiinta.'),
        jsonb_build_object('icon', 'Rocket', 'title', 'Attend training if selected', 'title_so', 'Ka qaybgal tababarka haddii lagu doorto', 'desc', 'Join the certification program and begin your journey.', 'desc_so', 'Ku biir barnaamijka shahaadada oo bilow safarkaaga.')
      )
    ),
    'cta', jsonb_build_object(
      'title', 'Become a Digital Civic Ambassador Today!',
      'title_so', 'Noqo Safiir Madani oo Dhijitaal ah Maanta!',
      'subtitle', 'Help educate your community, promote informed participation, and strengthen democracy in Somalia.',
      'subtitle_so', 'Ka caawi waxbarista bulshadaada, kor u qaadidda ka qaybgal la oggol yahay, iyo xoojinta dimuqraadiyada Soomaaliya.',
      'button_text', 'Apply Now',
      'button_text_so', 'Codso Hadda',
      'button_link', '/contact'
    )
  )::jsonb
)
ON CONFLICT (setting_key) DO NOTHING;