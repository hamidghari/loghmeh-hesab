import { useEffect, useMemo, useState } from "react";

const emptyIngredient = () => ({
  id: Date.now() + Math.random(),
  name: "",
  quantity: 0,
  unit: "کیلوگرم",
  price: 0,
});

const defaultProducts = {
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

const customProductsKey = "loghmeh-hesab-custom-products-v1";
const recipesStorageKey = "loghmeh-hesab-saved-recipes-v1";

const defaultRecipes = [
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

const loadCustomProducts = () => {
  try {
    return JSON.parse(localStorage.getItem(customProductsKey) || "{}");
  } catch {
    return {};
  }
};

const loadSavedRecipes = () => {
  try {
    const data = localStorage.getItem(recipesStorageKey);
    return data ? JSON.parse(data) : defaultRecipes;
  } catch {
    return defaultRecipes;
  }
};

const makeInitial = (product) => ({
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

const restoreData = (product, savedData) => {
  const initial = makeInitial(product);
  if (!savedData) return initial;
  const saved = JSON.parse(savedData);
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

const toman = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 0 });
const quantityFormat = new Intl.NumberFormat("fa-IR", {
  maximumFractionDigits: 3,
});
const number = (value) => Number(value) || 0;

// تابع کمکی برای محاسبه وزن و هزینه اقلام (شامل استاندارد تخم‌مرغ ۶۰ گرمی برای واحد عدد)
const calculateIngredientWeightAndCost = (qty, unit, price, name = "") => {
  let weightInKg = 0;
  const q = number(qty);
  const p = number(price);

  if (unit === "کیلوگرم" || unit === "لیتر") {
    weightInKg = q;
  } else if (unit === "گرم") {
    weightInKg = q / 1000;
  } else if (unit === "عدد") {
    // اگر واحد عدد است و نام یا خود کالا تخم‌مرغ است، هر عدد معادل ۶۰ گرم (۰.۰۶ کیلو) در نظر گرفته می‌شود
    const isEgg = name.includes("تخم");
    const defaultEggWeightKg = 0.06;
    weightInKg = isEgg ? q * defaultEggWeightKg : 0; // اگر عدد غیر تخم‌مرغ باشد وزن وزنی ندارد مگر تعریف شود
  }

  // محاسبه هزینه ردیف
  let rowCost = 0;
  if (unit === "گرم") {
    rowCost = (q * p) / 1000;
  } else if (unit === "کیلوگرم" || unit === "لیتر") {
    rowCost = q * p;
  } else if (unit === "عدد") {
    const isEgg = name.includes("تخم");
    rowCost = isEgg ? q * 0.06 * p : q * p; // اگر قیمت هر عدد باشد یا قیمت کیلویی تخم مرغ
  }

  return { weightInKg, rowCost };
};

function Field({ label, value, onChange, suffix, min = 0, step = 1 }) {
  return (
    <label className="field">
      <span>{label}</span>
      <div className="input-wrap">
        <input
          type="number"
          min={min}
          step={step}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <small>{suffix}</small>
      </div>
    </label>
  );
}

function App() {
  const [activeTab, setActiveTab] = useState("cost"); // "cost" | "ratio"
  const [customProducts, setCustomProducts] = useState(loadCustomProducts);
  const products = useMemo(
    () => ({ ...defaultProducts, ...customProducts }),
    [customProducts],
  );
  const [activeProduct, setActiveProduct] = useState(() => {
    const id = window.location.hash.replace(/^#product-/, "");
    return products[id] ? id : "kabab-meat";
  });
  const product = products[activeProduct];
  const storageKey = `loghmeh-hesab-state-v1-${activeProduct}`;

  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(
        `loghmeh-hesab-state-v1-${activeProduct}`,
      );
      return restoreData(products[activeProduct], saved);
    } catch {
      return makeInitial(products[activeProduct]);
    }
  });

  const [saved, setSaved] = useState(false);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [newProductName, setNewProductName] = useState("");
  const [productNameError, setProductNameError] = useState("");

  // ====== ماشین‌حساب نسبت و تناسب ======
  const [recipes, setRecipes] = useState(loadSavedRecipes);
  const [selectedRecipeId, setSelectedRecipeId] = useState(() => {
    const list = loadSavedRecipes();
    return list.length > 0 ? list[0].id : null;
  });
  const [newRecipeTitle, setNewRecipeTitle] = useState("");
  const [ratioMode, setRatioMode] = useState("calculate"); // "calculate" | "edit-recipe"

  const activeRecipe = useMemo(() => {
    return recipes.find((r) => r.id === selectedRecipeId) || null;
  }, [recipes, selectedRecipeId]);

  const [ratioAnchor, setRatioAnchor] = useState({ id: null, value: "" });
  const [ratioScaleTarget, setRatioScaleTarget] = useState(null);

  // مدال تأیید اعمال روی نوبت جاری
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [targetApplyProductKey, setTargetApplyProductKey] =
    useState(activeProduct);

  useEffect(() => {
    localStorage.setItem(recipesStorageKey, JSON.stringify(recipes));
  }, [recipes]);

  useEffect(() => {
    setRatioAnchor({ id: null, value: "" });
    setRatioScaleTarget(null);
  }, [selectedRecipeId]);

  useEffect(() => {
    localStorage.setItem(customProductsKey, JSON.stringify(customProducts));
  }, [customProducts]);

  useEffect(() => {
    const onHashChange = () => {
      const id = window.location.hash.replace(/^#product-/, "");
      const nextProduct = products[id] ? id : "kabab-meat";
      if (nextProduct === activeProduct) return;
      setActiveProduct(nextProduct);
      try {
        const savedData =
          localStorage.getItem(`loghmeh-hesab-state-v1-${nextProduct}`) ||
          (nextProduct === "kabab-meat"
            ? localStorage.getItem("loghmeh-hesab-state-v1-loghmeh")
            : null) ||
          (nextProduct.startsWith("kalbas-")
            ? localStorage.getItem("loghmeh-hesab-state-v1-kalbas")
            : null);
        setData(restoreData(products[nextProduct], savedData));
      } catch {
        setData(makeInitial(products[nextProduct]));
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [activeProduct, products]);

  const switchProduct = (id) => {
    window.location.hash = `product-${id}`;
    setActiveProduct(id);
    try {
      const savedData =
        localStorage.getItem(`loghmeh-hesab-state-v1-${id}`) ||
        (id === "kabab-meat"
          ? localStorage.getItem("loghmeh-hesab-state-v1-loghmeh")
          : null) ||
        (id.startsWith("kalbas-")
          ? localStorage.getItem("loghmeh-hesab-state-v1-kalbas")
          : null);
      setData(restoreData(products[id], savedData));
    } catch {
      setData(makeInitial(products[id]));
    }
  };

  const addProduct = (event) => {
    event.preventDefault();
    const name = newProductName.trim();
    if (!name) {
      setProductNameError("نام محصول را وارد کنید.");
      return;
    }
    if (Object.values(products).some((item) => item.name === name)) {
      setProductNameError("محصولی با این نام از قبل وجود دارد.");
      return;
    }
    const id = `custom-${Date.now()}`;
    const newProduct = {
      name,
      icon: name[0],
      ingredients: [emptyIngredient()],
      packCount: 0,
      packWeight: 0,
      sellPrice: 0,
    };
    setCustomProducts((current) => ({ ...current, [id]: newProduct }));
    setActiveProduct(id);
    window.location.hash = `product-${id}`;
    setData(makeInitial(newProduct));
    setNewProductName("");
    setProductNameError("");
    setIsAddingProduct(false);
  };

  const removeProduct = (id, item) => {
    if (!window.confirm(`محصول «${item.name}» و همه اطلاعاتش حذف شود؟`)) return;
    setCustomProducts((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
    try {
      localStorage.removeItem(`loghmeh-hesab-state-v1-${id}`);
    } catch {}
    if (activeProduct === id) switchProduct("kabab-meat");
  };

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(data));
    setSaved(true);
    const timer = setTimeout(() => setSaved(false), 1300);
    return () => clearTimeout(timer);
  }, [data, storageKey]);

  // محاسبه هزینه‌ها در تب اول با استفاده از تابع هوشمند جدید
  const calc = useMemo(() => {
    const materials = data.ingredients.reduce(
      (sum, row) =>
        sum +
        calculateIngredientWeightAndCost(
          row.quantity,
          row.unit,
          row.price,
          row.name,
        ).rowCost,
      0,
    );
    const materialWeightKg = data.ingredients.reduce(
      (sum, row) =>
        sum +
        calculateIngredientWeightAndCost(
          row.quantity,
          row.unit,
          row.price,
          row.name,
        ).weightInKg,
      0,
    );
    const extras = data.extras.reduce(
      (sum, row) => sum + number(row.amount),
      0,
    );
    const revenue = number(data.packCount) * number(data.sellPrice);
    const commission = (revenue * number(data.commission)) / 100;
    const total = materials + extras + commission;
    const remaining = revenue - total;
    const perPack = number(data.packCount) ? total / number(data.packCount) : 0;
    return {
      materials,
      materialWeightKg,
      extras,
      revenue,
      commission,
      total,
      remaining,
      perPack,
    };
  }, [data]);

  const update = (key, value) => setData((prev) => ({ ...prev, [key]: value }));

  const editIngredient = (id, key, value) =>
    setData((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((row) =>
        row.id === id
          ? {
              ...row,
              [key]: key === "name" || key === "unit" ? value : number(value),
            }
          : row,
      ),
    }));

  const addIngredient = () =>
    setData((prev) => ({
      ...prev,
      ingredients: [
        ...prev.ingredients,
        {
          id: Date.now() + Math.random(),
          name: "",
          quantity: 0,
          unit: "کیلوگرم",
          price: 0,
        },
      ],
    }));

  const removeIngredient = (id) =>
    setData((prev) => {
      const ingredients = prev.ingredients.filter((row) => row.id !== id);
      return {
        ...prev,
        ingredients: ingredients.length > 0 ? ingredients : [emptyIngredient()],
      };
    });

  const addExtra = () =>
    setData((prev) => ({
      ...prev,
      extras: [...prev.extras, { id: Date.now(), name: "", amount: 0 }],
    }));

  const editExtra = (id, key, value) =>
    setData((prev) => ({
      ...prev,
      extras: prev.extras.map((row) =>
        row.id === id
          ? { ...row, [key]: key === "amount" ? number(value) : value }
          : row,
      ),
    }));

  const removeExtra = (id) =>
    setData((prev) => ({
      ...prev,
      extras: prev.extras.filter((row) => row.id !== id),
    }));

  const reset = () => {
    if (window.confirm(`اطلاعات ${product.name} به مقادیر اولیه برگردد؟`))
      setData(makeInitial(product));
  };

  const money = (value) => `${toman.format(Math.round(value))} تومان`;

  const persianDateParts = new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(new Date());

  const reportDate = `${persianDateParts.find((part) => part.type === "day").value}-${persianDateParts.find((part) => part.type === "month").value}-${persianDateParts.find((part) => part.type === "year").value}`;

  const printReport = () => {
    const safeProductName = product.name
      .trim()
      .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "-")
      .replace(/\s+/g, "-");
    const previousTitle = document.title;
    document.title = `${safeProductName}-${reportDate}`;
    window.print();
    document.title = previousTitle;
  };

  // ====== منطق محاسبات نسبت و تناسب ======
  const baseRatioTotals = useMemo(() => {
    if (!activeRecipe) return { totalWeight: 0, totalPrice: 0 };
    return activeRecipe.ingredients.reduce(
      (totals, item) => {
        const { weightInKg, rowCost } = calculateIngredientWeightAndCost(
          item.quantity,
          item.unit,
          item.price,
          item.name,
        );
        totals.totalWeight += weightInKg;
        totals.totalPrice += rowCost;
        return totals;
      },
      { totalWeight: 0, totalPrice: 0 },
    );
  }, [activeRecipe]);

  const allRecipePricesEntered = useMemo(() => {
    const pricedIngredients = activeRecipe?.ingredients.filter(
      (item) => number(item.quantity) > 0,
    );
    return Boolean(
      pricedIngredients?.length &&
      pricedIngredients.every(
        (item) => item.priceEntered || number(item.price) > 0,
      ),
    );
  }, [activeRecipe]);

  const ratioFactor = useMemo(() => {
    if (ratioScaleTarget?.type === "weight") {
      if (ratioScaleTarget.value === "" || baseRatioTotals.totalWeight <= 0)
        return 1;
      return number(ratioScaleTarget.value) / baseRatioTotals.totalWeight;
    }
    if (ratioScaleTarget?.type === "price") {
      if (
        ratioScaleTarget.value === "" ||
        !allRecipePricesEntered ||
        baseRatioTotals.totalPrice <= 0
      ) {
        return 1;
      }
      return number(ratioScaleTarget.value) / baseRatioTotals.totalPrice;
    }
    if (ratioScaleTarget?.type !== "ingredient") return 1;
    if (!activeRecipe || !ratioAnchor.id || ratioAnchor.value === "") return 1;
    const targetItem = activeRecipe.ingredients.find(
      (item) => item.id === ratioAnchor.id,
    );
    if (!targetItem || number(targetItem.quantity) === 0) return 1;
    const inputVal = number(ratioAnchor.value);
    return inputVal / number(targetItem.quantity);
  }, [
    activeRecipe,
    allRecipePricesEntered,
    baseRatioTotals,
    ratioAnchor,
    ratioScaleTarget,
  ]);

  const calculatedRatioIngredients = useMemo(() => {
    if (!activeRecipe) return [];
    return activeRecipe.ingredients.map((item) => {
      const isAnchor =
        ratioScaleTarget?.type === "ingredient" && item.id === ratioAnchor.id;
      const baseQty = number(item.quantity);
      const computedQty =
        isAnchor && ratioAnchor.value !== ""
          ? number(ratioAnchor.value)
          : Number((baseQty * ratioFactor).toFixed(3));

      const itemPrice = number(item.price);
      const { weightInKg, rowCost } = calculateIngredientWeightAndCost(
        computedQty,
        item.unit,
        itemPrice,
        item.name,
      );

      return {
        ...item,
        calculatedQuantity: computedQty,
        weightInKg,
        rowCost,
      };
    });
  }, [activeRecipe, ratioFactor, ratioAnchor, ratioScaleTarget]);

  // مجموع وزن و قیمت کل مواد در ماشین‌حساب تناسب
  const ratioTotals = useMemo(() => {
    let totalWeight = 0;
    let totalPrice = 0;
    calculatedRatioIngredients.forEach((item) => {
      totalWeight += item.weightInKg;
      totalPrice += item.rowCost;
    });
    return { totalWeight, totalPrice };
  }, [calculatedRatioIngredients]);

  const updateRecipeBaseItem = (ingId, field, val) => {
    setRecipes((prev) =>
      prev.map((r) =>
        r.id === selectedRecipeId
          ? {
              ...r,
              ingredients: r.ingredients.map((ing) => {
                if (ing.id !== ingId) return ing;

                const isEgg = (field === "name" ? val : ing.name).includes(
                  "تخم",
                );
                const nextUnit = field === "unit" ? val : ing.unit;
                if (
                  field === "quantity" &&
                  isEgg &&
                  nextUnit === "عدد" &&
                  val !== "" &&
                  !Number.isInteger(Number(val))
                ) {
                  return ing;
                }

                const updated = {
                  ...ing,
                  [field]:
                    field === "quantity" || field === "price"
                      ? number(val)
                      : val,
                };
                if (field === "price") updated.priceEntered = val !== "";
                if (
                  isEgg &&
                  nextUnit === "عدد" &&
                  (field === "unit" || field === "name")
                ) {
                  updated.quantity = Math.ceil(number(ing.quantity));
                }
                return updated;
              }),
            }
          : r,
      ),
    );
  };

  const addRecipeBaseItem = () => {
    setRecipes((prev) =>
      prev.map((r) =>
        r.id === selectedRecipeId
          ? {
              ...r,
              ingredients: [
                ...r.ingredients,
                {
                  id: Date.now() + Math.random(),
                  name: "",
                  quantity: 0,
                  unit: "کیلوگرم",
                  price: 0,
                },
              ],
            }
          : r,
      ),
    );
  };

  const removeRecipeBaseItem = (ingId) => {
    setRecipes((prev) =>
      prev.map((r) =>
        r.id === selectedRecipeId
          ? {
              ...r,
              ingredients: r.ingredients.filter((ing) => ing.id !== ingId),
            }
          : r,
      ),
    );
  };

  const createNewRecipe = (e) => {
    e.preventDefault();
    const name = newRecipeTitle.trim();
    if (!name) return;
    const newRec = {
      id: `recipe-${Date.now()}`,
      name,
      ingredients: [
        {
          id: Date.now(),
          name: "گوشت",
          quantity: 1,
          unit: "کیلوگرم",
          price: 0,
        },
      ],
    };
    setRecipes((prev) => [...prev, newRec]);
    setSelectedRecipeId(newRec.id);
    setNewRecipeTitle("");
    setRatioMode("edit-recipe");
  };

  const deleteCurrentRecipe = () => {
    if (!activeRecipe) return;
    if (
      !window.confirm(
        `آیا از حذف دستور ثبت‌شده «${activeRecipe.name}» مطمئن هستید؟`,
      )
    )
      return;
    const remaining = recipes.filter((r) => r.id !== activeRecipe.id);
    setRecipes(remaining);
    setSelectedRecipeId(remaining.length > 0 ? remaining[0].id : null);
  };

  // تأیید نهایی اعمال مقادیر تناسب روی محصول انتخابی
  const confirmApplyToProduct = () => {
    const targetProductObj = products[targetApplyProductKey];
    if (!targetProductObj || !calculatedRatioIngredients.length) return;

    if (
      !window.confirm(
        `آیا مایلید این مقادیر محاسبه‌شده به عنوان مواد اولیه محصول «${targetProductObj.name}» جایگزین شوند؟`,
      )
    )
      return;

    const newIngredients = calculatedRatioIngredients.map((item) => {
      // پیدا کردن اطلاعات قبلی در محصول هدف جهت حفظ قیمت اگر موجود بود
      const savedStateData = JSON.parse(
        localStorage.getItem(
          `loghmeh-hesab-state-v1-${targetApplyProductKey}`,
        ) || "{}",
      );
      const existingList =
        savedStateData.ingredients || targetProductObj.ingredients || [];
      const prevMatched = existingList.find((p) => p.name === item.name);

      return {
        id: Date.now() + Math.random(),
        name: item.name,
        quantity: item.calculatedQuantity,
        unit: item.unit,
        price: prevMatched ? prevMatched.price : number(item.price),
      };
    });

    // به‌روزرسانی لوکال استوریج و state مربوط به محصول هدف
    const targetStorageKey = `loghmeh-hesab-state-v1-${targetApplyProductKey}`;
    const targetCurrentData = restoreData(
      targetProductObj,
      localStorage.getItem(targetStorageKey),
    );
    const updatedTargetData = {
      ...targetCurrentData,
      ingredients: newIngredients,
    };

    localStorage.setItem(targetStorageKey, JSON.stringify(updatedTargetData));

    // اگر محصول هدف همین محصول فعال است، state را هم آپدیت کن
    if (targetApplyProductKey === activeProduct) {
      setData(updatedTargetData);
    } else {
      switchProduct(targetApplyProductKey);
    }

    setShowApplyModal(false);
    setActiveTab("cost");
  };

  return (
    <main className="app-shell">
      {/* گزارش پرینت */}
      <section className="print-report" aria-label="گزارش تولید">
        <header className="report-header">
          <div>
            <p>گزارش بهای تمام‌شده</p>
            <h1>{product.name}</h1>
          </div>
          <div className="report-meta">
            <span>تاریخ گزارش: {reportDate}</span>
            <span>تعداد نوبت: {toman.format(number(data.packCount))} بسته</span>
            <span>
              وزن هر بسته: {toman.format(number(data.packWeight))} گرم
            </span>
            <span>قیمت فروش هر بسته: {money(data.sellPrice)}</span>
            <span>
              پورسانت بازاریاب: {quantityFormat.format(number(data.commission))}
              ٪
            </span>
          </div>
        </header>
        <div className="report-layout">
          <section className="report-section report-materials">
            <h2>مواد اولیه</h2>
            <table>
              <thead>
                <tr>
                  <th>ردیف</th>
                  <th>نام ماده</th>
                  <th>مقدار</th>
                  <th>واحد</th>
                  <th>قیمت هر کیلو</th>
                  <th>هزینه ردیف</th>
                </tr>
              </thead>
              <tbody>
                {data.ingredients.length ? (
                  data.ingredients.map((row, index) => (
                    <tr key={row.id}>
                      <td>{toman.format(index + 1)}</td>
                      <td>{row.name || "—"}</td>
                      <td>{quantityFormat.format(number(row.quantity))}</td>
                      <td>{row.unit}</td>
                      <td>{money(row.price)}</td>
                      <td>
                        {money(
                          calculateIngredientWeightAndCost(
                            row.quantity,
                            row.unit,
                            row.price,
                            row.name,
                          ).rowCost,
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6">مادهٔ اولیه‌ای ثبت نشده است.</td>
                  </tr>
                )}
              </tbody>
            </table>
            <p className="report-subtotal">
              جمع هزینهٔ مواد: <strong>{money(calc.materials)}</strong>
            </p>
          </section>
          <div className="report-side">
            <section className="report-section">
              <h2>هزینه‌های دیگر</h2>
              <table>
                <thead>
                  <tr>
                    <th>عنوان هزینه</th>
                    <th>مبلغ</th>
                  </tr>
                </thead>
                <tbody>
                  {data.extras.length ? (
                    data.extras.map((extra) => (
                      <tr key={extra.id}>
                        <td>{extra.name || "هزینهٔ بدون عنوان"}</td>
                        <td>{money(extra.amount)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="2">هزینهٔ دیگری ثبت نشده است.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </section>
            <section className="report-section report-summary">
              <h2>خلاصهٔ این نوبت</h2>
              <dl>
                <div>
                  <dt>هزینه مواد اولیه</dt>
                  <dd>{money(calc.materials)}</dd>
                </div>
                <div>
                  <dt>سایر هزینه‌ها</dt>
                  <dd>{money(calc.extras)}</dd>
                </div>
                <div>
                  <dt>پورسانت بازاریاب</dt>
                  <dd>{money(calc.commission)}</dd>
                </div>
                <div className="report-total">
                  <dt>کل هزینه‌های محاسبه‌شده</dt>
                  <dd>{money(calc.total)}</dd>
                </div>
                <div>
                  <dt>وزن کل تولید</dt>
                  <dd>
                    {toman.format(
                      number(data.packCount) * number(data.packWeight),
                    )}{" "}
                    گرم
                  </dd>
                </div>
                <div>
                  <dt>وزن هر بسته</dt>
                  <dd>{toman.format(number(data.packWeight))} گرم</dd>
                </div>
                <div>
                  <dt>هزینه تمام‌شده هر بسته</dt>
                  <dd>{money(calc.perPack)}</dd>
                </div>
                <div>
                  <dt>قیمت فروش هر بسته</dt>
                  <dd>{money(data.sellPrice)}</dd>
                </div>
                <div>
                  <dt>کل فروش این نوبت</dt>
                  <dd>{money(calc.revenue)}</dd>
                </div>
                <div className="report-profit">
                  <dt>سود باقیمانده</dt>
                  <dd>{money(calc.remaining)}</dd>
                </div>
              </dl>
            </section>
          </div>
        </div>
        <footer className="report-footer">
          همهٔ مبالغ به تومان هستند. سود باقیمانده بر پایهٔ هزینه‌های واردشده
          محاسبه شده است.
        </footer>
      </section>

      {/* هدر بالایی */}
      <header className="topbar">
        <a className="brand" href="#top" aria-label="لقمه‌حساب، خانه">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false">
              <path d="M10 6.5a2 2 0 0 1 4 0v1" />
              <path d="M4.5 15a7.5 7.5 0 0 1 15 0h-15Z" />
              <path d="M3 17h18l-1.5 2H4.5L3 17Z" />
            </svg>
          </span>
          <span>
            لقمه‌حساب<small>حساب‌وکتابِ تولید</small>
          </span>
        </a>

        <div className="module-tabs">
          <button
            className={`module-tab ${activeTab === "cost" ? "active" : ""}`}
            onClick={() => setActiveTab("cost")}
          >
            💰 بهای تمام‌شده
          </button>
          <button
            className={`module-tab ${activeTab === "ratio" ? "active" : ""}`}
            onClick={() => setActiveTab("ratio")}
          >
            ⚖️ ماشین‌حساب تناسب دستور
          </button>
        </div>

        <div className="top-actions">
          <span className="save-state">
            <i className={saved ? "dot active" : "dot"} />
            {saved ? "ذخیره شد" : "ذخیره خودکار"}
          </span>
          {activeTab === "cost" && (
            <button className="reset-button" onClick={reset}>
              <span aria-hidden="true">↺</span> بازنشانی
            </button>
          )}
        </div>
      </header>

      {/* تب اول: بهای تمام شده */}
      {activeTab === "cost" && (
        <>
          <div className="product-nav-container">
            <nav className="product-nav" aria-label="انتخاب محصول">
              {Object.entries(products).map(([id, item]) => {
                const tabClass = `product-tab ${id.startsWith("kabab-") ? "kabab-tab" : id.startsWith("kalbas-") ? "kalbas-tab" : id === "falafel" ? "falafel-tab" : "custom-tab"} ${activeProduct === id ? "active" : ""}`;
                return (
                  <button
                    key={id}
                    className={tabClass}
                    onClick={() => switchProduct(id)}
                    aria-current={activeProduct === id ? "page" : undefined}
                  >
                    {item.name}
                  </button>
                );
              })}
              {isAddingProduct ? (
                <form className="product-create-form" onSubmit={addProduct}>
                  <input
                    autoFocus
                    aria-label="نام محصول جدید"
                    value={newProductName}
                    onChange={(event) => {
                      setNewProductName(event.target.value);
                      setProductNameError("");
                    }}
                    placeholder="نام محصول"
                  />
                  <button type="submit" className="create-product-button">
                    افزودن
                  </button>
                  <button
                    type="button"
                    className="cancel-product-button"
                    aria-label="لغو"
                    onClick={() => {
                      setIsAddingProduct(false);
                      setProductNameError("");
                    }}
                  >
                    ×
                  </button>
                  {productNameError && (
                    <small className="product-name-error">
                      {productNameError}
                    </small>
                  )}
                </form>
              ) : (
                <button
                  className="add-product-tab"
                  onClick={() => setIsAddingProduct(true)}
                >
                  <span aria-hidden="true">＋</span> افزودن محصول
                </button>
              )}
            </nav>
          </div>

          <div id="top" className="page-heading">
            <div>
              <p className="eyebrow">مدیریت هزینه تولید</p>
              <div className="product-title-row">
                <h1>بهای تمام‌شده {product.name}</h1>
                {activeProduct.startsWith("custom-") && (
                  <button
                    className="delete-current-product"
                    onClick={() => removeProduct(activeProduct, product)}
                  >
                    حذف محصول
                  </button>
                )}
              </div>
              <p className="intro">
                مواد اولیه و هزینه‌ها را وارد کنید تا تصویر روشنی از هر نوبت
                تولید داشته باشید.
              </p>
            </div>
            <div className="batch-tag">
              <span className="batch-icon">▦</span>
              <span>
                محاسبه این نوبت تولید
                <small>{toman.format(number(data.packCount))} بسته</small>
              </span>
            </div>
          </div>

          <div className="workspace">
            <div className="main-column">
              <section className="panel ingredients-panel">
                <div className="section-heading">
                  <div>
                    <span className="step">۰۱</span>
                    <div>
                      <h2>مواد اولیه</h2>
                      <p>
                        قیمت مواد بر اساس کیلوگرم، لیتر یا واحد وارد می‌شود.
                      </p>
                    </div>
                  </div>
                  <button className="add-button" onClick={addIngredient}>
                    <span>＋</span> افزودن ماده
                  </button>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>نام ماده</th>
                        <th>مقدار</th>
                        <th>واحد</th>
                        <th>قیمت هر واحد/کیلو</th>
                        <th>هزینه ردیف</th>
                        <th>
                          <span className="sr-only">حذف</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.ingredients.map((row) => (
                        <tr key={row.id}>
                          <td>
                            <input
                              className="name-input"
                              aria-label="نام ماده"
                              value={row.name}
                              onChange={(e) =>
                                editIngredient(row.id, "name", e.target.value)
                              }
                              placeholder="مثلاً گوشت"
                            />
                          </td>
                          <td>
                            <input
                              className="table-input"
                              aria-label="مقدار"
                              type="number"
                              min="0"
                              step="any"
                              value={row.quantity}
                              onChange={(e) =>
                                editIngredient(
                                  row.id,
                                  "quantity",
                                  e.target.value,
                                )
                              }
                            />
                          </td>
                          <td>
                            <select
                              aria-label="واحد مقدار"
                              value={row.unit}
                              onChange={(e) =>
                                editIngredient(row.id, "unit", e.target.value)
                              }
                            >
                              <option>کیلوگرم</option>
                              <option>گرم</option>
                              <option>لیتر</option>
                              <option>عدد</option>
                            </select>
                          </td>
                          <td>
                            <input
                              className="table-input price-input"
                              aria-label="قیمت واحد به تومان"
                              type="number"
                              min="0"
                              value={row.price}
                              onChange={(e) =>
                                editIngredient(row.id, "price", e.target.value)
                              }
                            />
                          </td>
                          <td className="row-cost">
                            {money(
                              calculateIngredientWeightAndCost(
                                row.quantity,
                                row.unit,
                                row.price,
                                row.name,
                              ).rowCost,
                            )}
                          </td>
                          <td>
                            <button
                              className="icon-button"
                              aria-label={`حذف ${row.name || "ماده"}`}
                              title="حذف ماده"
                              onClick={() => removeIngredient(row.id)}
                            >
                              ×
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="materials-total">
                  <span>جمع هزینه مواد اولیه</span>
                  <strong>{money(calc.materials)}</strong>
                </div>
                <div className="materials-total materials-weight">
                  <span>وزن کل مواد اولیه</span>
                  <strong>
                    {quantityFormat.format(calc.materialWeightKg * 1000)} گرم
                  </strong>
                </div>
              </section>

              <section className="panel">
                <div className="section-heading">
                  <div>
                    <span className="step">۰۲</span>
                    <div>
                      <h2>هزینه‌های دیگر</h2>
                      <p>
                        هزینه‌های این نوبت را وارد کنید و در صورت نیاز ردیف تازه
                        بسازید.
                      </p>
                    </div>
                  </div>
                  <button className="add-button" onClick={addExtra}>
                    <span>＋</span> افزودن هزینه
                  </button>
                </div>
                <div className="extra-list">
                  {data.extras.map((extra) => (
                    <div className="extra-row" key={extra.id}>
                      <label className="extra-name-field">
                        <span className="sr-only">عنوان هزینه</span>
                        <input
                          value={extra.name}
                          onChange={(event) =>
                            editExtra(extra.id, "name", event.target.value)
                          }
                          placeholder="مثلاً حمل‌ونقل"
                        />
                      </label>
                      <label className="field">
                        <span>مبلغ</span>
                        <div className="input-wrap">
                          <input
                            type="number"
                            min="0"
                            value={extra.amount}
                            onChange={(event) =>
                              editExtra(extra.id, "amount", event.target.value)
                            }
                          />
                          <small>تومان</small>
                        </div>
                      </label>
                      <button
                        className="icon-button extra-remove"
                        aria-label={`حذف هزینه ${extra.name || "جدید"}`}
                        title="حذف هزینه"
                        onClick={() => removeExtra(extra.id)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              <section className="panel">
                <div className="section-heading">
                  <div>
                    <span className="step">۰۳</span>
                    <div>
                      <h2>مشخصات فروش</h2>
                      <p>تعداد تولید، وزن هر بسته و قیمت فروش را تنظیم کنید.</p>
                    </div>
                  </div>
                </div>
                <div className="form-grid sales-grid">
                  <Field
                    label="تعداد بسته تولید"
                    value={data.packCount}
                    suffix="بسته"
                    step="1"
                    onChange={(v) => update("packCount", number(v))}
                  />
                  <Field
                    label="وزن هر بسته"
                    value={data.packWeight}
                    suffix="گرم"
                    onChange={(v) => update("packWeight", number(v))}
                  />
                  <Field
                    label="قیمت فروش هر بسته"
                    value={data.sellPrice}
                    suffix="تومان"
                    onChange={(v) => update("sellPrice", number(v))}
                  />
                  <Field
                    label="پورسانت بازاریاب"
                    value={data.commission}
                    suffix="٪"
                    step="0.1"
                    onChange={(v) => update("commission", number(v))}
                  />
                </div>
              </section>
            </div>

            <aside className="summary-panel">
              <div className="summary-head">
                <span className="summary-icon">↗</span>
                <div>
                  <p>خلاصه این نوبت</p>
                  <small>ارقام به تومان</small>
                </div>
              </div>
              <button className="report-button" onClick={printReport}>
                <span aria-hidden="true">▤</span> دریافت گزارش PDF
              </button>
              <div className="summary-lines">
                <div>
                  <span>هزینه مواد اولیه</span>
                  <strong>{money(calc.materials)}</strong>
                </div>
                <div>
                  <span>سایر هزینه‌های واردشده</span>
                  <strong>{money(calc.extras)}</strong>
                </div>
                <div>
                  <span>پورسانت بازاریاب</span>
                  <strong>{money(calc.commission)}</strong>
                </div>
                <div className="summary-divider">
                  <span>کل هزینه‌های محاسبه‌شده</span>
                  <strong>{money(calc.total)}</strong>
                </div>
                <div>
                  <span>هزینه تمام‌شده هر بسته</span>
                  <strong>{money(calc.perPack)}</strong>
                </div>
                <div>
                  <span>درآمد فروش این نوبت</span>
                  <strong>{money(calc.revenue)}</strong>
                </div>
              </div>
              <div
                className={`remaining ${calc.remaining < 0 ? "negative" : ""}`}
              >
                <span>سود باقی‌مانده پس از هزینه‌های واردشده</span>
                <strong>{money(calc.remaining)}</strong>
                <small>
                  هزینه‌هایی که وارد نشده‌اند در این محاسبه لحاظ نمی‌شوند؛ این
                  مبلغ الزاماً سود خالص نیست.
                </small>
              </div>
              <div className="batch-note">
                <span>▤</span>
                <p>
                  وزن کل تولید
                  <small>
                    {toman.format(
                      number(data.packCount) * number(data.packWeight),
                    )}{" "}
                    گرم
                  </small>
                </p>
              </div>
            </aside>
          </div>
        </>
      )}

      {/* تب دوم: ماشین‌حساب نسبت و تناسب فرمولاسیون */}
      {activeTab === "ratio" && (
        <div className="ratio-calculator-module">
          <div className="page-heading">
            <div>
              <p className="eyebrow">ابزار فرمولاسیون و مقیاس‌پذیری</p>
              <h1>ماشین‌حساب نسبت و تناسب دستورات</h1>
              <p className="intro">
                با تغییر مقدار یک ماده یا وزن کل، بقیه مواد متناسب محاسبه
                می‌شوند؛ برای هدف هزینه، قیمت همه مواد را وارد کنید.
              </p>
            </div>

            <div className="ratio-actions-top">
              <button
                className={`tab-btn-pill ${ratioMode === "calculate" ? "active" : ""}`}
                onClick={() => setRatioMode("calculate")}
              >
                ⚖️ حالت محاسبه تناسب
              </button>
              <button
                className={`tab-btn-pill ${ratioMode === "edit-recipe" ? "active" : ""}`}
                onClick={() => setRatioMode("edit-recipe")}
              >
                ✏️ ویرایش دستور پایه
              </button>
            </div>
          </div>

          <div className="recipe-bar">
            <div className="recipe-tabs">
              {recipes.map((r) => (
                <button
                  key={r.id}
                  className={`recipe-chip ${selectedRecipeId === r.id ? "active" : ""}`}
                  onClick={() => setSelectedRecipeId(r.id)}
                >
                  📖 {r.name}
                </button>
              ))}
            </div>

            <form onSubmit={createNewRecipe} className="new-recipe-form">
              <input
                type="text"
                placeholder="نام دستور جدید..."
                value={newRecipeTitle}
                onChange={(e) => setNewRecipeTitle(e.target.value)}
              />
              <button type="submit" className="add-button">
                ＋ ثبت دستور جدید
              </button>
            </form>
          </div>

          {activeRecipe ? (
            <div className="ratio-workspace">
              <section className="panel">
                <div className="section-heading">
                  <div>
                    <div className="ratio-title-copy">
                      <h2>
                        <span className="ratio-product-title">
                          {activeRecipe.name}
                        </span>{" "}
                        {ratioMode === "calculate"
                          ? "— محاسبه مقادیر جدید و هزینه"
                          : "— تعریف نسبت پایه و قیمت"}
                      </h2>
                      <p>
                        {ratioMode === "calculate"
                          ? "مقدار یک ماده یا وزن کل را وارد کنید؛ برای محاسبه بر اساس بودجه، قیمت همه مواد لازم است."
                          : "مقادیر و قیمت‌های استاندارد این دستور را تنظیم کنید."}
                      </p>
                      {/* <span className="step ratio-mode-label">
                        {ratioMode === "calculate"
                          ? "محاسبه تناسب"
                          : "دستور پایه"}
                      </span> */}
                    </div>
                  </div>

                  <div className="ratio-panel-actions">
                    {ratioMode === "calculate" && (
                      <button
                        className="apply-batch-btn"
                        onClick={() => setShowApplyModal(true)}
                      >
                        ✓ اعمال روی نوبت جاری تولید
                      </button>
                    )}
                    {ratioMode === "edit-recipe" && (
                      <>
                        <button
                          className="add-button"
                          onClick={addRecipeBaseItem}
                        >
                          ＋ افزودن ماده
                        </button>
                        <button
                          className="delete-current-product"
                          onClick={deleteCurrentRecipe}
                        >
                          حذف این دستور
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="table-wrap">
                  <table className="ratio-table">
                    <thead>
                      <tr>
                        <th>نام ماده اولیه</th>
                        {ratioMode === "calculate" ? (
                          <>
                            <th className="highlight-th">مقدار جدید شما</th>
                            <th>مقدار پایه</th>
                          </>
                        ) : (
                          <>
                            <th>مقدار پایه</th>
                            <th>واحد</th>
                          </>
                        )}
                        <th>قیمت هر واحد/کیلو (اختیاری)</th>
                        {ratioMode === "edit-recipe" && <th>عملیات</th>}
                        <th>هزینه ردیف</th>
                      </tr>
                    </thead>
                    <tbody>
                      {calculatedRatioIngredients.map((item) => (
                        <tr
                          key={item.id}
                          className={
                            ratioScaleTarget?.type === "ingredient" &&
                            ratioAnchor.id === item.id
                              ? "anchor-active-row"
                              : ""
                          }
                        >
                          <td>
                            {ratioMode === "edit-recipe" ? (
                              <input
                                className="name-input"
                                value={item.name}
                                onChange={(e) =>
                                  updateRecipeBaseItem(
                                    item.id,
                                    "name",
                                    e.target.value,
                                  )
                                }
                                placeholder="نام ماده"
                              />
                            ) : (
                              <strong>{item.name || "—"}</strong>
                            )}
                          </td>

                          {ratioMode === "calculate" && (
                            <td>
                              <div className="ratio-input-box">
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  placeholder="مقدار جدید..."
                                  value={
                                    ratioScaleTarget?.type === "ingredient" &&
                                    ratioAnchor.id === item.id
                                      ? ratioAnchor.value
                                      : item.calculatedQuantity || ""
                                  }
                                  onChange={(e) => {
                                    setRatioScaleTarget({
                                      type: "ingredient",
                                      value: "",
                                    });
                                    setRatioAnchor({
                                      id: item.id,
                                      value: e.target.value,
                                    });
                                  }}
                                />
                                <span className="unit-label">{item.unit}</span>
                              </div>
                              {((ratioScaleTarget?.type === "ingredient" &&
                                ratioAnchor.id != null &&
                                ratioAnchor.id !== item.id) ||
                                ratioScaleTarget?.type === "weight" ||
                                ratioScaleTarget?.type === "price") &&
                                item.unit === "عدد" &&
                                item.name.includes("تخم") &&
                                Math.ceil(item.calculatedQuantity) >
                                  item.calculatedQuantity && (
                                  <small className="rounded-quantity-suggestion">
                                    تعداد پیشنهادی:{" "}
                                    {quantityFormat.format(
                                      Math.ceil(item.calculatedQuantity),
                                    )}{" "}
                                    عدد
                                  </small>
                                )}
                            </td>
                          )}

                          <td>
                            {ratioMode === "edit-recipe" ? (
                              <input
                                type="number"
                                className="table-input"
                                min="0"
                                step={
                                  item.unit === "عدد" &&
                                  item.name.includes("تخم")
                                    ? 1
                                    : "any"
                                }
                                value={item.quantity}
                                onChange={(e) =>
                                  updateRecipeBaseItem(
                                    item.id,
                                    "quantity",
                                    e.target.value,
                                  )
                                }
                              />
                            ) : (
                              <span className="base-quantity-badge">
                                {quantityFormat.format(number(item.quantity))}{" "}
                                {item.unit}
                              </span>
                            )}
                          </td>

                          {ratioMode === "edit-recipe" && (
                            <td>
                              <select
                                value={item.unit}
                                onChange={(e) =>
                                  updateRecipeBaseItem(
                                    item.id,
                                    "unit",
                                    e.target.value,
                                  )
                                }
                              >
                                <option>کیلوگرم</option>
                                <option>گرم</option>
                                <option>لیتر</option>
                                <option>عدد</option>
                              </select>
                            </td>
                          )}

                          <td>
                            {ratioMode === "edit-recipe" ? (
                              <input
                                type="number"
                                className="table-input price-input"
                                min="0"
                                value={
                                  item.priceEntered || number(item.price) > 0
                                    ? item.price
                                    : ""
                                }
                                onChange={(e) =>
                                  updateRecipeBaseItem(
                                    item.id,
                                    "price",
                                    e.target.value,
                                  )
                                }
                              />
                            ) : (
                              <input
                                type="number"
                                className="table-input price-input"
                                min="0"
                                value={
                                  item.priceEntered || number(item.price) > 0
                                    ? item.price
                                    : ""
                                }
                                onChange={(e) => {
                                  // بروزرسانی موقت قیمت در حالت محاسبه
                                  const enteredPrice = e.target.value;
                                  const newPrice = number(enteredPrice);
                                  setRecipes((prev) =>
                                    prev.map((r) =>
                                      r.id === selectedRecipeId
                                        ? {
                                            ...r,
                                            ingredients: r.ingredients.map(
                                              (ing) =>
                                                ing.id === item.id
                                                  ? {
                                                      ...ing,
                                                      price: newPrice,
                                                      priceEntered:
                                                        enteredPrice !== "",
                                                    }
                                                  : ing,
                                            ),
                                          }
                                        : r,
                                    ),
                                  );
                                }}
                              />
                            )}
                          </td>

                          {ratioMode === "edit-recipe" && (
                            <td>
                              <button
                                className="icon-button"
                                title="حذف ماده"
                                onClick={() => removeRecipeBaseItem(item.id)}
                              >
                                ×
                              </button>
                            </td>
                          )}

                          <td className="row-cost">{money(item.rowCost)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {ratioMode === "calculate" && (
                  <div className="ratio-footer-summary">
                    <div className="ratio-targets-line">
                      <label className="ratio-target-item">
                        <span>وزن کل مواد</span>
                        <span className="ratio-target-input-wrap">
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={
                              ratioScaleTarget?.type === "weight"
                                ? ratioScaleTarget.value
                                : Number(ratioTotals.totalWeight.toFixed(3))
                            }
                            onChange={(e) =>
                              setRatioScaleTarget({
                                type: "weight",
                                value: e.target.value,
                              })
                            }
                            aria-label="وزن هدف کل مواد به کیلوگرم"
                          />
                          <small>کیلوگرم</small>
                        </span>
                      </label>
                      <label className="ratio-target-item">
                        <span>قیمت کل مواد</span>
                        <span className="ratio-target-input-wrap">
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={
                              allRecipePricesEntered &&
                              ratioScaleTarget?.type === "price"
                                ? ratioScaleTarget.value
                                : Math.round(ratioTotals.totalPrice)
                            }
                            disabled={
                              !allRecipePricesEntered ||
                              baseRatioTotals.totalPrice <= 0
                            }
                            onChange={(e) =>
                              setRatioScaleTarget({
                                type: "price",
                                value: e.target.value,
                              })
                            }
                            aria-label="هزینه هدف کل مواد به تومان"
                          />
                          <small>تومان</small>
                        </span>
                        {!allRecipePricesEntered ? (
                          <small className="ratio-price-warning">
                            ابتدا قیمت همهٔ مواد را وارد کنید.
                          </small>
                        ) : baseRatioTotals.totalPrice <= 0 ? (
                          <small className="ratio-price-warning">
                            جمع هزینهٔ پایه باید بیشتر از صفر باشد.
                          </small>
                        ) : null}
                      </label>
                    </div>
                    <div className="ratio-controls-line">
                      <div className="ratio-multiplier-note">
                        <span>ضریب تغییر فرمول:</span>
                        <strong>
                          {quantityFormat.format(
                            Number(ratioFactor.toFixed(3)),
                          )}{" "}
                          برابر
                        </strong>
                      </div>
                      <button
                        className="reset-button"
                        onClick={() => {
                          setRatioAnchor({ id: null, value: "" });
                          setRatioScaleTarget(null);
                        }}
                      >
                        ↺ بازنشانی مقادیر به دستور پایه
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </div>
          ) : (
            <div className="empty-recipe-notice">
              دستوری ثبت نشده است. از نوار بالا یک دستور جدید بسازید.
            </div>
          )}
        </div>
      )}

      {/* مدال انتخاب محصول مقصد جهت اعمال تناسب */}
      {showApplyModal && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3>انتخاب محصول مقصد</h3>
            <p>
              انتخاب کنید مقادیر محاسبه‌شده‌ی این دستور روی کدام محصول اعمال
              شود:
            </p>

            <div className="modal-select-wrap">
              <select
                value={targetApplyProductKey}
                onChange={(e) => setTargetApplyProductKey(e.target.value)}
              >
                {Object.entries(products).map(([id, item]) => (
                  <option key={id} value={id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="modal-actions">
              <button
                className="apply-batch-btn"
                onClick={confirmApplyToProduct}
              >
                تایید و اعمال روی این محصول
              </button>
              <button
                className="reset-button"
                onClick={() => setShowApplyModal(false)}
              >
                لغو
              </button>
            </div>
          </div>
        </div>
      )}

      <footer>
        همه مبالغ به تومان هستند <span>·</span> اطلاعات این دستگاه به‌صورت
        خودکار ذخیره می‌شود.
      </footer>
    </main>
  );
}

export default App;
