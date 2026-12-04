export const emptyIngredient = () => ({
  id: Date.now() + Math.random(),
  name: "",
  quantity: 0,
  unit: "کیلوگرم",
  price: 0,
});

export const defaultProducts = {
  "turkey-ham": {
    name: "ژامبون بوقلمون",
    icon: "ب",
    ingredients: [emptyIngredient()],
    packCount: 0,
    packWeight: 0,
    sellPrice: 0,
  },
  "chicken-dry-sausage": {
    name: "کالباس خشک مرغ",
    icon: "م",
    ingredients: [emptyIngredient()],
    packCount: 0,
    packWeight: 0,
    sellPrice: 0,
  },
  "german-sausage": {
    name: "سوسیس بلغاری",
    icon: "آ",
    ingredients: [emptyIngredient()],
    packCount: 0,
    packWeight: 0,
    sellPrice: 0,
  },
  "kabab-meat": {
    name: "کباب لقمه گوشت",
    icon: "گ",
    ingredients: [
      {
        id: 1,
        name: "گوشت گوساله",
        quantity: 2.5,
        unit: "کیلوگرم",
        price: 1200000,
      },
      { id: 2, name: "سویا خشک", quantity: 300, unit: "گرم", price: 600000 },
      { id: 3, name: "پیاز", quantity: 1.5, unit: "کیلوگرم", price: 180000 },
      {
        id: 4,
        name: "دنبه گوسفندی",
        quantity: 200,
        unit: "گرم",
        price: 900000,
      },
      { id: 5, name: "ادویه", quantity: 50, unit: "گرم", price: 2000000 },
    ],
    packCount: 10,
    packWeight: 400,
    sellPrice: 550000,
  },
};

export const customProductsKey = "porsichand-custom-products-v1";
export const recipesStorageKey = "porsichand-saved-recipes-v1";
export const defaultRecipesSeededKey = "porsichand-default-recipes-seeded-v1";
export const productStorageKeyPrefix = "porsichand-state-v1-";

export const productStorageKey = (id) => `${productStorageKeyPrefix}${id}`;

const starterRecipe = (id, name, baseCount, baseUnit, rows) => ({
  id,
  name,
  baseCount,
  baseUnit,
  ingredients: rows.map(([ingredientName, quantity, unit = "گرم"], index) => ({
    id: `${id}-${index + 1}`,
    name: ingredientName,
    quantity,
    unit,
    price: 0,
  })),
});

