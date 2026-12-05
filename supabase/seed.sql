-- Seed: current menu from public/data/menu.json. Run after schema.sql.

insert into categories (id, name, sort) values
  ('burgers', 'Burgers', 0),
  ('sides', 'Sides', 1),
  ('drinks', 'Drinks', 2)
on conflict (id) do nothing;

insert into addons (id, name, price, sort) values
  ('cheese', 'Extra cheese', 40, 0),
  ('patty', 'Extra patty', 120, 1),
  ('volcano', 'Extra volcano sauce', 30, 2),
  ('jalapeno', 'Jalapeños', 30, 3)
on conflict (id) do nothing;

insert into menu_items (id, name, category, description, price, price_verified, image, badge, spicy, popular, addons, sort) values
  ('steak-inside', 'Steak Inside', 'burgers', 'Two grilled chicken breast fillets dunked in BBQ sauce, finished with our house volcano sauce and a flood of cheese sauce.', 390, false, 'https://images.unsplash.com/photo-1761515397046-44035db91504?auto=format&fit=crop&w=900&q=75', 'People''s Champ', 2, true, true, 0),
  ('radiation-hybrid', 'Radiation Hybrid', 'burgers', 'Our maximum-everything build. Stacked high, loaded with sauce, not for the faint-hearted.', 420, false, 'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?auto=format&fit=crop&w=900&q=75', 'Loaded', 2, true, true, 1),
  ('big-bang', 'Big Bang', 'burgers', 'A seriously big burger with balanced, distinct flavours in every bite.', 350, true, 'https://images.unsplash.com/photo-1776260699502-cdf0f9613bf6?auto=format&fit=crop&w=900&q=75', null, 1, true, true, 2),
  ('cheese-mania', 'Cheese Mania', 'burgers', 'For the cheese-obsessed. Melted, stretchy and generous.', 340, false, 'https://images.unsplash.com/photo-1607013251379-e6eecfffe234?auto=format&fit=crop&w=900&q=75', 'Fan favourite', 0, true, true, 3),
  ('legacy', 'Burger Lab Legacy', 'burgers', 'The house classic that started it all.', 290, true, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=75', null, 1, false, true, 4),
  ('mushroom-cloud', 'Mushroom Cloud', 'burgers', 'Juicy patty topped with a heap of savoury sautéed mushrooms.', 250, true, 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=900&q=75', null, 0, false, true, 5),
  ('spicy-flame-on', 'Spicy Flame On', 'burgers', 'Our hottest burger. Most people can''t finish it — order at your own risk.', 330, false, 'https://images.unsplash.com/photo-1776260486895-a35357e2505b?auto=format&fit=crop&w=900&q=75', 'Very hot', 5, false, true, 6),
  ('prototype-2', 'Prototype II', 'burgers', 'The upgraded version of an old regular.', 300, false, 'https://images.unsplash.com/photo-1603064752734-4c48eff53d05?auto=format&fit=crop&w=900&q=75', null, 1, false, true, 7),
  ('old-school', 'Old School', 'burgers', 'No gimmicks — a straight-up classic burger.', 260, false, 'https://images.unsplash.com/photo-1610440042657-612c34d95e9f?auto=format&fit=crop&w=900&q=75', null, 0, false, true, 8),
  ('lab-fries', 'Lab Fries', 'sides', 'Super thin-cut fries served with our hot creamy chilli sauce.', 120, false, 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=900&q=75', 'Must try', 1, true, false, 9),
  ('loaded-fries', 'Pan Loaded Fries', 'sides', 'Fries buried under sauce, cheese and toppings.', 250, false, 'https://images.unsplash.com/photo-1647705195905-671a25be159d?auto=format&fit=crop&w=900&q=75', null, 1, false, false, 10),
  ('fried-mushroom', 'Deep Fried Mushroom', 'sides', 'Crispy golden mushrooms with dip.', 180, false, 'https://images.unsplash.com/photo-1562967916-eb82221dfb92?auto=format&fit=crop&w=900&q=75', null, 0, false, false, 11),
  ('dory-fish', 'Fried Dory Fish', 'sides', 'Crispy fried dory fillet.', 280, false, 'https://images.unsplash.com/photo-1625940951329-4e8d09f87692?auto=format&fit=crop&w=900&q=75', null, 0, false, false, 12),
  ('shake', 'Chocolate Shake', 'drinks', 'Thick, cold and creamy — the best cure for volcano sauce.', 220, false, 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=900&q=75', null, 0, false, false, 13),
  ('lemonade', 'Fresh Lemonade', 'drinks', 'Fresh, zesty and ice cold.', 120, false, 'https://images.unsplash.com/photo-1676159434854-2f7f860a18cd?auto=format&fit=crop&w=900&q=75', null, 0, false, false, 14)
on conflict (id) do nothing;

insert into settings (key, value) values
  ('delivery_fee', '60'),
  ('whatsapp', '8801704040370'),
  ('accepting_orders', 'true')
on conflict (key) do nothing;
