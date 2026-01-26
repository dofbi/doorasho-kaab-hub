-- Insert default settings for system pages
INSERT INTO site_settings (setting_key, setting_value) VALUES
-- Home Page Settings
('page_home', '{
  "hero": {
    "title": "Empowering Every",
    "title_line2": "Citizen to Make Their",
    "title_line3": "Voice Heard",
    "title_so": "Xoojinta Muwaadin Kasta",
    "title_line2_so": "Si Uu Codkiisa Dhageysiiyo",
    "title_line3_so": "",
    "subtitle": "Your comprehensive platform for civic education, election monitoring, and democratic participation. Report issues, track cases, and stay informed.",
    "subtitle_so": "Maddalkaaga dhammaystiran ee waxbarashada shacabka, kormeerka doorashooyinka, iyo ka-qaybgalka dimuqraadiga. Soo warbixin dhibaatooyinka, la soco kiisaska, oo wax-la-socod.",
    "cta_buttons": [
      {"text": "Start Learning", "text_so": "Bilow Barashada", "link": "/learn", "variant": "outline"},
      {"text": "Find Polling Station", "text_so": "Raadi Goobta Codbixinta", "link": "/voter-guide", "variant": "outline"}
    ]
  },
  "stats": [
    {"value": "4.2M+", "label": "Citizens Educated", "label_so": "Muwaadiniinta La Waxbaray", "icon": "Users"},
    {"value": "125K+", "label": "Courses Completed", "label_so": "Koorsooyin La Dhamaystiray", "icon": "GraduationCap"},
    {"value": "98%", "label": "Reports Verified", "label_so": "Warbixinaha La Xaqiijiyay", "icon": "CheckCircle2"},
    {"value": "100%", "label": "Secure & Private", "label_so": "Ammaan & Sir", "icon": "Shield"}
  ],
  "quick_actions": [
    {"key": "learn", "visible": true, "icon": "GraduationCap", "title": "Learn", "title_so": "Baro", "description": "Access voter education courses", "description_so": "Ku baro koorsooyin codbixiyeyaasha"},
    {"key": "voter-guide", "visible": true, "icon": "MapPin", "title": "Voter Guide", "title_so": "Hagaha Codbixiyaha", "description": "Find your polling station", "description_so": "Raadi goobta codbixinta"},
    {"key": "report", "visible": true, "icon": "AlertTriangle", "title": "Report Incident", "title_so": "Soo Warbixin Dhacdada", "description": "Report election issues securely", "description_so": "Si ammaan ah u soo warbixin dhibaatooyinka"},
    {"key": "track", "visible": true, "icon": "Search", "title": "Track Case", "title_so": "La Soco Kiiska", "description": "Follow up on submitted reports", "description_so": "La soco warbixinahaada"},
    {"key": "updates", "visible": true, "icon": "Newspaper", "title": "Updates", "title_so": "Warbixinnada", "description": "Latest election news", "description_so": "Wararka ugu dambeeya"},
    {"key": "resources", "visible": true, "icon": "BookOpen", "title": "Resources", "title_so": "Agabka", "description": "Official documents and guides", "description_so": "Dukumeentiyada iyo hagaha rasmiga ah"}
  ]
}'::jsonb),

-- Learn Page Settings
('page_learn', '{
  "hero": {
    "title": "Civic Education",
    "title_so": "Waxbarashada Shacabka",
    "subtitle": "Empowering citizens through knowledge. Complete courses to earn certificates and become a more informed voter.",
    "subtitle_so": "Xoojinta muwaadiniinta aqoontooda. Dhammaystir koorsooyin si aad u hesho shahaadooyinka."
  },
  "stats": [
    {"value": "12", "label": "Courses Available", "label_so": "Koorsooyin La Heli Karo", "icon": "BookOpen"},
    {"value": "125K+", "label": "Citizens Educated", "label_so": "Muwaadiniinta La Waxbaray", "icon": "Users"},
    {"value": "3", "label": "Completed", "label_so": "La Dhamaystiray", "icon": "Award"}
  ],
  "categories": [
    {"key": "All", "label": "All", "label_so": "Dhamaan", "visible": true},
    {"key": "Voting Rights", "label": "Voting Rights", "label_so": "Xuquuqda Codbixinta", "visible": true},
    {"key": "Electoral Process", "label": "Electoral Process", "label_so": "Habka Doorashada", "visible": true},
    {"key": "Civic Duty", "label": "Civic Duty", "label_so": "Waajibaadka Shacabka", "visible": true},
    {"key": "Constitution", "label": "Constitution", "label_so": "Dastuurka", "visible": true}
  ]
}'::jsonb),

