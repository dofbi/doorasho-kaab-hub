-- Insert a Features section for the Voter Guide system page
INSERT INTO page_sections (page_id, section_type, title, title_so, content, content_so, settings, sort_order, is_visible)
SELECT 
  id as page_id,
  'features' as section_type,
  'Key Voter Information' as title,
  'Macluumaadka Muhiimka ah ee Codbixiyaha' as title_so,
  'Everything you need to know before heading to the polls' as content,
  'Wax kasta oo aad u baahan tahay inaad ogaato ka hor intaadan aadin goobta codbixinta' as content_so,
  '{
    "columns": 3,
    "layout": "grid",
    "icon_style": "circle",
    "card_style": "shadow",
    "show_description": true,
    "features": [
      {
        "title": "Valid ID Required",
        "title_so": "Aqoonsi Sax ah Loo Baahan Yahay",
        "description": "Bring a valid national ID card or passport to verify your identity at the polling station.",
        "description_so": "Keen aqoonsiga qaranka ama baasaboorkaga si loo xaqiijiyo aqoonsigaaga goobta codbixinta.",
        "icon": "IdCard"
      },
      {
        "title": "Know Your Polling Station",
        "title_so": "Ogow Goobta Codbixintaada",
        "description": "Find your designated polling station using our interactive map before election day.",
        "description_so": "Raadi goobta codbixinta adiga kuu qoran iyadoo la adeegsanayo khariidadeena ka hor maalinta doorashada.",
        "icon": "MapPin"
      },
      {
        "title": "Voting Hours",
        "title_so": "Saacadaha Codbixinta",
        "description": "Polling stations are open from 6:00 AM to 8:00 PM. Arrive early to avoid long queues.",
        "description_so": "Goobaha codbixintu waxay furan yihiin 6:00 subaxnimo ilaa 8:00 fiidnimo. Soo gaar hore si aad uga fogaato safaf dhaadheer.",
        "icon": "Clock"
      },
      {
        "title": "Ballot Secrecy",
        "title_so": "Sirta Warqada Codbixinta",
        "description": "Your vote is private and confidential. No one can see who you voted for.",
        "description_so": "Codkaagu waa sir oo kalsooni leh. Qofna ma arki karo cidda aad u codeysay.",
        "icon": "Lock"
      },
      {
        "title": "Assistance Available",
        "title_so": "Caawimo Diyaar ah",
        "description": "Election officials can assist voters with disabilities or those who need help reading the ballot.",
        "description_so": "Saraakiisha doorashadu waxay caawin karaan codbixiyeyaasha naafada ah ama kuwa u baahan caawimo akhriska warqada.",
        "icon": "HandHelping"
      },
      {
        "title": "Report Issues",
        "title_so": "Soo Warbixin Dhibaatooyinka",
        "description": "If you witness any irregularities, report them immediately using our secure reporting system.",
        "description_so": "Haddii aad aragto wax aan caadi ahayn, isla markiiba soo warbixin adoo isticmaalaya nidaamkeena warbixinta ammaanka ah.",
        "icon": "AlertTriangle"
      }
    ]
  }'::jsonb as settings,
  1 as sort_order,
  true as is_visible
FROM pages 
WHERE slug = '__system_voter_guide';