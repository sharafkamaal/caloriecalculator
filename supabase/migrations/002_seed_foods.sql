-- ============================================================
-- CalSnap AI — Food Database Seed (Indian + Gym foods)
-- Run AFTER 001_schema.sql
-- ============================================================

WITH cats AS (
  SELECT id, slug FROM food_categories
)
INSERT INTO foods (name, name_local, category_id, calories_per_100g, protein_g, carbs_g, fat_g, fiber_g, is_halal, serving_sizes, aliases) VALUES

-- ===== INDIAN =====
('Chicken Biryani',       'چکن بریانی',    (SELECT id FROM cats WHERE slug='indian'),       150, 9,   17,  4,   0.5, TRUE,  '[{"label":"1 plate","grams":300},{"label":"half plate","grams":150}]', '{"biryani","biriyani","baryani"}'),
('Mutton Biryani',        'مٹن بریانی',    (SELECT id FROM cats WHERE slug='indian'),       185, 11,  18,  7,   0.5, TRUE,  '[{"label":"1 plate","grams":300}]',                                    '{"mutton biryani"}'),
('Dal Tadka',             'دال تڑکا',      (SELECT id FROM cats WHERE slug='indian'),       85,  5,   13,  2,   3,   TRUE,  '[{"label":"1 bowl","grams":200},{"label":"small bowl","grams":120}]', '{"dal","tarka dal","lentils"}'),
('Dal Makhani',           'دال مکھنی',     (SELECT id FROM cats WHERE slug='indian'),       140, 6,   16,  6,   4,   TRUE,  '[{"label":"1 bowl","grams":200}]',                                     '{"dal makhani","makhani dal"}'),
('Roti / Chapati',        'روٹی',          (SELECT id FROM cats WHERE slug='indian'),       175, 7.5, 38,  1.3, 3,   TRUE,  '[{"label":"1 roti","grams":40},{"label":"2 rotis","grams":80}]',      '{"roti","chapati","phulka","fulka"}'),
('Paratha',               'پراٹھہ',        (SELECT id FROM cats WHERE slug='indian'),       260, 6,   35,  11,  2,   TRUE,  '[{"label":"1 paratha","grams":70}]',                                   '{"paratha","aloo paratha"}'),
('Paneer Butter Masala',  NULL,            (SELECT id FROM cats WHERE slug='indian'),       165, 8,   12,  10,  1,   TRUE,  '[{"label":"1 bowl","grams":200}]',                                     '{"paneer","butter masala","shahi paneer"}'),
('Palak Paneer',          'پالک پنیر',     (SELECT id FROM cats WHERE slug='indian'),       140, 9,   8,   9,   2,   TRUE,  '[{"label":"1 bowl","grams":200}]',                                     '{"palak paneer","spinach paneer"}'),
('Chicken Curry',         'مرغ کری',       (SELECT id FROM cats WHERE slug='indian'),       155, 16,  6,   7,   1,   TRUE,  '[{"label":"1 bowl","grams":200}]',                                     '{"chicken curry","murgh curry"}'),
('Samosa',                'سموسہ',         (SELECT id FROM cats WHERE slug='indian'),       180, 4,   22,  8,   2,   NULL,  '[{"label":"1 piece","grams":60},{"label":"2 pieces","grams":120}]',   '{"samosa"}'),
('Masala Chai',           'مصالحہ چائے',   (SELECT id FROM cats WHERE slug='beverages'),   35,  2,   5,   1,   0,   TRUE,  '[{"label":"1 cup","grams":150}]',                                      '{"chai","tea","milk tea","doodh chai"}'),
('Raita',                 'رائتہ',         (SELECT id FROM cats WHERE slug='dairy'),        65,  4,   7,   2,   0.3, TRUE,  '[{"label":"1 bowl","grams":100}]',                                     '{"raita","yogurt dip"}'),
('Rice (cooked, white)',  'چاول',          (SELECT id FROM cats WHERE slug='grains'),       130, 2.7, 28,  0.3, 0.4, TRUE,  '[{"label":"1 cup","grams":180},{"label":"half cup","grams":90}]',    '{"rice","white rice","plain rice","chawal"}'),
('Naan',                  'نان',           (SELECT id FROM cats WHERE slug='indian'),       265, 8,   50,  4,   2,   TRUE,  '[{"label":"1 piece","grams":90}]',                                     '{"naan","garlic naan"}'),
('Chole / Chana Masala',  'چھولے',         (SELECT id FROM cats WHERE slug='indian'),       130, 7,   20,  3,   6,   TRUE,  '[{"label":"1 bowl","grams":200}]',                                     '{"chole","chana","chickpeas","chana masala"}'),
('Haleem',                'حلیم',          (SELECT id FROM cats WHERE slug='indian'),       190, 14,  18,  7,   3,   TRUE,  '[{"label":"1 bowl","grams":200}]',                                     '{"haleem","daleem"}'),
('Khichdi',               'کھچڑی',         (SELECT id FROM cats WHERE slug='indian'),       110, 4.5, 20,  2,   2,   TRUE,  '[{"label":"1 bowl","grams":200}]',                                     '{"khichdi","khichri"}'),

