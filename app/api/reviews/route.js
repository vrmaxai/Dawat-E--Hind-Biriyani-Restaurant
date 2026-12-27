import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 560;          // 1 to 8 lines ke liye proper token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Dawat E- Hind Biriyani &Restaurant, Patna, Bihar)
   Tagline: Taste The Royal Flavour · Good Food - Good Mood · Always Fresh
   Verified Address: No. 09, Jogipur Canal Road, Kanti Factory Rd,
                     near Malti Hospital, Sanjay Gandhi Nagar, Nala Par,
                     Kankarbagh, Patna, Bihar 800026
   Verified Phone: +91 70504 07922 | Rating: 5.0★ (13 Reviews)
   Timings: 10:00 AM – 12:30 AM (10:30 AM on Wednesdays)
   Services: Dine-in · Takeout · Drive-through · 5km Free Home Delivery · Swiggy & Zomato
   100% Complete Menu & Profile Coverage (15+ Dish Categories):
   1. Royal Biryani & North Indian / Tandoori:
      - Royal Biryani (spiced meat & aromatic basmati rice), Tandoori Chicken,
        Dal Makhani, Lentil Dal, Bhaji, Parathas & Raita
   2. Chinese Soups (8 Varieties):
      - Clear Soup, Hot and Sour Soup, Lemon Coriander Soup, Lung Fung Soup,
        Manchow Soup, Sweet Corn Soup, Thai Ginger Soup, Tomato Basil Soup
   3. Chicken Starters & Asian Mains (28 Items):
      - Barbeque Chicken Wings, Basil-Garlic Chicken, Chicken Lollipop,
        Chicken Manchurian, Chicken Spring Roll, Kolkata Chili Chicken,
        Chili Oyster Chicken, Crispy Honey Chili Chicken (Smoked), Garlic Chicken,
        Crispy Shanghai Chicken (Smoked), Hunan Chicken, Kung Pao Chicken,
        Kunpa Chicken, Lemon Chicken Gravy, Lemon Chicken, Lemon Grass Chicken,
        Lai Mai Hai, Pad Ka-Prao Chicken, Red Chili Garlic Pepper Chicken,
        Salt & Pepper Chicken, Schezwan Chicken, Shanghai Chicken (Smoked),
        Sweet & Sour Chicken, Tai Pa Chicken (Smoked), Thai Chicken
   4. Fish Specials (8 Items):
      - Chili Fish (6/8 pcs), Fish 65, Fish in Black / Garlic Sauce,
        Fish Manchurian, Garlic Fish, Hot Garlic Fish, Lemon Coriander Fish
   5. Veg Chinese Starters (6 Items):
      - American Corn Salt & Pepper, Barbeque Paneer, Chili Paneer (Dry/Gravy),
        Crispy Chili Babycorn, Dry Chili Mushroom, Veg Manchurian (Dry/Gravy)
   6. Noodles (9 Varieties — Veg / Egg / Chicken / Mix):
      - Burnt Garlic, Chili Garlic, Garlic, Hakka, Hot Garlic, Pan Fried,
        Schezwan, Singapore & Shanghai Noodles
   7. Fried Rice (8 Varieties — Veg / Egg / Chicken / Mix):
      - Burnt Garlic, Chili Garlic, Chicken Fried Rice, Classic Fried Rice,
        Ginger Cashew Fried Rice, Hot Garlic, Schezwan & Thai Fried Rice
   8. Chopsuey:
      - American Chopsuey & Chinese Chopsuey (Veg / Egg / Chicken / Mix)
   9. Momos:
      - Chicken Momos, Chili Pan Fry Momos, Pan Fried Momos & Fry Momos
   10. Rolls:
      - Veg Roll, Paneer Roll, Calbe Roll, Egg Roll, Chicken Roll & Double Chicken Roll
   11. Royal Desserts (7 Items):
      - Firni, Gulab Jamun (Seasonal / 2 pcs), Gulab Jamun With Ice Cream,
        Badam Kheer, Shahi Tukda & Shahi Kulfi
   12. Beverages:
      - Cold Drink & Packaged Water
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Dawat E-Hind team';
const SHOP_WORD = 'biryani, North Indian and Indo-Chinese family restaurant';
const PRODUCT_WORD = 'Royal Biryani, Tandoori Chicken, Dal Makhani, Kolkata Chili Chicken, Crispy Honey Chili Chicken, Hunan/Kung Pao/Thai Chicken, Chili Fish, Fish 65, Barbeque Paneer, Chili Paneer, Manchow/Lung Fung Soup, Burnt Garlic/Hakka Noodles, Schezwan/Thai Fried Rice, Pan Fried Momos, Double Chicken/Paneer Rolls, American Chopsuey, Shahi Tukda, Firni or Shahi Kulfi';

// Complete Menu Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'biryani|royal biryani|tandoori chicken|dal makhani|paratha|raita',           w: 10, variants: [['Royal Biryani (Aromatic Rice & Tender Meat)', 5], ['Tandoori Chicken, Dal Makhani & Paratha', 4]] },
  { n: 'kolkata chili|honey chili|lollipop|bbq wings|manchurian|spring roll',        w: 10, variants: [['Kolkata Chili Chicken & Crispy Honey Chili Chicken', 5], ['Barbeque Chicken Wings & Chicken Lollipop', 4]] },
  { n: 'hunan|kung pao|thai|pad ka-prao|shanghai|lemon grass|schezwan chicken',      w: 9,  variants: [['Hunan Chicken & Kung Pao Chicken', 5], ['Crispy Shanghai & Thai / Pad Ka-Prao Chicken', 4]] },
  { n: 'fish|chili fish|fish 65|black garlic|fish manchurian|lemon coriander fish',  w: 9,  variants: [['Chili Fish & Fish 65', 5], ['Fish in Black/Garlic Sauce & Lemon Coriander Fish', 4]] },
  { n: 'paneer|bbq paneer|chili paneer|american corn|babycorn|mushroom|manchurian',  w: 9,  variants: [['Barbeque Paneer & Chili Paneer', 5], ['American Corn Salt & Pepper & Crispy Chili Babycorn', 4]] },
  { n: 'soup|manchow|lung fung|hot and sour|noodles|burnt garlic|fried rice|thai',   w: 9,  variants: [['Manchow / Lung Fung Soup & Burnt Garlic Noodles', 5], ['Ginger Cashew & Schezwan / Thai Fried Rice', 4]] },
  { n: 'momos|pan fried|rolls|double chicken roll|chopsuey|firni|shahi tukda|kulfi', w: 9,  variants: [['Chili Pan Fry Momos & Double Chicken Roll', 5], ['Shahi Tukda, Firni, Badam Kheer & Shahi Kulfi', 5]] },
];

