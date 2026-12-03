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
export const productStorageKeyPrefix = "porsichand-state-v1-";

export const productStorageKey = (id) => `${productStorageKeyPrefix}${id}`;

export const defaultRecipes = [
  {
    id: "recipe-bulgarian",
    name: "سوسیس بلغاری",
    ingredients: [
      {
        id: 101,
        name: "گوشت گوساله",
        quantity: 1,
        unit: "کیلوگرم",
        price: 1200000,
      },
      { id: 102, name: "روغن مایع", quantity: 120, unit: "گرم", price: 150000 },
      { id: 103, name: "تخم‌مرغ", quantity: 1, unit: "عدد", price: 90000 },
      { id: 104, name: "شیر خشک", quantity: 40, unit: "گرم", price: 400000 },
      { id: 105, name: "آرد گندم", quantity: 50, unit: "گرم", price: 40000 },
      {
        id: 106,
        name: "یخ / آب پودر شده",
        quantity: 250,
        unit: "گرم",
        price: 0,
      },
      {
        id: 107,
        name: "میکس ادویه بلغاری",
        quantity: 35,
        unit: "گرم",
        price: 2000000,
      },
      { id: 108, name: "سیر تازه", quantity: 25, unit: "گرم", price: 100000 },
    ],
  },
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

