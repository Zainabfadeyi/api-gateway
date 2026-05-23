#!/usr/bin/env node
// seed-menu.mjs
// Deletes all existing menu items and reseeds with food-only images.
// Usage: node seed-menu.mjs

const BASE_URL = 'https://api.foodchain.live';

const EMAIL    = 'admin@demo.com';
const PASSWORD = 'Demo@1234';

// ── Curated food-only Unsplash image URLs ─────────────────────────────────────
const img = (id) =>
  `https://images.unsplash.com/photo-${id}?w=600&auto=format&fit=crop&q=80`;

const FOOD_IMAGES = {
  jollofRice:      img('1574226516831-e1dff420e562'),
  friedRice:       img('1516684732162-798a0062be99'),
  coconutRice:     img('1617196034183-421b4040ed20'),
  whitRice:        img('1512058564366-18510be2db19'),
  friedChicken:    img('1626082927389-6cd097cee6b4'),
  grilledChicken:  img('1562967914-608f82629710'),
  pepperChicken:   img('1598515214211-89d3c73ae83b'),
  grilledFish:     img('1519708227418-c8fd9a32b7a2'),
  catfish:         img('1559847844-5315695dadae'),
  grilledMeat:     img('1544025162-d76538f5e7a4'),
  suya:            img('1529193591184-b1d58069ecdd'),
  soup:            img('1547592180-85f173990554'),
  stew:            img('1476718406336-bb5a9690ee2a'),
  egusiSoup:       img('1565557623262-b51c2513a641'),
  springRolls:     img('1601050690597-df0568f70950'),
  chickenWings:    img('1527477396000-e27163b481c2'),
  puffPuff:        img('1599490659213-e2b9527bd087'),
  samosa:          img('1601050690597-df0568f70950'),
  plantain:        img('1604329760661-e71dc83f8f26'),
  moimoi:          img('1476718406336-bb5a9690ee2a'),
  coleslaw:        img('1540189549336-e6e99c3679fe'),
  salad:           img('1512621776951-a57141f2eefd'),
  pasta:           img('1551183053-bf91798d792b'),
  burger:          img('1568901346375-23c9450c58cd'),
  sandwich:        img('1553909489-cd47e0907980'),
  pizza:           img('1565299624946-b28f40a0ae38'),
  breakfast:       img('1484723091739-30990ff50fbd'),
  pancakes:        img('1567620905732-2d1ec7ab7445'),
  cake:            img('1565958011703-44f9829ba187'),
  iceCream:        img('1563805042-7684c019e1cb'),
  fruit:           img('1488477181946-6428a0291777'),
  juice:           img('1600271886742-f049cd451bba'),
  smoothie:        img('1618160702438-9b02ab6515c9'),
  coffee:          img('1509042239860-f550ce710b93'),
  tea:             img('1597318181409-cf64d0b5d8a2'),
  softDrink:       img('1595981234058-a9302fb97229'),
  water:           img('1548839140-29a749e1cf4d'),
  yamlChips:       img('1599458252573-56ae36120de1'),
  noodles:         img('1612929633738-8fe44f7ec841'),
  spaghetti:       img('1563379926898-05f4575a45d8'),
};

