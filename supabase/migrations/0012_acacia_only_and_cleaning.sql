-- Launch pieces are made in acacia only for now: the Wood variation keeps a single choice (Acacia),
-- which the product page states instead of offering a choice. Also adds the cleaning steps.
-- Safe to run again.

update public.products p
set options = (
  select jsonb_agg(
    case when o ->> 'name' = 'Wood'
      then '{"name":"Wood","values":[{"label":"Acacia","price":0}]}'::jsonb
      else o
    end
    order by ord
  )
  from jsonb_array_elements(p.options) with ordinality as t (o, ord)
)
where p.slug in ('cane-armchair', 'cane-chaise-lounge', 'cane-side-table')
  and jsonb_typeof(p.options) = 'array';

update public.products
set care = concat_ws(E'\n',
  'Dust weekly with a soft, dry cloth or a soft brush along the weave.',
  'For marks on the wood, wipe with a slightly damp cloth and dry straight away.',
  'Clean the cane with a barely damp cloth; never soak it.',
  'Keep away from direct sunlight, heat and standing water.',
  case slug
    when 'cane-armchair' then 'Vacuum the seat fabric gently and blot spills at once with a dry cloth.'
    when 'cane-side-table' then 'Use coasters under hot or wet items.'
  end
)
where slug in ('cane-armchair', 'cane-chaise-lounge', 'cane-side-table');

update public.products
set materials = replace(materials, 'Solid wood', 'Solid acacia wood')
where slug in ('cane-armchair', 'cane-chaise-lounge', 'cane-side-table')
  and materials not like '%acacia%';
