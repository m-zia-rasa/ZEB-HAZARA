create table public.categories (
  slug text primary key, name_fa text not null, name_ps text not null, name_en text not null, sort int not null default 0);
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category text not null references public.categories(slug),
  kind text not null,
  name_fa text not null, name_ps text not null, name_en text not null,
  desc_fa text not null, desc_ps text not null, desc_en text not null,
  price_afn integer not null check (price_afn >= 0),
  sizes text[] not null default '{}',
  colors jsonb not null default '[]',
  accent text not null default '#c9a227',
  image_url text, image_credit text,
  featured boolean not null default false,
  in_stock boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now());
alter table public.categories enable row level security;
alter table public.products enable row level security;
create policy "public read categories" on public.categories for select to anon, authenticated using (true);
create policy "public read products" on public.products for select to anon, authenticated using (true);
insert into public.categories (slug,name_fa,name_ps,name_en,sort) values
('women','زنانه','ښځینه','Women',1),
('men','مردانه','نارینه','Men',2),
('kids','طفلانه','ماشومانه','Children',3),
('crafts','صنایع دستی','لاسي صنایع','Handicrafts',4);
insert into public.products (slug,category,kind,name_fa,name_ps,name_en,desc_fa,desc_ps,desc_en,price_afn,sizes,colors,accent,featured,sort) values
('women-red-embroidered-dress','women','dress','پیراهن گلدوزی‌شدهٔ سرخ','سور ګلدوزي شوی کمیس','Red Embroidered Dress','پیراهن بلند با گلدوزی پرنقش روی سینه و آستین، با رنگ‌های میراث هزاره.','اوږد کمیس چې په سینه او لستوڼو کې ګلدوزي لري، د هزاره د میراث رنګونو سره.','A long dress with rich embroidery across the chest and sleeves, in heritage Hazara colours.',5800,array['S','M','L','XL'],'[{"fa": "سرخ", "ps": "سور", "en": "Crimson", "hex": "#8e1f2f"}, {"fa": "لاجوردی", "ps": "لاجوردي", "en": "Lapis", "hex": "#1d3a7a"}, {"fa": "سبز", "ps": "شنه", "en": "Green", "hex": "#1f6b57"}]'::jsonb,'#8e1f2f',true,1),
('women-lapis-gold-dress','women','dress','پیراهن لاجوردی با یقهٔ زرین','لاجوردي کمیس د زرینې غاړې سره','Lapis Dress with Gold Collar','لاجورد عمیق و یقهٔ زرین؛ برای مهمانی و مراسم.','ژور لاجوردي رنګ او زرین ګریوان؛ د میلمستیا او مراسمو لپاره.','Deep lapis blue with a golden collar, made for gatherings and celebrations.',6400,array['S','M','L','XL'],'[{"fa": "لاجوردی", "ps": "لاجوردي", "en": "Lapis", "hex": "#1d3a7a"}, {"fa": "سیاه", "ps": "تور", "en": "Black", "hex": "#1c1a1f"}]'::jsonb,'#1d3a7a',true,2),
('women-patterned-wool-shawl','women','shawl','چادر پشمی نقش‌دار','نقش‌دار وړینه څادر','Patterned Wool Shawl','چادر نرم و گرم با حاشیهٔ هندسی.','نرم او تود څادر د هندسي څنډې سره.','A soft, warm shawl with a geometric border.',2900,array['One size'],'[{"fa": "عاجی", "ps": "عاجي", "en": "Ivory", "hex": "#efe6d2"}, {"fa": "سرخ", "ps": "سور", "en": "Crimson", "hex": "#8e1f2f"}, {"fa": "نیلی", "ps": "نیلي", "en": "Indigo", "hex": "#27315f"}]'::jsonb,'#c9a227',false,3),
('women-green-sleeve-dress','women','dress','پیراهن سبز با آستین نقش‌دار','شنه کمیس د نقش‌دارو لستوڼو سره','Green Dress with Patterned Sleeves','سبز زمردی با آستین‌های گلدوزی‌شده.','زمردي شنه رنګ د ګلدوزي شویو لستوڼو سره.','Emerald green with embroidered sleeves.',5200,array['S','M','L','XL'],'[{"fa": "سبز", "ps": "شنه", "en": "Green", "hex": "#1f6b57"}, {"fa": "سرخ", "ps": "سور", "en": "Crimson", "hex": "#8e1f2f"}]'::jsonb,'#1f6b57',false,4),
('men-white-tunic-set','men','tunic','پیراهن‌تنبان سفید','سپین کمیس‌پرتوګ','White Tunic Set','ست ساده و راحت با یقهٔ گلدوزی‌شده.','ساده او آرامه جوړه د ګلدوزي شوي ګریوان سره.','A simple, comfortable set with an embroidered collar.',3600,array['S','M','L','XL'],'[{"fa": "عاجی", "ps": "عاجي", "en": "Ivory", "hex": "#efe6d2"}, {"fa": "سیاه", "ps": "تور", "en": "Black", "hex": "#1c1a1f"}]'::jsonb,'#efe6d2',true,5),
('men-indigo-tunic-set','men','tunic','پیراهن‌تنبان نیلی','نیلي کمیس‌پرتوګ','Indigo Tunic Set','رنگ نیلی عمیق با دوخت منظم.','ژور نیلي رنګ د منظم ګنډلو سره.','Deep indigo with clean stitching.',3900,array['S','M','L','XL'],'[{"fa": "نیلی", "ps": "نیلي", "en": "Indigo", "hex": "#27315f"}, {"fa": "سیاه", "ps": "تور", "en": "Black", "hex": "#1c1a1f"}]'::jsonb,'#27315f',false,6),
('men-patterned-vest','men','vest','واسکت نقش‌دار','نقش‌دار واسکټ','Patterned Waistcoat','واسکت برای روی پیراهن، با نقش و حاشیهٔ رنگی.','د کمیس پر سر واسکټ، د نقش او رنګینې څنډې سره.','A waistcoat to layer over a tunic, with coloured patterned trim.',3100,array['S','M','L','XL'],'[{"fa": "سرخ", "ps": "سور", "en": "Crimson", "hex": "#8e1f2f"}, {"fa": "نیلی", "ps": "نیلي", "en": "Indigo", "hex": "#27315f"}, {"fa": "قهوه‌ای", "ps": "نصواري", "en": "Brown", "hex": "#6b4a2f"}]'::jsonb,'#6b4a2f',false,7),
('men-hazaragi-hat','men','hat','کلاه هزارگی','هزارګي خولۍ','Hazaragi Hat','کلاه سنتی با گلدوزی دور تاج.','دودیزه خولۍ د تاج شاوخوا ګلدوزي سره.','A traditional hat with embroidery around the crown.',1200,array['One size'],'[{"fa": "سیاه", "ps": "تور", "en": "Black", "hex": "#1c1a1f"}, {"fa": "سرخ", "ps": "سور", "en": "Crimson", "hex": "#8e1f2f"}]'::jsonb,'#1c1a1f',false,8),
('kids-floral-dress','kids','dress','لباس دخترانهٔ گل‌دار','د انجونو ګلدار جامه','Girls'' Floral Dress','لباس رنگین و نرم با گل‌های گلدوزی‌شده.','رنګینه او نرمه جامه د ګلدوزي شویو ګلانو سره.','A bright, soft dress with embroidered flowers.',2400,array['2-3','4-5','6-7','8-9'],'[{"fa": "گلی", "ps": "ګلابي", "en": "Rose", "hex": "#b4476b"}, {"fa": "سرخ", "ps": "سور", "en": "Crimson", "hex": "#8e1f2f"}, {"fa": "فیروزه‌ای", "ps": "فیروزه‌یي", "en": "Turquoise", "hex": "#2a8f8a"}]'::jsonb,'#b4476b',true,9),
('kids-boys-tunic-set','kids','tunic','پیراهن‌تنبان پسرانه','د هلکانو کمیس‌پرتوګ','Boys'' Tunic Set','ست راحت برای روزهای عید و مهمانی.','د اختر او میلمستیا ورځو لپاره آرامه جوړه.','A comfortable set for festival days and visits.',2200,array['2-3','4-5','6-7','8-9'],'[{"fa": "لاجوردی", "ps": "لاجوردي", "en": "Lapis", "hex": "#1d3a7a"}, {"fa": "عاجی", "ps": "عاجي", "en": "Ivory", "hex": "#efe6d2"}]'::jsonb,'#1d3a7a',false,10),
('kids-embroidered-vest','kids','vest','واسکت طفلانهٔ گلدوزی','د ماشومانو ګلدوزي واسکټ','Children''s Embroidered Waistcoat','واسکت کوچک با نقش‌های رنگی.','وړوکی واسکټ د رنګینو نقشونو سره.','A small waistcoat with colourful patterns.',1800,array['2-3','4-5','6-7','8-9'],'[{"fa": "سرخ", "ps": "سور", "en": "Crimson", "hex": "#8e1f2f"}, {"fa": "سبز", "ps": "شنه", "en": "Green", "hex": "#1f6b57"}]'::jsonb,'#8e1f2f',false,11),
('kids-embroidered-hat','kids','hat','کلاه کودکانه','د ماشومانو خولۍ','Children''s Hat','کلاه کوچک گلدوزی‌شده.','وړوکې ګلدوزي شوې خولۍ.','A small embroidered hat.',700,array['One size'],'[{"fa": "گلی", "ps": "ګلابي", "en": "Rose", "hex": "#b4476b"}, {"fa": "لاجوردی", "ps": "لاجوردي", "en": "Lapis", "hex": "#1d3a7a"}]'::jsonb,'#b4476b',false,12),
('crafts-handwoven-rug','crafts','rug','قالینچهٔ دست‌باف','لاسي غالۍ','Handwoven Small Rug','قالینچهٔ کوچک با نقش هندسی؛ مناسب دیوار یا کف.','وړوکې غالۍ د هندسي نقش سره؛ د دېوال یا فرش لپاره.','A small rug with a geometric pattern, for wall or floor.',7800,array['60×90 cm','90×140 cm'],'[{"fa": "سرخ", "ps": "سور", "en": "Crimson", "hex": "#8e1f2f"}, {"fa": "لاجوردی", "ps": "لاجوردي", "en": "Lapis", "hex": "#1d3a7a"}, {"fa": "عاجی", "ps": "عاجي", "en": "Ivory", "hex": "#efe6d2"}]'::jsonb,'#8e1f2f',true,13),
('crafts-turquoise-necklace','crafts','necklace','گردن‌بند فیروزه','فیروزه‌یي غاړ‌وړ','Turquoise Necklace','گردن‌بند فلزی با سنگ فیروزه، ساخت دست.','فلزي غاړ‌وړ د فیروزې ډبرې سره، لاسي جوړ.','A metal necklace set with turquoise stone, handmade.',3400,array['One size'],'[{"fa": "فیروزه‌ای", "ps": "فیروزه‌یي", "en": "Turquoise", "hex": "#2a8f8a"}, {"fa": "زرین", "ps": "زرین", "en": "Gold", "hex": "#c9a227"}]'::jsonb,'#2a8f8a',false,14),
('crafts-embroidered-cushion','crafts','cushion','کوسن گلدوزی‌شده','ګلدوزي شوی بالښت','Embroidered Cushion','روکش کوسن با نقش‌های رنگی برای خانه.','د بالښت پوښ د رنګینو نقشونو سره د کور لپاره.','A cushion cover with colourful embroidery for the home.',1600,array['40×40 cm'],'[{"fa": "سرخ", "ps": "سور", "en": "Crimson", "hex": "#8e1f2f"}, {"fa": "سبز", "ps": "شنه", "en": "Green", "hex": "#1f6b57"}, {"fa": "عاجی", "ps": "عاجي", "en": "Ivory", "hex": "#efe6d2"}]'::jsonb,'#c9a227',false,15),
('crafts-embroidery-frame','crafts','frame','قاب گلدوزی دیواری','د دېوال ګلدوزي چوکاټ','Embroidered Wall Frame','نقش گلدوزی‌شده در قاب چوبی برای دیوار.','ګلدوزي شوی نقش په لرګیني چوکاټ کې د دېوال لپاره.','An embroidered motif in a wooden frame for the wall.',2100,array['30×30 cm'],'[{"fa": "لاجوردی", "ps": "لاجوردي", "en": "Lapis", "hex": "#1d3a7a"}, {"fa": "زرین", "ps": "زرین", "en": "Gold", "hex": "#c9a227"}]'::jsonb,'#1d3a7a',false,16);

-- Stage 6 (applied via migration "admin_policies"): admins table, is_admin(), admin RLS on orders/products,
-- and a public "product-images" storage bucket writable only by admins.