-- ===== MIDDLE EASTERN =====
('Shawarma (Chicken)',    'شاورما',        (SELECT id FROM cats WHERE slug='middle-eastern'), 220, 15, 20,  8,   1,   NULL,  '[{"label":"1 wrap","grams":200},{"label":"half wrap","grams":100}]', '{"shawarma","chicken shawarma"}'),
('Hummus',                'حمص',           (SELECT id FROM cats WHERE slug='middle-eastern'), 165, 8,  14,  10,  6,   TRUE,  '[{"label":"2 tbsp","grams":30},{"label":"½ cup","grams":120}]',      '{"hummus","hummous"}'),
('Falafel',               'فلافل',         (SELECT id FROM cats WHERE slug='middle-eastern'), 333, 13, 32,  18,  5,   TRUE,  '[{"label":"3 pieces","grams":75}]',                                    '{"falafel"}'),
('Kebab (Seekh)',         'سیخ کباب',      (SELECT id FROM cats WHERE slug='middle-eastern'), 230, 22, 5,   14,  1,   TRUE,  '[{"label":"2 sticks","grams":100}]',                                   '{"seekh kebab","shish kebab","kebab"}'),

-- ===== GYM / PROTEIN FOODS =====
('Grilled Chicken Breast', NULL,           (SELECT id FROM cats WHERE slug='protein'),      165, 31,  0,   3.6, 0,   TRUE,  '[{"label":"1 breast (150g)","grams":150},{"label":"100g","grams":100}]', '{"chicken breast","grilled chicken","boiled chicken"}'),
('Egg (whole)',            NULL,           (SELECT id FROM cats WHERE slug='protein'),      155, 13,  1.1, 11,  0,   TRUE,  '[{"label":"1 large egg","grams":50},{"label":"2 eggs","grams":100}]',     '{"egg","boiled egg","fried egg","scrambled egg"}'),
('Egg Whites',             NULL,           (SELECT id FROM cats WHERE slug='protein'),      52,  11,  0.7, 0.2, 0,   TRUE,  '[{"label":"3 whites","grams":100}]',                                       '{"egg whites","egg white"}'),
('Tuna (canned in water)', NULL,           (SELECT id FROM cats WHERE slug='protein'),      116, 26,  0,   1,   0,   TRUE,  '[{"label":"1 can (140g)","grams":140}]',                                   '{"tuna","canned tuna"}'),
('Salmon (grilled)',       NULL,           (SELECT id FROM cats WHERE slug='protein'),      208, 20,  0,   13,  0,   TRUE,  '[{"label":"1 fillet (150g)","grams":150}]',                                '{"salmon","grilled salmon"}'),
('Greek Yogurt (0% fat)', NULL,            (SELECT id FROM cats WHERE slug='dairy'),        59,  10,  3.6, 0.4, 0,   TRUE,  '[{"label":"1 cup","grams":245},{"label":"½ cup","grams":120}]',           '{"greek yogurt","greek yoghurt","skyr"}'),
('Cottage Cheese',         NULL,           (SELECT id FROM cats WHERE slug='dairy'),        98,  11,  3.4, 4.3, 0,   TRUE,  '[{"label":"½ cup","grams":113}]',                                          '{"cottage cheese","paneer white"}'),
('Whey Protein Shake',     NULL,           (SELECT id FROM cats WHERE slug='supplements'),  400, 80,  8,   5,   0,   TRUE,  '[{"label":"1 scoop (30g)","grams":30}]',                                   '{"whey protein","protein shake","protein powder"}'),
('Casein Protein',         NULL,           (SELECT id FROM cats WHERE slug='supplements'),  380, 75,  10,  4,   0,   TRUE,  '[{"label":"1 scoop (34g)","grams":34}]',                                   '{"casein","casein protein","night protein"}'),