// Dedicated Local SEO Keywords covering Kanti Factory Rd, Jogipur Canal Rd, Sanjay Gandhi Nagar, Kankarbagh & Patna
const SEO_KEYWORDS = [
  'best biryani restaurant on Kanti Factory Road Patna',
  'Dawat E Hind Biryani Patna',
  'best family restaurant in Sanjay Gandhi Nagar Patna',
  'biryani and Chinese food near Malti Hospital Patna',
  'best chicken biryani on Jogipur Canal Road Patna',
  'late night biryani and Chinese in Kankarbagh Patna',
  'Kolkata Chili Chicken and Honey Chili Chicken in Patna',
  'Chili Fish and Fish 65 in Kankarbagh Patna',
  'best momos and chicken rolls on Kanti Factory Rd Patna',
  'Burnt Garlic Noodles and Thai Fried Rice in Patna',
  'Barbeque Paneer and Chili Paneer in Sanjay Gandhi Nagar',
  'Shahi Tukda Firni and Shahi Kulfi in Patna',
  'free home delivery biryani in Kankarbagh Patna',
  'tandoori chicken and dal makhani in Patna 800026',
  'Hunan Chicken and Kung Pao Chicken in Patna Bihar',
  'top rated family restaurant near Malti Hospital Patna',
  'open till 12:30 AM restaurant in Kankarbagh Patna',
  'best Indo Chinese and biryani spot in Patna',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — 100% matched to Dawat E-Hind Patna
const TOPICS = {
  location: {
    id: 'location',
    text: 'the convenient Patna location: No. 09, Jogipur Canal Road, Kanti Factory Rd, near Malti Hospital in Sanjay Gandhi Nagar, Nala Par, Kankarbagh, Patna 800026',
    must: /patna|kanti factory|jogipur|malti hospital|sanjay gandhi nagar|kankarbagh|nala par|bihar|800026|location|road/i,
  },
  royal_biryani: {
    id: 'royal_biryani',
    text: 'signature Royal Biryani: fragrant long-grain basmati rice layered with fresh, well-spiced tender meat and royal flavour that tastes rich in every bite',
    must: /biryani|biriyani|royal|rice|aromatic|spiced|meat|tender|flavour|flavor/i,
  },
  tandoori_north_indian: {
    id: 'tandoori_north_indian',
    text: 'North Indian classics: smoky Tandoori Chicken, creamy Dal Makhani, homestyle lentil dal, bhaji, hot parathas and refreshing raita',
    must: /tandoori chicken|tandoori|dal makhani|dal|paratha|parathas|raita|bhaji/i,
  },
  classic_chicken_starters: {
    id: 'classic_chicken_starters',
    text: 'bestselling Chinese chicken starters: Kolkata Chili Chicken, Crispy Honey Chili Chicken (smoked), Barbeque Chicken Wings, Basil-Garlic Chicken, Chicken Lollipop, Chicken Manchurian and Chicken Spring Roll',
    must: /kolkata chili|honey chili|lollipop|barbeque.*wings|bbq wings|basil-garlic|chicken manchurian|spring roll|garlic chicken|chicken/i,
  },
  asian_specialty_chicken: {
    id: 'asian_specialty_chicken',
    text: 'specialty Asian chicken dishes: Hunan Chicken, Kung Pao Chicken, Crispy Shanghai Chicken (smoked), Lemon Grass Chicken, Pad Ka-Prao Chicken, Red Chili Garlic Pepper Chicken, Salt & Pepper Chicken, Schezwan Chicken, Sweet & Sour Chicken, Tai Pa Chicken and Thai Chicken',
    must: /hunan|kung pao|kunpa|shanghai|lemon grass|pad ka-prao|salt.*pepper|schezwan chicken|sweet.*sour|tai pa|thai chicken|oyster|lemon chicken/i,
  },
  fish_specials: {
    id: 'fish_specials',
    text: 'complete Fish specials: Chili Fish, Fish 65, Fish in Black/Garlic Sauce, Fish Manchurian, Garlic Fish, Hot Garlic Fish and Lemon Coriander Fish',
    must: /fish|chili fish|fish 65|black.*garlic|fish manchurian|garlic fish|lemon coriander fish/i,
  },
  veg_chinese_paneer: {
    id: 'veg_chinese_paneer',
    text: 'crispy Veg Chinese starters: Barbeque Paneer, Chili Paneer (Dry/Gravy), American Corn Salt & Pepper, Crispy Chili Babycorn, Dry Chili Mushroom and Veg Manchurian (Dry/Gravy)',
    must: /barbeque paneer|bbq paneer|chili paneer|american corn|babycorn|baby corn|chili mushroom|veg manchurian|paneer|veg/i,
  },
  chinese_soups: {
    id: 'chinese_soups',
    text: 'comforting hot soups: Manchow Soup, Hot and Sour Soup, Lung Fung Soup, Lemon Coriander Soup, Sweet Corn Soup, Thai Ginger Soup, Tomato Basil Soup and Clear Soup',
    must: /soup|manchow|hot and sour|lung fung|lemon coriander|sweet corn|thai ginger|tomato basil|clear soup/i,
  },
  noodles: {
    id: 'noodles',
    text: 'wok-tossed Noodles (Veg, Egg, Chicken & Mix): Burnt Garlic Noodles, Chili Garlic Noodles, Garlic Noodles, Hakka Noodles, Hot Garlic Noodles, Pan Fried Noodles, Schezwan Noodles, Singapore Noodles and Shanghai Noodles',
    must: /noodles|burnt garlic|chili garlic|hakka|pan fried|schezwan|singapore|shanghai/i,
  },
  fried_rice: {
    id: 'fried_rice',
    text: 'flavourful Fried Rice (Veg, Egg, Chicken & Mix): Burnt Garlic Fried Rice, Chili Garlic Fried Rice, Chicken Fried Rice, Ginger Cashew Fried Rice, Hot Garlic Fried Rice, Schezwan Fried Rice and Thai Fried Rice',
    must: /fried rice|burnt garlic|ginger cashew|schezwan|thai fried rice|rice/i,
  },
  momos: {
    id: 'momos',
    text: 'juicy Momos: Chicken Momos, Chili Pan Fry Momos, Pan Fried Momos and crispy Fry Momos served hot with spicy chutney',
    must: /momo|momos|pan fried|pan fry|fry momos|chicken momos/i,
  },
  rolls: {
    id: 'rolls',
    text: 'filling Rolls: Double Chicken Roll, Chicken Roll, Egg Roll, Paneer Roll, Calbe Roll and Veg Roll wrapped fresh for quick bites',
    must: /roll|rolls|double chicken roll|chicken roll|paneer roll|calbe roll|egg roll|veg roll/i,
  },
  chopsuey: {
    id: 'chopsuey',
    text: 'crispy American Chopsuey and Chinese Chopsuey (Veg, Egg, Chicken & Mix) with tangy, flavourful sauce',
    must: /chopsuey|chop suey|american|chinese/i,
  },
  royal_desserts: {
    id: 'royal_desserts',
    text: 'authentic royal desserts: creamy Firni, Shahi Tukda, Shahi Kulfi, Badam Kheer, warm Gulab Jamun and Gulab Jamun With Ice Cream',
    must: /firni|phirni|shahi tukda|shahi kulfi|kulfi|badam kheer|kheer|gulab jamun|dessert|sweet/i,
  },
  late_night_1230: {
    id: 'late_night_1230',
    text: 'open late till 12:30 AM: super convenient for late-night dinner and midnight biryani or Chinese cravings in Kankarbagh / Sanjay Gandhi Nagar Patna',
    must: /12:30|12:30 am|late night|midnight|late|night|timings|open/i,
  },
  free_delivery_service: {
    id: 'free_delivery_service',
    text: '5km Free Home Delivery, Swiggy & Zomato ordering, drive-through, takeout and warm attentive dine-in hospitality',
    must: /delivery|5km|5 km|free delivery|swiggy|zomato|takeout|drive-through|service|staff|hospitality/i,
  },
};

// 17 Synced Short Chips (All + 16 Dish & Service Categories covering 100% of menu & profile)
const CHIPS = {
  'All': {
    id: 'chip_all',
    text: 'overall Royal Biryani, Tandoori, Indo-Chinese starters, Fish, Veg Chinese, Soups, Noodles, Fried Rice, Momos, Rolls, Chopsuey, Royal Desserts and hospitality experience at Dawat E-Hind Patna',
    must: /biryani|biriyani|tandoori|chicken|fish|paneer|soup|noodles|fried rice|momos|roll|chopsuey|firni|shahi tukda|kulfi|gulab jamun|patna|kanti factory/i,
  },
  'Royal Biryani': {
    id: 'chip_biryani',
    text: 'aromatic Royal Biryani layered with fresh, well-spiced tender meat and long-grain basmati rice',
    must: /biryani|biriyani|royal|aromatic|rice|spiced|tender|meat/i,
    forbid: /noodles|momos|chopsuey|spring roll|babycorn|fish 65|soup/i,
    strictRule: 'Focus strictly on Royal Biryani (aromatic rice, fresh well-spiced tender meat, royal flavour). Do NOT mention noodles, momos, chopsuey, babycorn, fish, or soups.',
    personas: [
      'a biryani lover in Kankarbagh Patna who ordered Royal Biryani at Dawat E-Hind and loved the fragrant basmati rice and tender spiced meat',
      'a family dining on Kanti Factory Road thrilled by how rich and fresh the Royal Biryani tasted',
    ],
    buyerLines: [
      'You ordered their signature Royal Biryani for dinner here.',
      'You visited Dawat E-Hind specifically to try their Royal Biryani.',
    ],
    openers: [
      'start with ordering Royal Biryani at Dawat E-Hind on Kanti Factory Road Patna',
      'start with the aroma of long-grain basmati rice and tender spiced meat in their biryani',
    ],
    middleFlows: [
      'highlight the balanced royal spices, fluffy fragrant rice and juicy meat pieces that make their biryani stand out in Patna',
    ],
    seoKeywords: [
      'best biryani restaurant on Kanti Factory Road Patna',
      'best chicken biryani on Jogipur Canal Road Patna',
      'Dawat E Hind Biryani Patna',
    ],
  },
  'Tandoori & Dal Makhani': {
    id: 'chip_tandoori_north',
    text: 'smoky Tandoori Chicken, creamy Dal Makhani, lentil dal, hot parathas and refreshing raita',
    must: /tandoori|dal makhani|dal|paratha|parathas|raita|bhaji/i,
    forbid: /noodles|momos|chopsuey|kung pao|thai|fish 65|soup/i,
    strictRule: 'Focus strictly on North Indian & Tandoori classics (Tandoori Chicken, Dal Makhani, lentil dal, parathas, raita). Do NOT mention noodles, momos, chopsuey, Thai chicken, or fish.',
    personas: [
      'a North Indian foodie in Patna who loved the smoky Tandoori Chicken, creamy Dal Makhani, hot parathas and raita at Dawat E-Hind',
    ],
    buyerLines: [
      'You ordered Tandoori Chicken, Dal Makhani, hot parathas and raita with family.',
    ],
    openers: [
      'start with ordering Tandoori Chicken, Dal Makhani and hot parathas at Dawat E-Hind Patna',
    ],
    middleFlows: [
      'highlight the juicy smoky char on Tandoori Chicken paired with rich slow-cooked Dal Makhani, soft parathas and cool raita',
    ],
    seoKeywords: [
      'tandoori chicken and dal makhani in Patna 800026',
      'Dawat E Hind Biryani Patna',
      'best family restaurant in Sanjay Gandhi Nagar Patna',
    ],
  },
  'Kolkata & Honey Chili Chicken': {
    id: 'chip_classic_chicken',
    text: 'Kolkata Chili Chicken, Crispy Honey Chili Chicken (smoked), Barbeque Chicken Wings, Basil-Garlic Chicken, Chicken Lollipop, Chicken Manchurian and Chicken Spring Roll',
    must: /kolkata chili|honey chili|lollipop|barbeque.*wings|bbq wings|basil-garlic|chicken manchurian|spring roll|garlic chicken/i,
    forbid: /biryani|dal makhani|fish|momos|shahi tukda|firni|kulfi/i,
    strictRule: 'Focus strictly on classic Chinese chicken starters (Kolkata Chili Chicken, Crispy Honey Chili Chicken, Barbeque Chicken Wings, Basil-Garlic Chicken, Chicken Lollipop, Chicken Manchurian, Chicken Spring Roll). Do NOT mention biryani, dal makhani, fish, momos, or desserts.',
    personas: [
      'a group of friends in Patna ordering Kolkata Chili Chicken, Crispy Honey Chili Chicken, Barbeque Chicken Wings and Chicken Lollipop, upbeat and thrilled tone',
    ],
    buyerLines: [
      'You ordered Kolkata Chili Chicken, Crispy Honey Chili Chicken and Barbeque Chicken Wings here.',
      'You tried Chicken Lollipop, Basil-Garlic Chicken and Chicken Spring Roll with friends.',
    ],
    openers: [
      'start with ordering Kolkata Chili Chicken or Crispy Honey Chili Chicken at Dawat E-Hind',
      'start with how crispy, smoky and saucy the BBQ Chicken Wings and Chicken Lollipop tasted',
    ],
    middleFlows: [
      'highlight the authentic Kolkata Chili Chicken kick, smoky crunch of Crispy Honey Chili Chicken and juicy Barbeque Wings / Lollipop',
    ],
    seoKeywords: [
      'Kolkata Chili Chicken and Honey Chili Chicken in Patna',
      'Dawat E Hind Biryani Patna',
      'best Indo Chinese and biryani spot in Patna',
    ],
  },
  'Hunan, Kung Pao & Thai Chicken': {
    id: 'chip_asian_chicken',
    text: 'Hunan Chicken, Kung Pao Chicken, Crispy Shanghai Chicken (smoked), Lemon Grass Chicken, Pad Ka-Prao Chicken, Red Chili Garlic Pepper Chicken, Salt & Pepper Chicken, Schezwan Chicken, Sweet & Sour Chicken, Tai Pa Chicken and Thai Chicken',
    must: /hunan|kung pao|kunpa|shanghai|lemon grass|pad ka-prao|salt.*pepper|schezwan chicken|sweet.*sour|tai pa|thai chicken|oyster|lemon chicken/i,
    forbid: /biryani|dal makhani|fish|momos|shahi tukda|firni|kulfi/i,
    strictRule: 'Focus strictly on specialty Asian chicken dishes (Hunan, Kung Pao, Crispy Shanghai, Lemon Grass, Pad Ka-Prao, Chili Oyster, Salt & Pepper, Schezwan, Sweet & Sour, Tai Pa, Thai Chicken). Do NOT mention biryani, dal makhani, fish, momos, or desserts.',
    personas: [
      'an Asian-food enthusiast in Patna surprised to find authentic Hunan Chicken, Kung Pao Chicken, Pad Ka-Prao and Smoked Crispy Shanghai Chicken on Kanti Factory Road',
    ],
    buyerLines: [
      'You ordered Hunan Chicken, Kung Pao Chicken and Smoked Crispy Shanghai Chicken here.',
      'You tried Pad Ka-Prao Chicken, Lemon Grass Chicken and Thai Chicken at Dawat E-Hind.',
    ],
    openers: [
      'start with trying Hunan Chicken, Kung Pao Chicken or Thai Chicken at Dawat E-Hind Patna',
      'start with how bold and smoky the Crispy Shanghai and Pad Ka-Prao Chicken flavours were',
    ],
    middleFlows: [
      'highlight the wide Asian chicken variety from nutty Kung Pao and spicy Hunan to smoky Tai Pa / Shanghai and fragrant Lemon Grass / Thai Chicken',
    ],
    seoKeywords: [
      'Hunan Chicken and Kung Pao Chicken in Patna Bihar',
      'Dawat E Hind Biryani Patna',
      'best Indo Chinese and biryani spot in Patna',
    ],
  },
  'Chili Fish & Fish 65': {
    id: 'chip_fish',
    text: 'Chili Fish, Fish 65, Fish in Black/Garlic Sauce, Fish Manchurian, Garlic Fish, Hot Garlic Fish and Lemon Coriander Fish',
    must: /fish|chili fish|fish 65|black.*garlic|fish manchurian|garlic fish|lemon coriander fish/i,
    forbid: /biryani|dal makhani|momos|chopsuey|shahi tukda|firni|kulfi/i,
    strictRule: 'Focus strictly on Fish dishes from the menu (Chili Fish, Fish 65, Fish in Black/Garlic Sauce, Fish Manchurian, Garlic Fish, Hot Garlic Fish, Lemon Coriander Fish). Do NOT mention biryani, dal makhani, momos, chopsuey, or desserts.',
    personas: [
      'a seafood lover in Kankarbagh Patna who ordered Chili Fish, Fish 65 and Lemon Coriander Fish and loved the flaky fresh texture',
    ],
    buyerLines: [
      'You ordered Chili Fish, Fish 65 and Fish in Black/Garlic Sauce here.',
      'You tried Hot Garlic Fish, Fish Manchurian and Lemon Coriander Fish.',
    ],
    openers: [
      'start with ordering Chili Fish, Fish 65 or Lemon Coriander Fish at Dawat E-Hind Patna',
      'start with how fresh, crispy outside and tender inside the fish starters tasted',
    ],
    middleFlows: [
      'highlight the crisp spiced crust on Fish 65 and rich aromatic glaze on Chili Fish, Fish in Black/Garlic Sauce and Lemon Coriander Fish',
    ],
    seoKeywords: [
      'Chili Fish and Fish 65 in Kankarbagh Patna',
      'Dawat E Hind Biryani Patna',
      'best family restaurant in Sanjay Gandhi Nagar Patna',
    ],
  },
  'Veg Chinese & BBQ Paneer': {
    id: 'chip_veg_chinese',
    text: 'Barbeque Paneer, Chili Paneer (Dry/Gravy), American Corn Salt & Pepper, Crispy Chili Babycorn, Dry Chili Mushroom and Veg Manchurian (Dry/Gravy)',
    must: /barbeque paneer|bbq paneer|chili paneer|american corn|babycorn|baby corn|chili mushroom|veg manchurian/i,
    forbid: /chicken|mutton|fish|egg|biryani|shahi tukda|firni/i,
    strictRule: 'Focus strictly on Veg Chinese starters (Barbeque Paneer, Chili Paneer Dry/Gravy, American Corn Salt & Pepper, Crispy Chili Babycorn, Dry Chili Mushroom, Veg Manchurian). NEVER mention chicken, mutton, fish, egg, or biryani.',
    personas: [
      'a vegetarian foodie in Patna who ordered Barbeque Paneer, American Corn Salt & Pepper, Crispy Chili Babycorn and Dry Chili Mushroom at Dawat E-Hind',
    ],
    buyerLines: [
      'You ordered Barbeque Paneer, Chili Paneer and American Corn Salt & Pepper here.',
      'You tried Crispy Chili Babycorn, Dry Chili Mushroom and Veg Manchurian.',
    ],
    openers: [
      'start with ordering Barbeque Paneer, Chili Paneer or Crispy Chili Babycorn at Dawat E-Hind',
      'start with how crunchy and well-seasoned the veg starters tasted',
    ],
    middleFlows: [
      'highlight the smoky Barbeque Paneer, crispy American Corn Salt & Pepper, tender Dry Chili Mushroom and saucy Chili Paneer / Veg Manchurian',
    ],
    seoKeywords: [
      'Barbeque Paneer and Chili Paneer in Sanjay Gandhi Nagar',
      'Dawat E Hind Biryani Patna',
      'best family restaurant in Sanjay Gandhi Nagar Patna',
    ],
  },
  'Soups (Manchow & Lung Fung)': {
    id: 'chip_soups',
    text: 'Clear Soup, Hot and Sour Soup, Lemon Coriander Soup, Lung Fung Soup, Manchow Soup, Sweet Corn Soup, Thai Ginger Soup and Tomato Basil Soup',
    must: /soup|manchow|hot and sour|lung fung|lemon coriander|sweet corn|thai ginger|tomato basil|clear soup/i,
    forbid: /biryani|dal makhani|momos|roll|shahi tukda|firni|kulfi/i,
    strictRule: 'Focus strictly on their 8 Chinese & Asian Soups (Manchow, Hot and Sour, Lung Fung, Lemon Coriander, Sweet Corn, Thai Ginger, Tomato Basil, Clear Soup). Do NOT mention biryani, momos, rolls, or desserts.',
    personas: [
      'a diner in Patna who kicked off dinner with piping hot Manchow Soup, Lung Fung Soup and Thai Ginger Soup at Dawat E-Hind',
    ],
    buyerLines: [
      'You ordered Manchow Soup, Lung Fung Soup and Lemon Coriander Soup to start your meal.',
      'You tried Thai Ginger Soup, Tomato Basil Soup and Hot and Sour Soup here.',
    ],
    openers: [
      'start with ordering hot Manchow, Lung Fung or Thai Ginger Soup at Dawat E-Hind Patna',
    ],
    middleFlows: [
      'mention the comforting warmth, fresh ginger/coriander aroma and balanced seasoning across their soup menu',
    ],
    seoKeywords: [
      'biryani and Chinese food near Malti Hospital Patna',
      'Dawat E Hind Biryani Patna',
      'best Indo Chinese and biryani spot in Patna',
    ],
  },
  'Hakka & Burnt Garlic Noodles': {
    id: 'chip_noodles',
    text: 'Burnt Garlic Noodles, Chili Garlic Noodles, Garlic Noodles, Hakka Noodles, Hot Garlic Noodles, Pan Fried Noodles, Schezwan Noodles, Singapore Noodles and Shanghai Noodles',
    must: /noodles|burnt garlic|chili garlic|hakka|pan fried|schezwan|singapore|shanghai/i,
    forbid: /biryani|dal makhani|momos|shahi tukda|firni|kulfi/i,
    strictRule: 'Focus strictly on Noodles (Burnt Garlic, Chili Garlic, Garlic, Hakka, Hot Garlic, Pan Fried, Schezwan, Singapore, Shanghai Noodles). Do NOT mention biryani, dal makhani, momos, or desserts.',
    personas: [
      'a noodles fan in Patna who ordered Burnt Garlic Noodles, Pan Fried Noodles and Hakka Noodles at Dawat E-Hind',
    ],
    buyerLines: [
      'You ordered Burnt Garlic Noodles, Chili Garlic Noodles and Hakka Noodles here.',
      'You tried Pan Fried Noodles, Singapore Noodles and Schezwan Noodles.',
    ],
    openers: [
      'start with ordering Burnt Garlic Noodles or Hakka Noodles at Dawat E-Hind in Patna',
    ],
    middleFlows: [
      'highlight the smoky wok aroma, non-sticky texture and generous mix/chicken/veg toppings on Burnt Garlic, Pan Fried and Schezwan Noodles',
    ],
    seoKeywords: [
      'Burnt Garlic Noodles and Thai Fried Rice in Patna',
      'Dawat E Hind Biryani Patna',
      'best Indo Chinese and biryani spot in Patna',
    ],
  },
  'Schezwan & Thai Fried Rice': {
    id: 'chip_fried_rice',
    text: 'Burnt Garlic Fried Rice, Chili Garlic Fried Rice, Chicken Fried Rice, Ginger Cashew Fried Rice, Hot Garlic Fried Rice, Schezwan Fried Rice and Thai Fried Rice',
    must: /fried rice|burnt garlic|ginger cashew|schezwan|thai fried rice|chicken fried rice/i,
    forbid: /biryani|dal makhani|momos|shahi tukda|firni|kulfi/i,
    strictRule: 'Focus strictly on Fried Rice varieties (Burnt Garlic, Chili Garlic, Chicken, Ginger Cashew, Hot Garlic, Schezwan, Thai Fried Rice). Do NOT mention biryani, dal makhani, momos, or desserts.',
    personas: [
      'a foodie in Kankarbagh Patna who loved the aromatic Ginger Cashew Fried Rice, Thai Fried Rice and Schezwan Fried Rice at Dawat E-Hind',
    ],
    buyerLines: [
      'You ordered Ginger Cashew Fried Rice, Thai Fried Rice and Schezwan Fried Rice here.',
      'You had Burnt Garlic Fried Rice and Chicken Fried Rice at Dawat E-Hind.',
    ],
    openers: [
      'start with ordering Thai Fried Rice, Ginger Cashew or Schezwan Fried Rice at Dawat E-Hind',
    ],
    middleFlows: [
      'highlight the fluffy separate rice grains, crunchy cashews in Ginger Cashew Fried Rice and smoky wok flavours of Burnt Garlic & Thai Fried Rice',
    ],
    seoKeywords: [
      'Burnt Garlic Noodles and Thai Fried Rice in Patna',
      'Dawat E Hind Biryani Patna',
      'best Indo Chinese and biryani spot in Patna',
    ],
  },
  'Momos (Pan Fried & Fry)': {
    id: 'chip_momos',
    text: 'juicy Chicken Momos, Chili Pan Fry Momos, Pan Fried Momos and crispy Fry Momos',
    must: /momo|momos|pan fried|pan fry|fry momos|chicken momos/i,
    forbid: /biryani|dal makhani|fish|shahi tukda|firni|kulfi/i,
    strictRule: 'Focus strictly on Momos (Chicken Momos, Chili Pan Fry Momos, Pan Fried Momos, Fry Momos). Do NOT mention biryani, dal makhani, fish, or desserts.',
    personas: [
      'an evening snacker in Sanjay Gandhi Nagar Patna who loved the saucy Chili Pan Fry Momos, Pan Fried Momos and juicy Chicken Momos',
    ],
    buyerLines: [
      'You ordered Chili Pan Fry Momos, Pan Fried Momos and Chicken Momos here.',
    ],
    openers: [
      'start with grabbing Chili Pan Fry Momos or Chicken Momos at Dawat E-Hind Patna',
    ],
    middleFlows: [
      'highlight the juicy filling, crisp pan-fried glaze on Chili Pan Fry Momos and spicy dip served piping hot',
    ],
    seoKeywords: [
      'best momos and chicken rolls on Kanti Factory Rd Patna',
      'Dawat E Hind Biryani Patna',
      'late night biryani and Chinese in Kankarbagh Patna',
    ],
  },
  'Chicken & Paneer Rolls': {
    id: 'chip_rolls',
    text: 'Double Chicken Roll, Chicken Roll, Egg Roll, Paneer Roll, Calbe Roll and Veg Roll',
    must: /roll|rolls|double chicken roll|chicken roll|paneer roll|calbe roll|egg roll|veg roll/i,
    forbid: /biryani|dal makhani|fish|shahi tukda|firni|kulfi/i,
    strictRule: 'Focus strictly on Rolls (Double Chicken Roll, Chicken Roll, Egg Roll, Paneer Roll, Calbe Roll, Veg Roll). Do NOT mention biryani, dal makhani, fish, or desserts.',
    personas: [
      'a college student or late-evening foodie in Patna grabbing a loaded Double Chicken Roll, Paneer Roll or Calbe Roll on Kanti Factory Road',
    ],
    buyerLines: [
      'You ordered a Double Chicken Roll, Paneer Roll and Calbe Roll here.',
    ],
    openers: [
      'start with grabbing a loaded Double Chicken Roll or Paneer Roll at Dawat E-Hind Patna',
    ],
    middleFlows: [
      'mention the flaky paratha wrap, generous juicy stuffing and pocket-friendly filling taste of their Chicken, Paneer and Calbe Rolls',
    ],
    seoKeywords: [
      'best momos and chicken rolls on Kanti Factory Rd Patna',
      'Dawat E Hind Biryani Patna',
      'late night biryani and Chinese in Kankarbagh Patna',
    ],
  },
  'American & Chinese Chopsuey': {
    id: 'chip_chopsuey',
    text: 'crunchy American Chopsuey and Chinese Chopsuey (Veg, Egg, Chicken & Mix)',
    must: /chopsuey|chop suey|american|chinese/i,
    forbid: /biryani|dal makhani|fish|momos|shahi tukda|firni|kulfi/i,
    strictRule: 'Focus strictly on American Chopsuey and Chinese Chopsuey. Do NOT mention biryani, dal makhani, fish, momos, or desserts.',
    personas: [
      'a retro Indo-Chinese lover in Patna delighted by the crisp noodles and tangy sauce of American Chopsuey and Chinese Chopsuey at Dawat E-Hind',
    ],
    buyerLines: [
      'You ordered American Chopsuey and Chinese Chopsuey at Dawat E-Hind.',
    ],
    openers: [
      'start with trying American Chopsuey or Chinese Chopsuey at Dawat E-Hind Patna',
    ],
    middleFlows: [
      'highlight the super crisp fried noodle nest and rich sweet-tangy sauce that stayed crunchy until the last bite',
    ],
    seoKeywords: [
      'best Indo Chinese and biryani spot in Patna',
      'Dawat E Hind Biryani Patna',
    ],
  },
  'Shahi Tukda, Firni & Kulfi': {
    id: 'chip_desserts',
    text: 'royal desserts — Firni, Shahi Tukda, Shahi Kulfi, Badam Kheer, warm Gulab Jamun and Gulab Jamun With Ice Cream',
    must: /firni|phirni|shahi tukda|shahi kulfi|kulfi|badam kheer|kheer|gulab jamun|dessert|sweet/i,
    forbid: /noodles|momos|chopsuey|fish|hunan|kung pao/i,
    strictRule: 'Focus strictly on Royal Desserts (Firni, Shahi Tukda, Shahi Kulfi, Badam Kheer, Gulab Jamun, Gulab Jamun With Ice Cream). Do NOT mention noodles, momos, chopsuey, fish, or Chinese chicken.',
    personas: [
      'a sweet-toothed family diner in Patna who ended their dawat with Shahi Tukda, creamy Firni, Shahi Kulfi, Badam Kheer and Gulab Jamun with Ice Cream',
    ],
    buyerLines: [
      'You finished your dinner with Shahi Tukda, Firni and Shahi Kulfi here.',
      'You ordered Badam Kheer and Gulab Jamun With Ice Cream for dessert.',
    ],
    openers: [
      'start with finishing your meal with Shahi Tukda, Firni or Shahi Kulfi at Dawat E-Hind',
    ],
    middleFlows: [
      'highlight the rich saffron-cardamom notes in Shahi Tukda and Firni, creamy Badam Kheer and warm Gulab Jamun with Ice Cream',
    ],
    seoKeywords: [
      'Shahi Tukda Firni and Shahi Kulfi in Patna',
      'Dawat E Hind Biryani Patna',
      'best family restaurant in Sanjay Gandhi Nagar Patna',
    ],
  },
  'Late Night (Till 12:30 AM)': {
    id: 'chip_late_night',
    text: 'late-night dining and cravings open till 12:30 AM on Kanti Factory Road, Patna',
    must: /12:30|12:30 am|late night|midnight|late|night|open|timings/i,
  },
  '5km Free Delivery': {
    id: 'chip_delivery',
    text: 'convenient 5km Free Home Delivery plus Swiggy & Zomato ordering, drive-through and prompt service',
    must: /delivery|5km|5 km|free delivery|swiggy|zomato|takeout|drive-through|service/i,
  },
  'Kanti Factory Rd Patna': {
    id: 'chip_location',
    text: 'easy-to-reach family restaurant at No. 09, Jogipur Canal Road, Kanti Factory Rd, near Malti Hospital, Sanjay Gandhi Nagar, Patna',
    must: /patna|kanti factory|jogipur|malti hospital|sanjay gandhi nagar|kankarbagh|nala par|location/i,
  },
};

const ALL_TOPICS = [
  'location', 'royal_biryani', 'tandoori_north_indian', 'classic_chicken_starters',
  'asian_specialty_chicken', 'fish_specials', 'veg_chinese_paneer', 'chinese_soups',
  'noodles', 'fried_rice', 'momos', 'rolls', 'chopsuey', 'royal_desserts',
  'late_night_1230', 'free_delivery_service',
];

const SUPPORTING_TOPICS = ['location', 'late_night_1230', 'free_delivery_service'];

const PERSONAS = [
  { id: 'patna_biryani_family', cls: 'upper', text: 'a family from Kankarbagh / Sanjay Gandhi Nagar Patna dining out at Dawat E-Hind for Royal Biryani, starters and Shahi Tukda, warm and appreciative tone' },
  { id: 'late_night_foodie', cls: 'middle', text: 'a late-night foodie in Patna relieved to find fresh hot biryani, rolls and Chinese open till 12:30 AM on Kanti Factory Road' },
  { id: 'local_kanti_rd', cls: 'mass', text: 'a local resident near Malti Hospital / Jogipur Canal Road Patna, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'chinese_friends', cls: 'middle', text: 'a group of friends sharing Kolkata Chili Chicken, Crispy Honey Chili Chicken, Burnt Garlic Noodles, Chili Pan Fry Momos and Firni, lively and upbeat tone' },
  { id: 'delivery_customer', cls: 'upper', text: 'a nearby resident who used their 5km free home delivery / Swiggy / Zomato and received piping hot, neatly packed food' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense foodie, few words, says only what tasted fresh and royal' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like Royal Biryani, Chili Chicken, Fish 65, Burnt Garlic Noodles, Momos, Roll, Shahi Tukda, Firni, 12:30 AM, free delivery',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with what you ordered at Dawat E-Hind (Royal Biryani, Kolkata Chili Chicken, Hunan/Kung Pao Chicken, Fish 65, Barbeque Paneer, Burnt Garlic Noodles, Momos, Rolls or Shahi Tukda)',
  'start with visiting Dawat E-Hind near Malti Hospital on Kanti Factory Road / Jogipur Canal Road, Patna',
  'start with stopping by late at night since they stay open till 12:30 AM',
  'start with ordering via their 5km free home delivery or Swiggy/Zomato',
  'start in the middle of a thought, casually',
  'start with your plain verdict in your own words',
];

const MIDDLE_FLOWS = [
  'highlight the aromatic basmati rice and tender spiced meat in their Royal Biryani alongside smoky Tandoori Chicken and Dal Makhani',
  'mention the massive Asian & Chinese menu — Kolkata Chili Chicken, Crispy Honey Chili Chicken, Hunan/Kung Pao Chicken, Chili Fish, Fish 65 and Barbeque Paneer',
  'describe the wok-tossed Burnt Garlic / Hakka Noodles, Ginger Cashew / Thai Fried Rice, hot Manchow / Lung Fung Soup, Chili Pan Fry Momos and Double Chicken Rolls',
  'talk about ending the feast with Firni, Shahi Tukda, Shahi Kulfi or Gulab Jamun with Ice Cream, plus late-night 12:30 AM timings and 5km free home delivery',
];

const ENDINGS = [
  'end with a small heartfelt thanks to the Dawat E-Hind team',
  'end by recommending Dawat E-Hind to biryani and Chinese lovers in Kankarbagh / Patna',
  'end by saying you will definitely visit or order again soon',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You ordered Royal Biryani, Kolkata Chili Chicken and Shahi Tukda here.',
  'You tried Crispy Honey Chili Chicken, Burnt Garlic Noodles and Chili Pan Fry Momos.',
  'You had Fish 65, Barbeque Paneer, Thai Fried Rice and Firni with family.',
  'You grabbed Double Chicken Rolls and Manchow Soup late at night on Kanti Factory Road.',
];

const EXAMPLES = {
  ENGLISH: [
    'Loved the aromatic Royal Biryani and Shahi Tukda at Dawat E-Hind on Kanti Factory Road.',
    'Stopped near Malti Hospital in Sanjay Gandhi Nagar for Kolkata Chili Chicken, Burnt Garlic Noodles and Firni, super fresh and open till 12:30 AM.',
    'Visited Dawat E-Hind on Jogipur Canal Road, Kanti Factory Rd in Patna with family and was amazed by the huge menu. We ordered Royal Biryani, Crispy Honey Chili Chicken, Fish 65, Barbeque Paneer and Shahi Tukda for dessert. The meat was tender and well-spiced, rice was fragrant, service was attentive and their 5km free home delivery is a big plus in Kankarbagh.',
  ],
  HINGLISH: [
    'kanti factory road patna me royal biryani aur shahi tukda ka swad ekdum lajawab mila.',
    'malti hospital ke paas Dawat E-Hind par Kolkata Chili Chicken, Burnt Garlic Noodles aur Chili Pan Fry Momos khaya, taste fresh tha aur 12:30 AM tak khula rehta hai.',
    'sanjay gandhi nagar jogipur canal road patna me family ke saath Dawat E-Hind gaye the aur biryani ke saath Indo-Chinese ki itni variety dekh kar maza aa gaya. Humne Royal Biryani, Crispy Honey Chili Chicken, Fish 65, Barbeque Paneer aur dessert me Firni aur Shahi Kulfi try ki, sab garam aur tasty mila.',
  ],
};

/* =====================================================================
   ENGINE  (Master Length Rotation + Single-Keyword Selection + Strict Alignment)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- Master Dynamic Length System (1 to 8 Lines · Forced Tier Rotation) ---- */
const LENGTHS = [
  { w: 11, lines: 1, bucket: 'short',  min: 9,  max: 15,  rule: 'STRICTLY ONE short line (1 crisp sentence, 10 to 15 words total). Be super brief and direct.' },
  { w: 20, lines: 2, bucket: 'short',  min: 16, max: 24,  rule: 'STRICTLY TWO short lines (1 to 2 crisp sentences, 17 to 23 words total). Keep it short and punchy.' },
  { w: 15, lines: 3, bucket: 'medium', min: 26, max: 35,  rule: 'THREE lines (2 natural sentences, 27 to 34 words total).' },
  { w: 16, lines: 4, bucket: 'medium', min: 37, max: 47,  rule: 'FOUR lines (3 sentences, 38 to 46 words total).' },
  { w: 11, lines: 5, bucket: 'medium', min: 49, max: 60,  rule: 'FIVE lines (3 to 4 sentences, 50 to 59 words total).' },
  { w: 12, lines: 6, bucket: 'long',   min: 62, max: 74,  rule: 'SIX detailed lines (4 sentences, 63 to 73 words total). Share concrete details about the dishes ordered, royal flavour, freshness and service.' },
  { w: 9,  lines: 7, bucket: 'long',   min: 75, max: 88,  rule: 'SEVEN detailed lines (4 to 5 sentences, 76 to 87 words total). Tell the full dining experience on Kanti Factory Road Patna from the dishes ordered to aroma, spice balance and warm hospitality.' },
  { w: 6,  lines: 8, bucket: 'long',   min: 89, max: 105, rule: 'EIGHT rich lines (5 to 6 sentences, 90 to 103 words total). Write a thorough heartfelt dining story covering visiting Sanjay Gandhi Nagar Patna, exact biryani/Chinese/dessert items tried, freshness, late-night or delivery convenience and why you recommend Dawat E-Hind.' },
];

const SERVER_LENGTHS = [];

function chooseLength(recent, minLines = 1) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length
    ? lastEntries[lastEntries.length - 1].bucket ||
      (lastEntries[lastEntries.length - 1].lines <= 2
        ? 'short'
        : lastEntries[lastEntries.length - 1].lines <= 5
          ? 'medium'
          : 'long')
    : null;
  const recentBuckets = lastEntries.slice(-2).map(
    (r) => r.bucket || (r.lines <= 2 ? 'short' : r.lines <= 5 ? 'medium' : 'long')
  );

  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }

  if (recentBuckets.length === 2 && recentBuckets[0] !== recentBuckets[1]) {
    const thirdBucket = pool.filter((x) => !recentBuckets.includes(x.bucket));
    if (thirdBucket.length && chance(0.82)) {
      pool = thirdBucket;
    }
  }

  const freshLines = pool.filter((x) => !lastLines.includes(x.lines));
  if (freshLines.length) pool = freshLines;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Single-keyword selection only
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent, allowedList = SEO_KEYWORDS) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = allowedList.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : allowedList);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'khana', 'swad', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'dawat', 'hind', 'biryani', 'biriyani', 'restaurant', 'patna', 'bihar', 'kanti',
  'factory', 'road', 'jogipur', 'canal', 'malti', 'hospital', 'sanjay', 'gandhi',
  'nagar', 'kankarbagh', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 120-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true;
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35;
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (Menu-Locked + Length-Aware) ------------------ */
function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || 'Dawat E-Hind Biryani & Restaurant').slice(0, 120);
  const category = String(body.category || 'ROYAL BIRYANI, NORTH INDIAN & INDO-CHINESE RESTAURANT IN PATNA').slice(0, 200);
  const description = String(
    body.description ||
      '5.0-star rated family restaurant at No. 09, Jogipur Canal Road, Kanti Factory Rd, near Malti Hospital, Sanjay Gandhi Nagar, Nala Par, Kankarbagh, Patna 800026 (open 10 AM – 12:30 AM, 5km Free Home Delivery, Swiggy & Zomato), serving Royal Biryani, Tandoori Chicken, Dal Makhani, 8 Chinese Soups, 28 Asian/Chinese Chicken starters (Kolkata Chili, Crispy Honey Chili, Hunan, Kung Pao, Shanghai, Pad Ka-Prao, Thai), 8 Fish dishes (Chili Fish, Fish 65, Black/Garlic Sauce), Veg Chinese (Barbeque Paneer, Chili Paneer, American Corn, Babycorn, Mushroom), 9 Noodles, 8 Fried Rice, Momos, Rolls, Chopsuey and Royal Desserts (Firni, Shahi Tukda, Shahi Kulfi, Badam Kheer, Gulab Jamun).'
  ).slice(0, 600);
  const city = String(body.city || 'Kanti Factory Rd, Kankarbagh, Patna').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isDishChip = Boolean(activeChip && activeChip.strictRule);

  const length = chooseLength(recent, 1);
  const isShort = length.bucket === 'short';
  const isLong = length.bucket === 'long';

  const picked = !isDishChip && !isShort && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const persona = isDishChip
    ? { id: `chip_${activeChip.id}`, cls: 'middle', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);
  const extraChips = [];

  let bonusTopic = null;
  let secondBonusTopic = null;
  if (length.lines >= 4 && (isLong || chance(0.65))) {
    const bonusPool = isDishChip ? SUPPORTING_TOPICS : ALL_TOPICS;
    const recentTopics = recent.map((r) => r.topic).filter(Boolean).slice(-12);
    const freshPool = bonusPool.filter((t) => t !== primaryTopic.id && !recentTopics.includes(t));
    const candidateKey = pick(freshPool.length ? freshPool : bonusPool.filter((t) => t !== primaryTopic.id));
    if (candidateKey && TOPICS[candidateKey]) bonusTopic = TOPICS[candidateKey];

    if (isLong) {
      const secondPool = SUPPORTING_TOPICS.filter(
        (t) => t !== primaryTopic.id && (!bonusTopic || t !== bonusTopic.id)
      );
      const secondKey = pick(secondPool);
      if (secondKey && TOPICS[secondKey]) secondBonusTopic = TOPICS[secondKey];
    }
  }

  const opener = isDishChip
    ? pick(activeChip.openers)
    : chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = isDishChip
    ? pick(activeChip.middleFlows)
    : chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real diners typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isShort
    ? ''
    : isDishChip
      ? pick(activeChip.buyerLines) + ' '
      : length.lines >= 3 && chance(0.5)
        ? pick(BUYER_LINES) + ' '
        : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionStaff = false;
  const useEmoji = chance(0.08);

  const includeSeo = length.lines >= 2;
  const seo = chooseKeyword(recent, isDishChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like a Patna / Bihar foodie on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Dish/menu/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You ate at or ordered from this ${SHOP_WORD} for ${isDishChip ? activeChip.text : PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- TARGET LENGTH (CRITICAL — DO NOT IGNORE): ${length.rule} You MUST stay strictly within ${length.min} to ${length.max} words.
- Main topic: ${primaryTopic.text}.
${isDishChip ? `- STRICT MENU BOUNDARY: ${activeChip.strictRule}` : ''}
${bonusTopic ? `- Also weave in a natural mention of ${bonusTopic.text}.` : '- Keep it focused strictly on the main topic.'}
${secondBonusTopic ? `- Since this is a longer review, also naturally touch on ${secondBonusTopic.text}.` : ''}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : '- Stop immediately after the short point — no extra wrap-up sentence.'}
${includeSeo ? `- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.` : '- Keep it ultra-brief; no need to force a long keyword phrase.'}
${mentionName ? `- Mention "Dawat E-Hind" once naturally.` : '- Do not repeat the full restaurant name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionStaff ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human diner praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- MENU & LOCATION ACCURACY: Only mention dishes from Dawat E-Hind's verified menu & profile (Royal Biryani, Tandoori Chicken, Dal Makhani, Parathas, Raita, 8 Chinese Soups, 28 Asian/Chinese Chicken items, 8 Fish dishes, Veg Chinese starters, 9 Noodles, 8 Fried Rice, Momos, Rolls, Chopsuey, Royal Desserts — Firni, Shahi Tukda, Shahi Kulfi, Badam Kheer, Gulab Jamun). NEVER confuse with Sabzibagh, Langar Toli, Muhammadpur, or Swad-E-dawat. NEVER invent pizza, burger, dosa, or pasta.
- No fake facts: no other restaurant names, no exact rupee menu prices (like ₹199 or ₹210), no fake discount percentages.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName || 'Dawat E-Hind Biryani & Restaurant'} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 4) {
      review = trimToLimit(review, length.max + 2, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxPad = length.bucket === 'short' ? (strict ? 3 : 6) : (strict ? 7 : 14);
    const minFactor = length.bucket === 'long' ? (strict ? 0.82 : 0.72) : (strict ? 0.78 : 0.68);
    const maxAllowed = length.max + maxPad;
    const minAllowed = Math.max(7, Math.floor(length.min * minFactor));

    if (words > maxAllowed) return { ok: false, error: 'Review too long for target length.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short for target length.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (topic.forbid && topic.forbid.test(review)) return { ok: false, error: 'Review mentioned an unrelated dish.' };
    if (/\b(pizza|burger|dosa|pasta|sabzibagh|langar toli|muhammadpur|swad-e-dawat)\b/i.test(review)) {
      return { ok: false, error: 'Mentioned non-menu item or unrelated Patna restaurant.' };
    }
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        bucket: length.bucket,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