// Starter formulas are editable estimates based on common home-cooking recipes.
// Prices stay empty so users can enter current local prices.
export const defaultRecipes = [
  starterRecipe("recipe-chicken-bologna", "کالباس مرغ", 1, "کیلو", [
    ["مرغ بدون پوست و استخوان", 550], ["روغن مایع", 80], ["یخ خردشده", 100],
    ["نشاسته", 80], ["شیر خشک", 40], ["تخم‌مرغ", 1, "عدد"], ["نمک", 17],
    ["سیر", 20], ["قارچ", 70], ["هویج", 30], ["ادویه کالباس", 13],
  ]),
  starterRecipe("recipe-turkey-bologna", "کالباس بوقلمون", 1, "کیلو", [
    ["گوشت بوقلمون", 600], ["یخ خردشده", 100], ["شیر سرد", 0.08, "لیتر"],
    ["نشاسته ذرت", 60], ["روغن مایع", 50], ["تخم‌مرغ", 1, "عدد"],
    ["سیر", 15], ["نمک", 15], ["ادویه کالباس", 20], ["پسته", 25],
  ]),
  starterRecipe("recipe-mortadella", "کالباس مارتادلا", 1, "کیلو", [
    ["گوشت گوساله کم‌چرب", 580], ["چربی گوساله", 130], ["یخ خردشده", 130],
    ["نشاسته", 30], ["پسته", 30], ["آرد", 35], ["سیر", 15], ["نمک", 17],
    ["پاپریکا", 10], ["فلفل سیاه", 5], ["تخم گشنیز", 5], ["شکر", 5],
    ["جوز هندی", 3],
  ]),
  starterRecipe("recipe-beef-bologna", "کالباس گوشت", 1, "کیلو", [
    ["گوشت گوساله", 600], ["روغن مایع", 100], ["یخ خردشده", 100],
    ["نشاسته", 70], ["تخم‌مرغ", 1, "عدد"], ["شیر خشک", 30], ["آرد", 50],
    ["سیر", 15], ["نمک", 17], ["ادویه کالباس", 20],
  ]),
  starterRecipe("recipe-chicken-sausage", "سوسیس مرغ", 1, "کیلو", [
    ["گوشت مرغ", 550], ["روغن مایع", 100], ["یخ خردشده", 100],
    ["نشاسته", 60], ["پروتئین سویا", 40], ["تخم‌مرغ", 1, "عدد"],
    ["شیر خشک", 30], ["سیر", 20], ["نمک", 15], ["ادویه سوسیس", 25],
    ["فلفل دلمه‌ای", 60],
  ]),
  starterRecipe("recipe-german-sausage", "سوسیس آلمانی", 1, "کیلو", [
    ["گوشت مرغ", 550], ["روغن مایع", 100], ["یخ خردشده", 100],
    ["نشاسته", 50], ["پروتئین سویا", 50], ["تخم‌مرغ", 1, "عدد"],
    ["شیر خشک", 30], ["سیر", 20], ["نمک", 15], ["ادویه آلمانی", 20],
    ["فلفل دلمه‌ای", 65],
  ]),
  starterRecipe("recipe-bulgarian", "سوسیس بلغاری", 1, "کیلو", [
    ["گوشت گوساله", 550], ["روغن مایع", 100], ["یخ خردشده", 130],
    ["نشاسته", 80], ["پروتئین سویا", 50], ["سیر", 20], ["نمک", 18],
    ["پاپریکا", 15], ["ادویه بلغاری", 25], ["شکر", 5],
  ]),
  starterRecipe("recipe-kabab-meat", "کباب لقمه گوشت", 4, "نفر", [
    ["گوشت چرخ‌کرده مخلوط", 550], ["پیاز", 150], ["نمک", 7],
    ["فلفل سیاه", 1], ["زردچوبه", 2], ["زعفران دم‌کرده", 0.02, "لیتر"],
    ["روغن", 30], ["کره", 15],
  ]),
  starterRecipe("recipe-kabab-chicken", "کباب لقمه مرغ", 4, "نفر", [
    ["مرغ بدون پوست و استخوان", 700], ["پیاز", 150], ["جعفری", 25],
    ["فلفل دلمه‌ای", 100], ["پودر سوخاری", 45], ["کره", 30],
    ["زعفران دم‌کرده", 0.02, "لیتر"], ["نمک", 7], ["فلفل سیاه", 1],
  ]),
  starterRecipe("recipe-falafel", "فلافل", 4, "نفر", [
    ["نخود خشک", 300], ["پیاز", 120], ["سیر", 15], ["جعفری", 30],
    ["آرد نخودچی", 25], ["زیره", 3], ["تخم گشنیز", 3], ["زردچوبه", 2],
    ["فلفل سیاه", 1], ["فلفل قرمز", 1], ["نمک", 7], ["بیکینگ‌پودر", 2],
  ]),
  starterRecipe("recipe-chelo-gheymeh", "چلو قیمه", 4, "نفر", [
    ["برنج", 600], ["گوشت خورشتی", 400], ["لپه خشک", 180], ["پیاز", 200],
    ["رب گوجه‌فرنگی", 30], ["لیمو عمانی", 3, "عدد"], ["سیب‌زمینی", 300],
    ["زعفران دم‌کرده", 0.03, "لیتر"], ["روغن", 40], ["زردچوبه", 4],
    ["نمک", 8], ["فلفل سیاه", 2], ["دارچین", 1],
  ]),
  starterRecipe("recipe-chelo-ghormeh", "چلو قرمه‌سبزی", 4, "نفر", [
    ["برنج", 600], ["گوشت خورشتی", 500], ["سبزی قرمه پاک‌شده", 500],
    ["لوبیا قرمز خشک", 180], ["پیاز", 150], ["لیمو عمانی", 4, "عدد"],
    ["شنبلیله خشک", 5], ["روغن", 50], ["زردچوبه", 4], ["نمک", 8],
    ["فلفل سیاه", 2],
  ]),
  starterRecipe("recipe-zereshk-polo", "زرشک‌پلو با مرغ", 4, "نفر", [
    ["برنج", 600], ["مرغ", 1000], ["زرشک", 120], ["پیاز", 300],
    ["کره", 80], ["شکر", 25], ["زعفران دم‌کرده", 0.05, "لیتر"],
    ["زردچوبه", 4], ["نمک", 8], ["فلفل سیاه", 2], ["رب گوجه‌فرنگی", 30],
  ]),
  starterRecipe("recipe-lasagna", "لازانیا", 4, "نفر", [
    ["ورق لازانیا", 250], ["گوشت چرخ‌کرده", 400], ["قارچ", 275],
    ["پیاز", 150], ["فلفل دلمه‌ای", 120], ["رب گوجه‌فرنگی", 30],
    ["پنیر پیتزا", 350], ["شیر", 0.5, "لیتر"], ["آرد", 40], ["کره", 40],
    ["روغن", 20], ["آویشن", 2], ["نمک", 8], ["فلفل سیاه", 2],
  ]),
  starterRecipe("recipe-carrot-cake", "کیک هویج", 8, "نفر", [
    ["آرد", 240], ["هویج رنده‌شده", 250], ["شکر", 180], ["روغن", 120],
    ["تخم‌مرغ", 4, "عدد"], ["گردو", 50], ["کشمش", 50],
    ["بیکینگ‌پودر", 10], ["دارچین", 3], ["آب پرتقال", 0.05, "لیتر"],
    ["پنیر خامه‌ای", 150], ["کره", 75], ["پودر قند", 100],
  ]),
  starterRecipe("recipe-apple-cake", "کیک سیب", 8, "نفر", [
    ["آرد", 350], ["تخم‌مرغ", 4, "عدد"], ["ماست", 200], ["شکر", 220],
    ["روغن مایع", 150], ["بیکینگ‌پودر", 5], ["سیب", 600], ["گردو", 50],
    ["دارچین", 2], ["گلاب", 0.03, "لیتر"], ["وانیل", 2],
  ]),
  starterRecipe("recipe-sponge-cake", "کیک اسفنجی", 8, "نفر", [
    ["تخم‌مرغ", 5, "عدد"], ["شکر", 150], ["آرد قنادی", 150],
    ["بیکینگ‌پودر", 4], ["وانیل", 2], ["نمک", 1],
  ]),
  starterRecipe("recipe-curry-spice", "ادویه کاری", 1, "کیلو", [
    ["زردچوبه", 300], ["تخم گشنیز", 250], ["زیره سبز", 150],
    ["شنبلیله خشک", 80], ["زنجبیل", 60], ["فلفل سیاه", 60],
    ["دارچین", 30], ["هل", 20], ["فلفل قرمز", 30], ["پودر سیر", 20],
  ]),
  starterRecipe("recipe-stew-spice", "ادویه خورشتی", 1, "کیلو", [
    ["تخم گشنیز", 190], ["زردچوبه", 220], ["فلفل سیاه", 100],
    ["فلفل قرمز", 50], ["دارچین", 100], ["زیره", 150],
    ["شنبلیله خشک", 50], ["پودر لیمو عمانی", 100], ["زنجبیل", 30],
    ["هل", 10],
  ]),
  starterRecipe("recipe-sausage-spice", "ادویه کالباس", 1, "کیلو", [
    ["تخم گشنیز", 250], ["پاپریکا", 150], ["پودر سیر", 130],
    ["پودر پیاز", 100], ["فلفل سیاه", 80], ["فلفل سفید", 60],
    ["زنجبیل", 60], ["خردل", 50], ["زیره", 40], ["دارچین", 25],
    ["جوز هندی", 15], ["هل", 10], ["میخک", 10], ["فلفل قرمز", 20],
  ]),
  starterRecipe("recipe-fish-spice", "ادویه ماهی", 1, "کیلو", [
    ["تخم گشنیز", 220], ["زردچوبه", 120], ["زیره", 100], ["پاپریکا", 150],
    ["پودر سیر", 100], ["پودر پیاز", 100], ["فلفل سیاه", 60],
    ["زنجبیل", 50], ["آویشن", 40], ["فلفل قرمز", 20],
    ["پودر لیمو عمانی", 40],
  ]),
];

