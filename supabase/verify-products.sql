-- Read-only catalogue checks. Run after seed-products.sql.

-- Total number of active products.
select count(*) as active_product_count
from public.products
where active is true;

-- Active product counts for every allowed category, including categories with zero products.
with expected_categories(category, sort_order) as (
  values
    ('Scoops', 1),
    ('Sundaes', 2),
    ('Shakes', 3),
    ('Special Flavours', 4)
)
select
  expected.category,
  count(product.id) as active_product_count
from expected_categories as expected
left join public.products as product
  on product.category = expected.category
  and product.active is true
group by expected.category, expected.sort_order
order by expected.sort_order;

-- Any returned row indicates a duplicate slug.
select
  slug,
  count(*) as duplicate_count
from public.products
group by slug
having count(*) > 1
order by slug;

-- Any returned row indicates an expected product is missing or inactive.
with expected_products(slug) as (
  values
    ('berry-bliss-sundae'),
    ('birthday-sprinkle'),
    ('choco-cookie-shake'),
    ('chocolate-hazelnut-sundae'),
    ('rainbow-swirl-cone'),
    ('seasonal-gelato'),
    ('strawberry-cloud'),
    ('belgian-chocolate-scoop'),
    ('classic-vanilla-bean'),
    ('mango-tango'),
    ('cookies-and-cream'),
    ('mint-chocolate-chip'),
    ('brownie-fudge-sundae'),
    ('oreo-overload-sundae'),
    ('caramel-crunch-sundae'),
    ('banana-split-sundae'),
    ('triple-chocolate-sundae'),
    ('classic-vanilla-shake'),
    ('strawberry-cream-shake'),
    ('oreo-cookie-shake'),
    ('mango-smoothie-shake'),
    ('chocolate-fudge-shake'),
    ('chocolate-malt-shake'),
    ('royal-pista'),
    ('rose-falooda-ice-cream'),
    ('alphonso-mango-special'),
    ('kesar-badam'),
    ('dark-chocolate-truffle')
)
select
  expected.slug,
  case
    when product.id is null then 'missing'
    else 'inactive'
  end as product_state
from expected_products as expected
left join public.products as product
  on product.slug = expected.slug
where product.id is null
   or product.active is not true
order by expected.slug;
