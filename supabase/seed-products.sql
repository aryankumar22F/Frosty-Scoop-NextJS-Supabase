-- Additional Frosty Scoop products.
-- Existing 7 products are intentionally left untouched.
-- Prices are INR amounts stored in the products.price numeric column.
-- Run manually in the Supabase SQL Editor. Safe to rerun.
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
  ('belgian-chocolate-scoop', 'Belgian Chocolate Scoop', 'Deep Belgian cocoa with a silky melt and an indulgent dark-chocolate finish.', 189.00, 'Scoops', '/images/belgian-chocolate-scoop.webp', 'Bestseller', true, true),
  ('classic-vanilla-bean', 'Classic Vanilla Bean', 'Creamy Madagascar vanilla bean with a soft, fragrant finish.', 149.00, 'Scoops', '/images/classic-vanilla-bean.webp', null, false, true),
  ('mango-tango', 'Mango Tango', 'Sunny Alphonso mango folded into a bright, refreshing scoop.', 179.00, 'Scoops', '/images/mango-tango.webp', 'New', true, true),
  ('cookies-and-cream', 'Cookies and Cream', 'Vanilla cream packed with crunchy cocoa-cookie pieces.', 169.00, 'Scoops', '/images/cookies-and-cream.webp', 'Bestseller', true, true),
  ('mint-chocolate-chip', 'Mint Chocolate Chip', 'Cool mint cream scattered with crisp dark-chocolate chips.', 179.00, 'Scoops', '/images/mint-chocolate-chip.webp', null, false, true),
  ('brownie-fudge-sundae', 'Brownie Fudge Sundae', 'Fudgy brownie bites, chocolate scoops, sauce, and whipped cream.', 289.00, 'Sundaes', '/images/brownie-fudge-sundae.webp', 'Bestseller', true, true),
  ('oreo-overload-sundae', 'Oreo Overload Sundae', 'Cookies-and-cream scoops crowned with Oreo crumble and chocolate drizzle.', 299.00, 'Sundaes', '/images/oreo-overload-sundae.webp', 'New', true, true),
  ('caramel-crunch-sundae', 'Caramel Crunch Sundae', 'Golden caramel, buttery crunch, vanilla cream, and a praline finish.', 279.00, 'Sundaes', '/images/caramel-crunch-sundae.webp', null, true, true),
  ('banana-split-sundae', 'Banana Split Sundae', 'A classic banana split with vanilla, strawberry, chocolate, and toppings.', 319.00, 'Sundaes', '/images/banana-split-sundae.webp', null, true, true),
  ('triple-chocolate-sundae', 'Triple Chocolate Sundae', 'Dark chocolate, milk chocolate, fudge sauce, and chocolate curls.', 309.00, 'Sundaes', '/images/triple-chocolate-sundae.webp', 'Bestseller', true, true),
  ('classic-vanilla-shake', 'Classic Vanilla Shake', 'A thick vanilla shake finished with cream and malted sweetness.', 199.00, 'Shakes', '/images/classic-vanilla-shake.webp', null, false, true),
  ('strawberry-cream-shake', 'Strawberry Cream Shake', 'Ripe strawberries blended smooth with vanilla ice cream.', 219.00, 'Shakes', '/images/strawberry-cream-shake.webp', 'New', true, true),
  ('oreo-cookie-shake', 'Oreo Cookie Shake', 'Creamy vanilla shake blended with Oreo cookies and chocolate drizzle.', 239.00, 'Shakes', '/images/oreo-cookie-shake.webp', 'Bestseller', true, true),
  ('mango-smoothie-shake', 'Mango Smoothie Shake', 'Alphonso mango and chilled milk blended into a sunny, fruity shake.', 229.00, 'Shakes', '/images/mango-smoothie-shake.webp', 'New', true, true),
  ('chocolate-fudge-shake', 'Chocolate Fudge Shake', 'Rich chocolate ice cream, cocoa, and ribbons of fudge sauce.', 249.00, 'Shakes', '/images/chocolate-fudge-shake.webp', 'Bestseller', true, true),
  ('chocolate-malt-shake', 'Chocolate Malt Shake', 'A nostalgic malted chocolate shake finished with whipped cream and a cocoa dusting.', 239.00, 'Shakes', '/images/chocolate-malt-shake.webp', 'New', true, true),
  ('royal-pista', 'Royal Pista', 'Premium pistachios with cardamom and a delicately nutty finish.', 219.00, 'Special Flavours', '/images/royal-pista.webp', 'Bestseller', true, true),
  ('rose-falooda-ice-cream', 'Rose Falooda Ice Cream', 'Fragrant rose cream, falooda notes, basil seeds, and pistachio.', 229.00, 'Special Flavours', '/images/rose-falooda-ice-cream.webp', 'New', true, true),
  ('alphonso-mango-special', 'Alphonso Mango Special', 'Seasonal Alphonso mango ice cream made for peak-summer indulgence.', 239.00, 'Special Flavours', '/images/alphonso-mango-special.webp', 'New', true, true),
  ('kesar-badam', 'Kesar Badam', 'Saffron and roasted almonds in a luxuriously creamy Indian classic.', 229.00, 'Special Flavours', '/images/kesar-badam.webp', null, true, true),
  ('dark-chocolate-truffle', 'Dark Chocolate Truffle', 'Intense dark chocolate truffle with cocoa nibs and a ganache ripple.', 249.00, 'Special Flavours', '/images/dark-chocolate-truffle.webp', 'Bestseller', true, true)
on conflict (slug) do nothing;