export const makeInitial = (product) => ({
  ingredients:
    Array.isArray(product.ingredients) && product.ingredients.length > 0
      ? product.ingredients.map((row) => ({ ...row }))
      : [emptyIngredient()],
  extras: [
    { id: "packaging", name: "بسته‌بندی", amount: 0 },
    { id: "energy", name: "آب و انرژی", amount: 0 },
    { id: "labor", name: "دستمزد", amount: 0 },
    { id: "equipment", name: "استهلاک تجهیزات", amount: 0 },
  ],
  packCount: product.packCount,
  packWeight: product.packWeight,
  sellPrice: product.sellPrice,
  commission: 0,
});

export const restoreData = (product, savedData) => {
  const initial = makeInitial(product);
  if (!savedData) return initial;
  const saved =
    typeof savedData === "string" ? JSON.parse(savedData) : savedData;
  const parsed = saved && typeof saved === "object" ? saved : {};
  const ingredients =
    Array.isArray(parsed.ingredients) && parsed.ingredients.length > 0
      ? parsed.ingredients
      : initial.ingredients;
  const extras = Array.isArray(parsed.extras)
    ? parsed.extras
    : Object.entries(parsed.extras || {}).map(([id, amount]) => ({
        id,
        name:
          {
            packaging: "بسته‌بندی",
            energy: "آب و انرژی",
            labor: "دستمزد",
            equipment: "استهلاک تجهیزات",
          }[id] || id,
        amount,
      }));
  return { ...initial, ...parsed, ingredients, extras };
};