-- ===== GRAINS / CARBS =====
('Brown Rice (cooked)',    NULL,           (SELECT id FROM cats WHERE slug='grains'),       123, 2.7, 25.6, 1,  1.8, TRUE,  '[{"label":"1 cup","grams":195},{"label":"half cup","grams":97}]',     '{"brown rice"}'),
('Oats (dry)',             NULL,           (SELECT id FROM cats WHERE slug='grains'),       389, 17,  66,  7,   11,  TRUE,  '[{"label":"½ cup dry","grams":40},{"label":"1 cup dry","grams":80}]', '{"oats","oatmeal","porridge","rolled oats"}'),
('Sweet Potato (baked)',   NULL,           (SELECT id FROM cats WHERE slug='vegetables'),   103, 2.3, 24,  0.1, 3.8, TRUE,  '[{"label":"1 medium","grams":130},{"label":"100g","grams":100}]',     '{"sweet potato","shakarkandi"}'),
('Quinoa (cooked)',        NULL,           (SELECT id FROM cats WHERE slug='grains'),       120, 4.4, 21,  1.9, 2.8, TRUE,  '[{"label":"1 cup","grams":185}]',                                      '{"quinoa"}'),
('Whole Wheat Bread',      NULL,           (SELECT id FROM cats WHERE slug='grains'),       247, 13,  41,  4.2, 7,   TRUE,  '[{"label":"1 slice","grams":30},{"label":"2 slices","grams":60}]',    '{"whole wheat bread","brown bread","wheat bread"}'),

-- ===== FRUITS =====
('Banana',                 NULL,           (SELECT id FROM cats WHERE slug='fruits'),       89,  1.1, 23,  0.3, 2.6, TRUE,  '[{"label":"1 medium","grams":118},{"label":"1 large","grams":136}]', '{"banana","kela"}'),
('Apple',                  NULL,           (SELECT id FROM cats WHERE slug='fruits'),       52,  0.3, 14,  0.2, 2.4, TRUE,  '[{"label":"1 medium","grams":182}]',                                   '{"apple","seb"}'),
('Mango',                  NULL,           (SELECT id FROM cats WHERE slug='fruits'),       60,  0.8, 15,  0.4, 1.6, TRUE,  '[{"label":"1 cup diced","grams":165},{"label":"1 small","grams":200}]','{"mango","aam"}'),
('Dates (Medjool)',        'کھجور',        (SELECT id FROM cats WHERE slug='fruits'),       277, 1.8, 75,  0.2, 6.7, TRUE,  '[{"label":"2 dates","grams":48}]',                                     '{"dates","khajoor","medjool dates"}'),
('Blueberries',            NULL,           (SELECT id FROM cats WHERE slug='fruits'),       57,  0.7, 14,  0.3, 2.4, TRUE,  '[{"label":"1 cup","grams":148}]',                                      '{"blueberries"}'),

-- ===== VEGETABLES =====
('Broccoli (steamed)',     NULL,           (SELECT id FROM cats WHERE slug='vegetables'),   34,  2.8, 7,   0.4, 2.6, TRUE,  '[{"label":"1 cup","grams":156}]',                                      '{"broccoli"}'),
('Spinach (raw)',          'پالک',         (SELECT id FROM cats WHERE slug='vegetables'),   23,  2.9, 3.6, 0.4, 2.2, TRUE,  '[{"label":"1 cup","grams":30},{"label":"100g","grams":100}]',          '{"spinach","palak"}'),

-- ===== DAIRY =====
('Whole Milk',             'دودھ',         (SELECT id FROM cats WHERE slug='dairy'),        61,  3.2, 4.8, 3.3, 0,   TRUE,  '[{"label":"1 cup","grams":244}]',                                      '{"milk","doodh","whole milk"}'),
('Paneer (Indian cheese)', 'پنیر',         (SELECT id FROM cats WHERE slug='dairy'),        265, 18,  3.4, 21,  0,   TRUE,  '[{"label":"100g","grams":100},{"label":"50g","grams":50}]',            '{"paneer"}'),

-- ===== SNACKS =====
('Almonds (raw)',          NULL,           (SELECT id FROM cats WHERE slug='snacks'),       579, 21,  22,  50,  12,  TRUE,  '[{"label":"handful (30g)","grams":30},{"label":"10 almonds","grams":15}]', '{"almonds","badam"}'),
('Peanut Butter',          NULL,           (SELECT id FROM cats WHERE slug='snacks'),       588, 25,  20,  50,  6,   TRUE,  '[{"label":"2 tbsp","grams":32}]',                                      '{"peanut butter","pb"}'),
('Protein Bar',            NULL,           (SELECT id FROM cats WHERE slug='snacks'),       380, 25,  40,  12,  4,   TRUE,  '[{"label":"1 bar","grams":60}]',                                       '{"protein bar","quest bar","clif bar"}')

ON CONFLICT DO NOTHING;