// ── Menu data keyed by category name keywords (lowercase) ─────────────────────
// The script matches the category name against these keys (substring match).
const ITEMS_BY_KEYWORD = {
  starter: [
    { name: 'Spring Rolls (4 pcs)',   description: 'Crispy golden rolls filled with seasoned vegetables and chicken',       price: 2500, image: FOOD_IMAGES.springRolls },
    { name: 'Chicken Wings (6 pcs)',  description: 'Marinated wings tossed in spicy pepper sauce',                         price: 3500, image: FOOD_IMAGES.chickenWings },
    { name: 'Puff Puff',             description: 'Light fluffy Nigerian fried dough balls, lightly sweetened',            price: 1500, image: FOOD_IMAGES.puffPuff },
    { name: 'Peppered Gizzard',      description: 'Tender chicken gizzard slow-cooked in rich pepper sauce',               price: 3000, image: FOOD_IMAGES.pepperChicken },
    { name: 'Meat Samosa (3 pcs)',   description: 'Crispy pastry pockets filled with spiced minced meat',                  price: 2000, image: FOOD_IMAGES.samosa },
  ],
  small: [
    { name: 'Spring Rolls (4 pcs)',   description: 'Crispy golden rolls filled with seasoned vegetables and chicken',       price: 2500, image: FOOD_IMAGES.springRolls },
    { name: 'Chicken Wings (6 pcs)',  description: 'Marinated wings tossed in spicy pepper sauce',                         price: 3500, image: FOOD_IMAGES.chickenWings },
    { name: 'Puff Puff',             description: 'Light fluffy Nigerian fried dough balls, lightly sweetened',            price: 1500, image: FOOD_IMAGES.puffPuff },
    { name: 'Meat Samosa (3 pcs)',   description: 'Crispy pastry pockets filled with spiced minced meat',                  price: 2000, image: FOOD_IMAGES.samosa },
    { name: 'Peppered Gizzard',      description: 'Tender chicken gizzard slow-cooked in rich pepper sauce',               price: 3000, image: FOOD_IMAGES.pepperChicken },
  ],
  appetizer: [
    { name: 'Spring Rolls (4 pcs)',   description: 'Crispy golden rolls filled with seasoned vegetables and chicken',       price: 2500, image: FOOD_IMAGES.springRolls },
    { name: 'Chicken Wings (6 pcs)',  description: 'Marinated wings tossed in spicy pepper sauce',                         price: 3500, image: FOOD_IMAGES.chickenWings },
    { name: 'Puff Puff',             description: 'Light fluffy Nigerian fried dough balls, lightly sweetened',            price: 1500, image: FOOD_IMAGES.puffPuff },
    { name: 'Peppered Snail',        description: 'Tender snail cooked in spicy tomato and pepper sauce',                  price: 4500, image: FOOD_IMAGES.stew },
    { name: 'Fish Rolls (3 pcs)',    description: 'Savoury pastry rolls stuffed with seasoned fish filling',               price: 2200, image: FOOD_IMAGES.samosa },
  ],
  rice: [
    { name: 'Jollof Rice',          description: 'Classic smoky Nigerian jollof rice cooked in rich tomato sauce',        price: 3500, image: FOOD_IMAGES.jollofRice },
    { name: 'Fried Rice',           description: 'Egg-fried rice tossed with mixed vegetables and seasoning',             price: 3500, image: FOOD_IMAGES.friedRice },
    { name: 'Coconut Rice',         description: 'Fragrant rice cooked in coconut milk with mild spices',                  price: 3800, image: FOOD_IMAGES.coconutRice },
    { name: 'White Rice & Stew',    description: 'Plain steamed rice served with rich tomato beef stew',                  price: 3000, image: FOOD_IMAGES.whitRice },
    { name: 'Ofada Rice & Sauce',   description: 'Local Nigerian unpolished rice served with spicy ayamase sauce',        price: 4000, image: FOOD_IMAGES.jollofRice },
  ],
  soup: [
    { name: 'Egusi Soup',           description: 'Rich melon seed soup with assorted meat and leafy greens',              price: 4500, image: FOOD_IMAGES.egusiSoup },
    { name: 'Okra Soup',            description: 'Silky okra soup with fish and assorted proteins',                       price: 4000, image: FOOD_IMAGES.soup },
    { name: 'Bitterleaf Soup',      description: 'Traditional soup made with bitterleaf, cocoyam and assorted meat',     price: 4500, image: FOOD_IMAGES.soup },
    { name: 'Ogbono Soup',          description: 'Thick draw soup made with ogbono seeds and assorted proteins',         price: 4200, image: FOOD_IMAGES.egusiSoup },
    { name: 'Catfish Pepper Soup',  description: 'Light, spicy catfish soup infused with traditional herbs',             price: 5000, image: FOOD_IMAGES.catfish },
    { name: 'Oha Soup',            description: 'Oha leaf soup cooked with cocoyam and assorted meat',                   price: 4800, image: FOOD_IMAGES.soup },
  ],
  stew: [
    { name: 'Beef Tomato Stew',     description: 'Hearty beef stew in rich blended tomato and pepper base',               price: 3500, image: FOOD_IMAGES.stew },
    { name: 'Fish Stew',           description: 'Tender fish fillet simmered in spicy tomato sauce',                     price: 3800, image: FOOD_IMAGES.stew },
    { name: 'Chicken Stew',        description: 'Slow-cooked chicken in aromatic tomato and pepper stew',                price: 3500, image: FOOD_IMAGES.pepperChicken },
    { name: 'Goat Meat Stew',      description: 'Tender goat meat cooked in rich spiced tomato gravy',                   price: 4500, image: FOOD_IMAGES.grilledMeat },
  ],
  grill: [
    { name: 'Suya (Beef)',          description: 'Spiced grilled beef skewers with yaji seasoning, served with onions',  price: 4000, image: FOOD_IMAGES.suya },
    { name: 'Suya (Chicken)',       description: 'Tender grilled chicken skewers with house spice blend',                 price: 3500, image: FOOD_IMAGES.suya },
    { name: 'Grilled Whole Fish',   description: 'Whole tilapia grilled to perfection with pepper marinade',             price: 6500, image: FOOD_IMAGES.grilledFish },
    { name: 'BBQ Chicken',          description: 'Smoky barbecue chicken served with coleslaw and chips',                price: 5500, image: FOOD_IMAGES.grilledChicken },
    { name: 'Peppered Turkey',      description: 'Slow-cooked turkey in signature peppered sauce',                       price: 5000, image: FOOD_IMAGES.pepperChicken },
    { name: 'Grilled Catfish',      description: 'Fresh catfish grilled with herbs and spices, served with sauce',       price: 7000, image: FOOD_IMAGES.catfish },
  ],
  bbq: [
    { name: 'BBQ Ribs',            description: 'Tender pork ribs slow-cooked in smoky barbecue sauce',                  price: 7500, image: FOOD_IMAGES.grilledMeat },
    { name: 'BBQ Chicken',          description: 'Smoky barbecue chicken half served with coleslaw',                     price: 5500, image: FOOD_IMAGES.grilledChicken },
    { name: 'Grilled Whole Fish',   description: 'Whole tilapia grilled to perfection with pepper marinade',             price: 6500, image: FOOD_IMAGES.grilledFish },
    { name: 'Suya (Beef)',          description: 'Spiced grilled beef skewers served with fresh onions',                 price: 4000, image: FOOD_IMAGES.suya },
    { name: 'Peppered Snail',       description: 'Grilled snail in spicy pepper marinade',                               price: 5000, image: FOOD_IMAGES.grilledMeat },
  ],
  chicken: [
    { name: 'Fried Chicken',        description: 'Crispy golden-fried chicken pieces with peri-peri seasoning',          price: 4500, image: FOOD_IMAGES.friedChicken },
    { name: 'Grilled Chicken',      description: 'Herb-marinated grilled chicken served with garden salad',              price: 4500, image: FOOD_IMAGES.grilledChicken },
    { name: 'Peppered Chicken',     description: 'Chicken cooked in rich, spicy tomato and pepper sauce',                price: 4500, image: FOOD_IMAGES.pepperChicken },
    { name: 'BBQ Chicken',          description: 'Smoky barbecue chicken served with coleslaw and plantain',             price: 5500, image: FOOD_IMAGES.grilledChicken },
    { name: 'Chicken Suya',         description: 'Spiced grilled chicken skewers with yaji seasoning',                  price: 3500, image: FOOD_IMAGES.suya },
  ],
  fish: [
    { name: 'Grilled Tilapia',      description: 'Whole tilapia grilled with herbs and served with pepper sauce',        price: 6500, image: FOOD_IMAGES.grilledFish },
    { name: 'Grilled Catfish',      description: 'Fresh catfish grilled with spices, served with stew',                  price: 7000, image: FOOD_IMAGES.catfish },
    { name: 'Fried Fish',           description: 'Crispy fried fish fillet with tartar sauce and chips',                 price: 5500, image: FOOD_IMAGES.grilledFish },
    { name: 'Fish Pepper Soup',     description: 'Light, spicy fish soup with herbs and seasonal spices',                price: 5000, image: FOOD_IMAGES.soup },
    { name: 'Smoked Fish Stew',     description: 'Smoked fish simmered in rich tomato and pepper sauce',                 price: 5000, image: FOOD_IMAGES.stew },
  ],
  seafood: [
    { name: 'Grilled Prawns',       description: 'Juicy prawns grilled with garlic butter and herbs',                    price: 8000, image: FOOD_IMAGES.grilledFish },
    { name: 'Peppered Snail',       description: 'Tender snail in spicy pepper sauce',                                   price: 5500, image: FOOD_IMAGES.stew },
    { name: 'Grilled Catfish',      description: 'Fresh catfish grilled with spices and served with sauce',              price: 7000, image: FOOD_IMAGES.catfish },
    { name: 'Seafood Okra Soup',    description: 'Silky okra soup loaded with assorted seafood',                         price: 6500, image: FOOD_IMAGES.soup },
    { name: 'Grilled Tilapia',      description: 'Whole tilapia grilled to perfection with pepper marinade',             price: 6500, image: FOOD_IMAGES.grilledFish },
  ],
  side: [
    { name: 'Fried Plantain (Dodo)',description: 'Sweet ripe plantain slices fried to golden perfection',                price: 1500, image: FOOD_IMAGES.plantain },
    { name: 'Moi Moi',             description: 'Steamed bean pudding with fish and egg filling',                        price: 2000, image: FOOD_IMAGES.moimoi },
    { name: 'Coleslaw',            description: 'Fresh garden coleslaw with creamy dressing',                            price: 1200, image: FOOD_IMAGES.coleslaw },
    { name: 'Yam Chips',           description: 'Crispy fried yam chips lightly salted',                                 price: 1800, image: FOOD_IMAGES.yamlChips },
    { name: 'Garden Salad',        description: 'Fresh salad with lettuce, tomato, cucumber and house dressing',         price: 2000, image: FOOD_IMAGES.salad },
    { name: 'Akara',              description: 'Crispy bean cakes fried until golden',                                   price: 1500, image: FOOD_IMAGES.puffPuff },
  ],
  pasta: [
    { name: 'Spaghetti Bolognese',  description: 'Classic pasta with rich minced beef tomato sauce',                     price: 4000, image: FOOD_IMAGES.spaghetti },
    { name: 'Creamy Chicken Pasta', description: 'Pasta tossed in creamy white sauce with grilled chicken',             price: 4500, image: FOOD_IMAGES.pasta },
    { name: 'Stir-Fry Noodles',    description: 'Asian-style egg noodles with vegetables and chicken',                  price: 3500, image: FOOD_IMAGES.noodles },
    { name: 'Prawn Pasta',          description: 'Pasta with juicy prawns in garlic tomato sauce',                      price: 5500, image: FOOD_IMAGES.pasta },
    { name: 'Veggie Pasta',         description: 'Penne pasta with roasted vegetables in rich tomato basil sauce',      price: 3500, image: FOOD_IMAGES.spaghetti },
  ],
  noodle: [
    { name: 'Stir-Fry Noodles',    description: 'Asian-style egg noodles tossed with vegetables and chicken',           price: 3500, image: FOOD_IMAGES.noodles },
    { name: 'Chicken Noodle Soup',  description: 'Warm comforting noodle soup with tender chicken',                     price: 3000, image: FOOD_IMAGES.soup },
    { name: 'Prawn Noodles',       description: 'Stir-fried noodles with juicy prawns and vegetables',                  price: 4500, image: FOOD_IMAGES.noodles },
    { name: 'Beef Noodles',        description: 'Savoury noodles with sliced beef and spring onions',                   price: 4000, image: FOOD_IMAGES.noodles },
  ],
  sandwich: [
    { name: 'Club Sandwich',        description: 'Triple-decker sandwich with chicken, egg, lettuce and tomato',        price: 3500, image: FOOD_IMAGES.sandwich },
    { name: 'Beef Burger',          description: 'Juicy beef patty with lettuce, tomato, cheese and house sauce',       price: 4000, image: FOOD_IMAGES.burger },
    { name: 'Grilled Chicken Wrap', description: 'Grilled chicken in a flour tortilla with salad and yoghurt sauce',   price: 3500, image: FOOD_IMAGES.sandwich },
    { name: 'Fish Burger',          description: 'Crispy fish fillet with tartar sauce in a toasted bun',              price: 3800, image: FOOD_IMAGES.burger },
    { name: 'Veggie Wrap',          description: 'Roasted vegetables and hummus in a wholemeal wrap',                   price: 3000, image: FOOD_IMAGES.sandwich },
  ],
  burger: [
    { name: 'Classic Beef Burger',  description: 'Juicy beef patty with lettuce, tomato, cheese and house sauce',       price: 4000, image: FOOD_IMAGES.burger },
    { name: 'Chicken Burger',       description: 'Crispy fried chicken fillet in a toasted brioche bun',               price: 3800, image: FOOD_IMAGES.burger },
    { name: 'Double Smash Burger',  description: 'Two smashed beef patties with caramelised onions and cheese',        price: 5500, image: FOOD_IMAGES.burger },
    { name: 'Fish Burger',          description: 'Crispy fish fillet with tartar sauce in a toasted bun',              price: 3800, image: FOOD_IMAGES.burger },
    { name: 'BBQ Burger',           description: 'Beef patty with smoky BBQ sauce, bacon and cheddar',                 price: 5000, image: FOOD_IMAGES.burger },
  ],
  breakfast: [
    { name: 'Full Breakfast',       description: 'Eggs, sausages, toast, beans and grilled tomato',                     price: 4500, image: FOOD_IMAGES.breakfast },
    { name: 'Pancakes & Syrup',    description: 'Fluffy buttermilk pancakes served with maple syrup and butter',       price: 3500, image: FOOD_IMAGES.pancakes },
    { name: 'Akara & Pap',         description: 'Crispy bean cakes with smooth corn porridge',                          price: 2000, image: FOOD_IMAGES.puffPuff },
    { name: 'French Toast',        description: 'Golden egg-soaked bread with cinnamon sugar and fresh fruit',          price: 3000, image: FOOD_IMAGES.pancakes },
    { name: 'Ogi & Moi Moi',       description: 'Warm corn porridge paired with steamed bean pudding',                  price: 2500, image: FOOD_IMAGES.moimoi },
    { name: 'Egg & Toast',         description: 'Scrambled or fried eggs on buttered toast with grilled tomatoes',     price: 2500, image: FOOD_IMAGES.breakfast },
  ],
  dessert: [
    { name: 'Chocolate Lava Cake',  description: 'Warm chocolate cake with molten centre, served with vanilla ice cream', price: 3500, image: FOOD_IMAGES.cake },
    { name: 'Vanilla Ice Cream',   description: 'Creamy vanilla ice cream with chocolate sauce topping',                price: 2500, image: FOOD_IMAGES.iceCream },
    { name: 'Fruit Salad',         description: 'Fresh seasonal fruits in light honey-lime syrup',                      price: 2000, image: FOOD_IMAGES.fruit },
    { name: 'Chin Chin',           description: 'Crunchy fried Nigerian biscuit snacks lightly sweetened',              price: 1500, image: FOOD_IMAGES.puffPuff },
    { name: 'Puff Puff (Sweet)',   description: 'Sweet fluffy deep-fried dough balls dusted with icing sugar',          price: 1800, image: FOOD_IMAGES.puffPuff },
  ],
  drink: [
    { name: 'Chapman',             description: 'Classic Nigerian party drink — Ribena, Fanta, Sprite, cucumber & bitters', price: 2000, image: FOOD_IMAGES.softDrink },
    { name: 'Zobo Drink',          description: 'Chilled hibiscus flower drink with ginger and pineapple',              price: 1500, image: FOOD_IMAGES.juice },
    { name: 'Fresh Orange Juice',  description: 'Freshly squeezed orange juice, served chilled',                        price: 2000, image: FOOD_IMAGES.juice },
    { name: 'Watermelon Smoothie', description: 'Blended fresh watermelon with mint and lime',                          price: 2500, image: FOOD_IMAGES.smoothie },
    { name: 'Kunu',               description: 'Chilled millet and spice drink — a traditional northern favourite',     price: 1200, image: FOOD_IMAGES.juice },
    { name: 'Bottled Water (50cl)',description: 'Chilled still mineral water',                                           price: 500,  image: FOOD_IMAGES.water },
  ],
  beverage: [
    { name: 'Chapman',             description: 'Classic Nigerian party drink with Ribena, Fanta, Sprite and bitters',  price: 2000, image: FOOD_IMAGES.softDrink },
    { name: 'Hot Coffee',          description: 'Freshly brewed arabica coffee — espresso, cappuccino or flat white',   price: 2000, image: FOOD_IMAGES.coffee },
    { name: 'Zobo Drink',          description: 'Chilled hibiscus drink with ginger and pineapple',                     price: 1500, image: FOOD_IMAGES.juice },
    { name: 'Fresh Juice',         description: 'Freshly squeezed orange or pineapple juice, served chilled',           price: 2000, image: FOOD_IMAGES.juice },
    { name: 'Green Tea',           description: 'Light and refreshing hot or iced green tea',                            price: 1500, image: FOOD_IMAGES.tea },
    { name: 'Smoothie Bowl',       description: 'Blended tropical fruits topped with granola and honey',                 price: 3000, image: FOOD_IMAGES.smoothie },
  ],
  main: [
    { name: 'Jollof Rice & Chicken', description: 'Smoky jollof rice served with peppered grilled chicken',            price: 5500, image: FOOD_IMAGES.jollofRice },
    { name: 'Pounded Yam & Egusi',  description: 'Smooth pounded yam served with rich melon seed soup',                price: 6000, image: FOOD_IMAGES.egusiSoup },
    { name: 'Eba & Okra Soup',      description: 'Cassava dumpling served with silky okra soup and assorted meat',     price: 5000, image: FOOD_IMAGES.soup },
    { name: 'Fried Rice & Fish',    description: 'Seasoned fried rice served with grilled tilapia',                    price: 6000, image: FOOD_IMAGES.friedRice },
    { name: 'Amala & Ewedu',        description: 'Yam flour swallow served with ewedu soup and beef stew',            price: 5000, image: FOOD_IMAGES.soup },
    { name: 'Semovita & Bitterleaf', description: 'Semolina swallow served with rich bitterleaf soup',                price: 5500, image: FOOD_IMAGES.egusiSoup },
  ],
  special: [
    { name: "Chef's Jollof Delight", description: "Our award-winning smoky party jollof with assorted grilled proteins", price: 8500, image: FOOD_IMAGES.jollofRice },
    { name: 'Seafood Platter',      description: 'Grilled prawns, fish and calamari with dipping sauces and plantain',  price: 12000, image: FOOD_IMAGES.grilledFish },
    { name: 'Mixed Grill Platter',  description: 'Suya, grilled chicken, fish and peppered gizzard on a sharing board', price: 11000, image: FOOD_IMAGES.suya },
    { name: 'Family Rice Pot',      description: 'Large pot of jollof rice with fried chicken and plantain for 4',      price: 15000, image: FOOD_IMAGES.jollofRice },
    { name: 'Sunday Special',       description: "Chef's rotating Sunday special — ask your waiter for today's dish",  price: 7500, image: FOOD_IMAGES.grilledMeat },
  ],
  snack: [
    { name: 'Puff Puff',           description: 'Light fluffy Nigerian fried dough balls',                              price: 1500, image: FOOD_IMAGES.puffPuff },
    { name: 'Yam Chips',           description: 'Crispy fried yam chips with peri-peri dip',                           price: 1800, image: FOOD_IMAGES.yamlChips },
    { name: 'Chin Chin',           description: 'Crunchy Nigerian fried snack biscuits',                                price: 1200, image: FOOD_IMAGES.puffPuff },
    { name: 'Spring Rolls (4 pcs)', description: 'Crispy rolls filled with seasoned chicken and vegetables',            price: 2500, image: FOOD_IMAGES.springRolls },
    { name: 'Akara',              description: 'Golden-fried bean cakes with chilli dip',                               price: 1500, image: FOOD_IMAGES.puffPuff },
  ],
  // Fallback for unrecognised categories
  _default: [
    { name: 'Jollof Rice & Chicken', description: 'Smoky jollof rice served with peppered grilled chicken',            price: 5500, image: FOOD_IMAGES.jollofRice },
    { name: 'Grilled Fish Platter',  description: 'Whole tilapia grilled with herbs and spices',                       price: 6500, image: FOOD_IMAGES.grilledFish },
    { name: 'Chicken Suya',          description: 'Spiced grilled chicken skewers with fresh onions',                  price: 3500, image: FOOD_IMAGES.suya },
    { name: 'Egusi Soup & Pounded Yam', description: 'Rich melon seed soup with smooth pounded yam',                  price: 6000, image: FOOD_IMAGES.egusiSoup },
    { name: 'Chapman',               description: 'Classic Nigerian party drink served chilled',                       price: 2000, image: FOOD_IMAGES.softDrink },
  ],
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function getItemsForCategory(categoryName) {
  const lower = categoryName.toLowerCase();
  for (const [keyword, items] of Object.entries(ITEMS_BY_KEYWORD)) {
    if (keyword !== '_default' && lower.includes(keyword)) {
      return items;
    }
  }
  return ITEMS_BY_KEYWORD._default;
}

async function api(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers ?? {}) },
  });
  if (!res.ok && res.status !== 204) {
    const body = await res.text().catch(() => '');
    throw new Error(`${options.method ?? 'GET'} ${path} → ${res.status}: ${body}`);
  }
  if (res.status === 204) return null;
  return res.json().catch(() => null);
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  // 1. Login via user-service directly
  console.log('→ Logging in…');
  const loginRes = await api('/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });
  const token = loginRes?.token ?? loginRes?.accessToken ?? loginRes?.data?.token;
  if (!token) throw new Error('Login failed — no token in response: ' + JSON.stringify(loginRes));
  console.log('✓ Logged in');

  const auth = { Authorization: `Bearer ${token}`, 'X-User-Id': 'seed-script', 'X-User-Role': 'HEAD_OFFICE_ADMIN' };

  // 2. Fetch categories from menu-service directly
  console.log('\n→ Fetching categories…');
  const categories = await api('/v1/menu/categories', { headers: auth });
  if (!Array.isArray(categories) || categories.length === 0) {
    throw new Error('No categories found. Create categories first, then re-run this script.');
  }
  console.log(`✓ Found ${categories.length} categories: ${categories.map(c => c.name).join(', ')}`);

  // 3. Fetch all existing menu items
  console.log('\n→ Fetching existing menu items…');
  let allItems = [];
  let page = 0;
  while (true) {
    const pageRes = await api(`/v1/menu/items?page=${page}&size=100`, { headers: auth });
    const content = pageRes?.content ?? pageRes;
    if (!Array.isArray(content) || content.length === 0) break;
    allItems = allItems.concat(content);
    const isLast = pageRes?.last ?? content.length < 100;
    if (isLast) break;
    page++;
  }
  console.log(`✓ Found ${allItems.length} existing items`);

  // 4. Delete all existing items
  if (allItems.length > 0) {
    console.log(`\n→ Deleting ${allItems.length} menu items…`);
    let deleted = 0;
    for (const item of allItems) {
      try {
        await api(`/v1/menu/items/${item.id}`, { method: 'DELETE', headers: auth });
        deleted++;
        process.stdout.write(`\r  Deleted ${deleted}/${allItems.length}`);
      } catch (e) {
        console.warn(`\n  ⚠ Could not delete ${item.id} (${item.name}): ${e.message}`);
      }
    }
    console.log('\n✓ All items deleted');
  }

  // 5. Create new items for each category
  console.log('\n→ Seeding new menu items…');
  let created = 0;
  for (const category of categories) {
    const items = getItemsForCategory(category.name);
    console.log(`\n  Category: "${category.name}" — creating ${items.length} items`);
    for (const item of items) {
      try {
        await api('/v1/menu/items', {
          method: 'POST',
          headers: auth,
          body: JSON.stringify({
            name:        item.name,
            description: item.description,
            categoryId:  category.id,
            basePrice:   item.price,
            imageUrl:    item.image,
          }),
        });
        created++;
        console.log(`    ✓ ${item.name}`);
      } catch (e) {
        console.warn(`    ⚠ Failed to create "${item.name}": ${e.message}`);
      }
    }
  }

  console.log(`\n✅ Done! Created ${created} menu items across ${categories.length} categories.`);
}

main().catch(err => {
  console.error('\n❌ Error:', err.message);
  process.exit(1);
});
