-- Starter prices are in INR; review them against your actual menu before running.
insert into public.products (
  slug,
  name,
  description,
  price,
  category,
  image_url,
  badge,
  featured,
  active
)
values
  (
    'strawberry-cloud',
    'Strawberry Cloud',
    'Soft strawberry cream with a bright ribbon of berry compote.',
    149.00,
    'Scoops',
    '/images/strawberry-cloud.jpg',
    'Bestseller',
    true,
    true
  ),
  (
    'birthday-sprinkle',
    'Birthday Sprinkle',
    'Velvety vanilla folded with a cheerful crunch of rainbow sprinkles.',
    129.00,
    'Scoops',
    '/images/honeycomb-crunch.jpg',
    null,
    true,
    true
  ),
  (
    'berry-bliss-sundae',
    'Berry Bliss Sundae',
    'Berry and cream scoops layered with berry sauce and a crisp wafer.',
    249.00,
    'Sundaes',
    '/images/ice-cream-alt.jpg',
    'Bestseller',
    true,
    true
  ),
  (
    'chocolate-hazelnut-sundae',
    'Chocolate Hazelnut Sundae',
    'Chocolate and roasted-hazelnut scoops with a crunchy wafer finish.',
    269.00,
    'Sundaes',
    '/images/pexels-461430.jpg',
    null,
    true,
    true
  ),
  (
    'choco-cookie-shake',
    'Choco Cookie Shake',
    'A thick chocolate shake topped with a generous cookie crumble.',
    199.00,
    'Shakes',
    '/images/salted-caramel-shake.jpg',
    'Bestseller',
    true,
    true
  ),
  (
    'rainbow-swirl-cone',
    'Rainbow Swirl Cone',
    'A playful swirl of fruity, creamy scoops in a crisp waffle cone.',
    159.00,
    'Special Flavours',
    '/images/pexels-1625235.jpg',
    'New',
    true,
    true
  ),
  (
    'seasonal-gelato',
    'Seasonal Gelato',
    'A rotating scoop inspired by the colourful flavours in our cabinet.',
    169.00,
    'Special Flavours',
    '/images/pexels-1352278.jpg',
    null,
    false,
    true
  )
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  category = excluded.category,
  image_url = excluded.image_url,
  badge = excluded.badge,
  featured = excluded.featured,
  active = excluded.active;
