
DO $$
DECLARE
  existing jsonb;
  current_fields jsonb;
  new_fields jsonb := '[]'::jsonb;
  existing_keys text[];
  candidate jsonb;
BEGIN
  SELECT setting_value INTO existing FROM site_settings WHERE setting_key = 'page_ambassadors';
  IF existing IS NULL THEN RETURN; END IF;

  current_fields := COALESCE(existing->'application_form'->'fields', '[]'::jsonb);

  SELECT array_agg(f->>'key') INTO existing_keys
  FROM jsonb_array_elements(current_fields) f;

  FOR candidate IN SELECT * FROM jsonb_array_elements('[
    {"key":"gender","type":"select","label":"Gender","label_so":"Jinsi","required":true,"visible":true,"is_system":false,"sort_order":1.5,
      "options":[{"value":"male","label":"Male","label_so":"Lab"},{"value":"female","label":"Female","label_so":"Dheddig"},{"value":"prefer_not","label":"Prefer not to say","label_so":"Ma jawaabayo"}]},
    {"key":"work_status","type":"select","label":"Work Status","label_so":"Xaaladda Shaqada","required":false,"visible":true,"is_system":false,"sort_order":8.5,
      "options":[{"value":"employed","label":"Employed","label_so":"Shaqaale"},{"value":"self_employed","label":"Self-employed","label_so":"Iskaa u shaqayste"},{"value":"student","label":"Student","label_so":"Arday"},{"value":"unemployed","label":"Unemployed","label_so":"Shaqo la\u02BBaan"}]},
    {"key":"experience_brief","type":"textarea","label":"Brief experience summary","label_so":"Soo koobid kooban oo khibradaada","placeholder":"Tell us briefly about your background","placeholder_so":"Si kooban noo sheeg asalkaaga","required":false,"visible":true,"is_system":false,"sort_order":11.2},
    {"key":"experience_areas","type":"checkbox","label":"Areas of experience","label_so":"Goobaha khibradda","required":false,"visible":true,"is_system":false,"sort_order":11.5,
      "options":[
        {"value":"civic_education","label":"Civic education","label_so":"Waxbarashada bulshada"},
        {"value":"community_organizing","label":"Community organizing","label_so":"Abaabulka bulshada"},
        {"value":"media_communications","label":"Media & communications","label_so":"Warbaahinta & isgaarsiinta"},
        {"value":"youth_work","label":"Youth work","label_so":"Shaqada dhalinyarada"},
        {"value":"womens_rights","label":"Women\u02BCs rights","label_so":"Xuquuqda haweenka"}
      ]},
    {"key":"passion_issue","type":"textarea","label":"What civic issue are you most passionate about?","label_so":"Arrinta bulsho ee aad ugu xiisaha badan tahay?","placeholder":"Share the issue closest to your heart","placeholder_so":"Sheeg arrinta kuugu dhow","required":false,"visible":true,"is_system":false,"sort_order":10.3},
    {"key":"youth_engagement","type":"textarea","label":"How would you engage young voters?","label_so":"Sidee ku soo jiidan lahayd codbixiyayaasha dhalinyarada?","placeholder":"Describe your approach","placeholder_so":"Sharax habkaaga","required":false,"visible":true,"is_system":false,"sort_order":10.6},
    {"key":"smartphone_access","type":"radio","label":"Do you have regular smartphone access?","label_so":"Ma haysataa telefoon casri ah si joogto ah?","required":true,"visible":true,"is_system":false,"sort_order":11.7,
      "options":[{"value":"yes","label":"Yes","label_so":"Haa"},{"value":"sometimes","label":"Sometimes","label_so":"Mararka qaarkood"},{"value":"no","label":"No","label_so":"Maya"}]},
    {"key":"digital_comfort","type":"select","label":"Comfort with digital tools","label_so":"Heerka aad u taqaan qalabka dijitaalka","required":false,"visible":true,"is_system":false,"sort_order":11.8,
      "options":[{"value":"1","label":"1 — Beginner","label_so":"1 — Bilow"},{"value":"2","label":"2","label_so":"2"},{"value":"3","label":"3 — Comfortable","label_so":"3 — Caadi"},{"value":"4","label":"4","label_so":"4"},{"value":"5","label":"5 — Expert","label_so":"5 — Khabiir"}]},
    {"key":"nonpartisan","type":"checkbox","label":"I commit to remaining nonpartisan in this role","label_so":"Waxaan ballanqaadayaa inaan eexan inta aan doorka hayo","required":true,"visible":true,"is_system":false,"sort_order":12.2},
    {"key":"accurate_info","type":"checkbox","label":"I will only share accurate, verified information","label_so":"Waxaan wadaagi doonaa oo kaliya macluumaad sax ah oo la xaqiijiyay","required":true,"visible":true,"is_system":false,"sort_order":12.4},
    {"key":"ethical_guidelines","type":"checkbox","label":"I agree to follow the program\u02BCs ethical guidelines","label_so":"Waxaan ogolaanayaa inaan raaco hagitaannada anshaxa ee barnaamijka","required":true,"visible":true,"is_system":false,"sort_order":12.6}
  ]'::jsonb)
  LOOP
    IF existing_keys IS NULL OR NOT (candidate->>'key' = ANY(existing_keys)) THEN
      new_fields := new_fields || candidate;
    END IF;
  END LOOP;

  IF jsonb_array_length(new_fields) = 0 THEN RETURN; END IF;

  UPDATE site_settings
  SET setting_value = jsonb_set(
        setting_value,
        '{application_form,fields}',
        (
          SELECT jsonb_agg(f ORDER BY (f->>'sort_order')::numeric)
          FROM jsonb_array_elements(current_fields || new_fields) f
        )
      ),
      updated_at = now()
  WHERE setting_key = 'page_ambassadors';
END $$;
