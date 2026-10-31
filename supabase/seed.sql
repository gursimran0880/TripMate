-- =====================================================================
-- Optional sample data. Sign up in the app first, then run this file.
-- It attaches demo rows to the MOST RECENTLY created user.
-- =====================================================================
do $$
declare
  uid uuid := (select id from public.users order by created_at desc limit 1);
begin
  if uid is null then
    raise exception 'No users yet: sign up in the app first, then run this seed.';
  end if;

  insert into public.saved_places (user_id, name, address, category, lat, lng) values
    (uid, 'Kyoto',            'Kyoto, Japan',           'destination', 35.0116, 135.7681),
    (uid, 'Santorini',        'Santorini, Greece',      'destination', 36.3932, 25.4615),
    (uid, 'Banff',            'Alberta, Canada',        'destination', 51.1784, -115.5708),
    (uid, 'Fort Aguada',      'Candolim, Goa, India',   'attractions', 15.4920, 73.7735);

  insert into public.trips (user_id, destination, start_date, end_date, status, budget, checklist, expenses) values
    (uid, 'Goa, India',   current_date + 14, current_date + 17, 'upcoming', 500,
      '[{"id":"1","text":"Book flights","done":true},{"id":"2","text":"Pack sunscreen","done":false}]',
      '[{"id":"1","title":"Flight","amount":120,"category":"Transport"}]'),
    (uid, 'Kyoto, Japan', current_date + 60, current_date + 66, 'upcoming', 2200, '[]', '[]'),
    (uid, 'Paris, France', current_date - 90, current_date - 85, 'completed', 1800, '[]', '[]');

  insert into public.chats (user_id, conversation_id, role, content) values
    (uid, '11111111-1111-1111-1111-111111111111', 'user', 'What should I eat in Goa?'),
    (uid, '11111111-1111-1111-1111-111111111111', 'assistant', '**Must-try Goan food:** fish curry rice, prawn balchão, pork vindaloo, bebinca for dessert. Beach shacks are cheapest (~$5–8/meal).');
end $$;