-- Voter Guide Page Settings
('page_voter_guide', '{
  "hero": {
    "title": "Voter Guide",
    "title_so": "Hagaha Codbixiyaha",
    "subtitle": "Everything you need to know before election day. Find your polling station, download essential documents, and prepare to vote.",
    "subtitle_so": "Wax kasta oo aad u baahan tahay inaad ogaato ka hor maalinta doorashada. Raadi goobta codbixinta, soo degso dukumeentiyada muhiimka ah, oo u diyaargarow codbixinta."
  }
}'::jsonb),

-- Updates Page Settings
('page_updates', '{
  "hero": {
    "title": "Election Updates",
    "title_so": "Warbixinnada Doorashada",
    "subtitle": "Stay informed with the latest election news, announcements, and important updates from your region.",
    "subtitle_so": "La soco wararka ugu dambeeya ee doorashada, ogeysiimooyinka, iyo warbixinahaada muhiimka ah ee gobolkaaga."
  },
  "categories": [
    {"key": "All", "label": "All", "label_so": "Dhamaan", "visible": true},
    {"key": "National", "label": "National", "label_so": "Qaran", "visible": true},
    {"key": "Regional", "label": "Regional", "label_so": "Gobolka", "visible": true},
    {"key": "Registration", "label": "Registration", "label_so": "Diiwaangelin", "visible": true},
    {"key": "Campaigns", "label": "Campaigns", "label_so": "Olole", "visible": true},
    {"key": "Results", "label": "Results", "label_so": "Natiijooyin", "visible": true}
  ],
  "regions": [
    {"key": "All Regions", "label": "All Regions", "label_so": "Dhammaan Gobollada", "visible": true},
    {"key": "National", "label": "National", "label_so": "Qaran", "visible": true},
    {"key": "Mogadishu", "label": "Mogadishu", "label_so": "Muqdisho", "visible": true},
    {"key": "Hargeisa", "label": "Hargeisa", "label_so": "Hargeysa", "visible": true},
    {"key": "Kismayo", "label": "Kismayo", "label_so": "Kismaayo", "visible": true},
    {"key": "Bosaso", "label": "Bosaso", "label_so": "Boosaaso", "visible": true},
    {"key": "Baidoa", "label": "Baidoa", "label_so": "Baydhabo", "visible": true}
  ]
}'::jsonb),

-- Report Page Settings
('page_report', '{
  "hero": {
    "title": "Report an Incident",
    "title_so": "Soo Warbixin Dhacdada",
    "subtitle": "Help ensure fair elections by securely reporting any issues or irregularities you witness.",
    "subtitle_so": "Ka caawi hubinta doorashooyinka cadaalad ah adoo si ammaan ah u soo warbixinaya wixii dhibaato ah oo aad aragto."
  },
  "info_banner": {
    "visible": true,
    "title": "Your Report is Confidential",
    "title_so": "Warbixintaada Waa Sir",
    "description": "All reports are encrypted and handled by trained personnel. You can submit anonymously if you prefer.",
    "description_so": "Dhammaan warbixinuhu waa la qarsiyey waana lagu maamulayaa shaqaale tababaran. Waad soo warbixin kartaa iyada oo aan la garanayn haddii aad rabto."
  }
}'::jsonb),

-- Track Page Settings
('page_track', '{
  "hero": {
    "title": "Track Your Case",
    "title_so": "La Soco Kiiskaaga",
    "subtitle": "Enter your tracking code to view the status and updates on your submitted report.",
    "subtitle_so": "Geli koodhkaaga dabagalka si aad u aragto heerka iyo warbixinahaaga la gudbiyay."
  }
}'::jsonb),

-- Resources Page Settings
('page_resources', '{
  "hero": {
    "title": "Resources",
    "title_so": "Agabka",
    "subtitle": "Access official election laws, guidelines, policies, and educational materials.",
    "subtitle_so": "Ku gal shuruucda doorashada, tilmaamaha, siyaasadaha, iyo agabka waxbarasho."
  },
  "categories": [
    {"key": "All", "label": "All", "label_so": "Dhamaan", "visible": true},
    {"key": "Laws", "label": "Laws", "label_so": "Shuruucda", "visible": true},
    {"key": "Guidelines", "label": "Guidelines", "label_so": "Tilmaamaha", "visible": true},
    {"key": "Policies", "label": "Policies", "label_so": "Siyaasadaha", "visible": true},
    {"key": "Reports", "label": "Reports", "label_so": "Warbixinaha", "visible": true},
    {"key": "Manuals", "label": "Manuals", "label_so": "Buugaagta", "visible": true}
  ]
}'::jsonb)

ON CONFLICT (setting_key) DO NOTHING;