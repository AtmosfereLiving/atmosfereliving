-- The store launches with five pieces only: the chaise lounge, the armchair, the side table and two lamps.
-- Removes every other sample product. The two lamps are still the sample ones (Lagoon Pendant and
-- Copper Dome Pendant Trio) standing in until the real lamp details are added in Admin → Products.
-- Their dots in the Shop by Vibe corners are removed with them. Safe to run again.

delete from public.products
where is_demo
  and slug not in ('lagoon-pendant', 'copper-dome-pendant-trio');

select name, slug, price, is_demo from public.products order by is_demo, name;
