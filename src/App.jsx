import { useEffect, useMemo, useRef, useState } from "react";
import {
  customProductsKey,
  defaultProducts,
  emptyIngredient,
  makeInitial,
  productStorageKey,
  restoreData,
} from "./domain/productionData.js";
import CostProductionView from "./components/CostProductionView.jsx";
import AppHeader from "./components/AppHeader.jsx";
import ApplyRecipeModal from "./components/ApplyRecipeModal.jsx";
import ProductionReport from "./components/ProductionReport.jsx";
import WorkflowGuide from "./components/WorkflowGuide.jsx";
import RatioCalculatorView from "./components/RatioCalculatorView.jsx";
import useRecipeCalculator from "./hooks/useRecipeCalculator.js";
import {
  calculateIngredientWeightAndCost,
  number,
  quantityFormat,
  toman,
} from "./domain/production.js";
import {
  deleteLocalRecord,
  getLocalRecord,
  migrateLegacyLocalStorage,
  setLocalRecord,
} from "./storage/localDatabase.js";

function App() {
  const [activeTab, setActiveTab] = useState("cost"); // "cost" | "ratio"
  const [customProducts, setCustomProducts] = useState({});
  const [storageReady, setStorageReady] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [productDataReady, setProductDataReady] = useState(false);
  const productLoadRequest = useRef(0);
  const products = useMemo(
    () => ({ ...defaultProducts, ...customProducts }),
    [customProducts],
  );
  const [activeProduct, setActiveProduct] = useState(() => {
    const id = window.location.hash.replace(/^#product-/, "");
    return defaultProducts[id] ? id : "kabab-meat";
  });
  const product = products[activeProduct];
  const storageKey = productStorageKey(activeProduct);

  const [data, setData] = useState(() => makeInitial(products[activeProduct]));

  const [saved, setSaved] = useState(false);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [newProductName, setNewProductName] = useState("");
  const [productNameError, setProductNameError] = useState("");

  const {
    recipes,
    setRecipes,
    selectedRecipeId,
    setSelectedRecipeId,
    newRecipeTitle,
    setNewRecipeTitle,
    ratioMode,
    setRatioMode,
    activeRecipe,
    ratioAnchor,
    setRatioAnchor,
    ratioScaleTarget,
    setRatioScaleTarget,
    baseRatioTotals,
    allRecipePricesEntered,
    ratioFactor,
    calculatedRatioIngredients,
    ratioTotals,
    recipesLoaded,
    updateRecipeBaseItem,
    addRecipeBaseItem,
    removeRecipeBaseItem,
    createNewRecipe,
    deleteCurrentRecipe,
    updateRecipeYield,
  } = useRecipeCalculator(storageReady);

  // مدال تأیید اعمال روی نوبت جاری
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [targetApplyProductKey, setTargetApplyProductKey] =
    useState(activeProduct);

  useEffect(() => {
    let active = true;

    const initializeStorage = async () => {
      await migrateLegacyLocalStorage();
      const storedProducts = await getLocalRecord(customProductsKey);
      const nextCustomProducts =
        storedProducts && typeof storedProducts === "object"
          ? storedProducts
          : {};
      const availableProducts = { ...defaultProducts, ...nextCustomProducts };
      const hashId = window.location.hash.replace(/^#product-/, "");
      const initialProductId = availableProducts[hashId]
        ? hashId
        : "kabab-meat";
      const savedProductData = await getLocalRecord(
        productStorageKey(initialProductId),
      );

      if (!active) return;
      productLoadRequest.current += 1;
      setCustomProducts(nextCustomProducts);
      setActiveProduct(initialProductId);
      setData(restoreData(availableProducts[initialProductId], savedProductData));
      setProductDataReady(true);
      setStorageReady(true);
    };

    initializeStorage().catch((error) => {
      console.error("Could not initialize local IndexedDB storage.", error);
      if (active) {
        setStorageError("ذخیره‌سازی محلی در این مرورگر در دسترس نیست.");
        setCustomProducts({});
        setActiveProduct("kabab-meat");
        setData(makeInitial(defaultProducts["kabab-meat"]));
        setProductDataReady(true);
        setStorageReady(true);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    setLocalRecord(customProductsKey, customProducts).catch((error) => {
      console.error("Could not save products to IndexedDB.", error);
      setStorageError("ذخیرهٔ اطلاعات با مشکل روبه‌رو شد.");
    });
  }, [customProducts, storageReady]);

  useEffect(() => {
    if (!storageReady) return undefined;
    const onHashChange = () => {
      const id = window.location.hash.replace(/^#product-/, "");
      const nextProduct = products[id] ? id : "kabab-meat";
      if (nextProduct === activeProduct) return;
      switchProduct(nextProduct);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [activeProduct, products, storageReady]);

  const switchProduct = async (id) => {
    window.location.hash = `product-${id}`;
    setActiveProduct(id);
    setProductDataReady(false);
    const requestId = productLoadRequest.current + 1;
    productLoadRequest.current = requestId;
    try {
      const savedData = await getLocalRecord(productStorageKey(id));
      if (productLoadRequest.current === requestId) {
        setData(restoreData(products[id], savedData));
        setProductDataReady(true);
      }
    } catch (error) {
      console.error("Could not load product data from IndexedDB.", error);
      setStorageError("بارگذاری اطلاعات محصول با مشکل روبه‌رو شد.");
      if (productLoadRequest.current === requestId) {
        setData(makeInitial(products[id]));
        setProductDataReady(true);
      }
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
    productLoadRequest.current += 1;
    setActiveProduct(id);
    window.location.hash = `product-${id}`;
    setData(makeInitial(newProduct));
    setProductDataReady(true);
    setNewProductName("");
    setProductNameError("");
    setIsAddingProduct(false);
  };

  const removeProduct = async (id, item) => {
    if (!window.confirm(`محصول «${item.name}» و همه اطلاعاتش حذف شود؟`)) return;
    setCustomProducts((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
    if (activeProduct === id) switchProduct("kabab-meat");
    await deleteLocalRecord(productStorageKey(id)).catch((error) => {
      console.error("Could not delete product data from IndexedDB.", error);
      setStorageError("حذف اطلاعات محصول با مشکل روبه‌رو شد.");
    });
  };

  useEffect(() => {
    if (!storageReady || !productDataReady) return undefined;

    let active = true;
    let timer;
    setLocalRecord(storageKey, data)
      .then(() => {
        if (!active) return;
        setSaved(true);
        timer = setTimeout(() => setSaved(false), 1300);
      })
      .catch((error) => {
        console.error("Could not save product data to IndexedDB.", error);
        if (active) setStorageError("ذخیرهٔ اطلاعات با مشکل روبه‌رو شد.");
      });

    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [data, productDataReady, storageKey, storageReady]);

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
      (sum, row) =>
        sum + number(row.amount) * (row.perPack ? number(data.packCount) : 1),
      0,
    );
    const revenue = number(data.packCount) * number(data.sellPrice);
    const profitBeforeCommission = revenue - materials - extras;
    const commission =
      (Math.max(0, profitBeforeCommission) * number(data.commission)) / 100;
    const total = materials + extras + commission;
    const remaining = profitBeforeCommission - commission;
    const perPack = number(data.packCount) ? total / number(data.packCount) : 0;
    return {
      materials,
      materialWeightKg,
      extras,
      revenue,
      profitBeforeCommission,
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

  // تأیید نهایی اعمال مقادیر تناسب روی محصول انتخابی
  const confirmApplyToProduct = async () => {
    const targetProductObj = products[targetApplyProductKey];
    if (!targetProductObj || !calculatedRatioIngredients.length) return;

    const savedStateData =
      (await getLocalRecord(productStorageKey(targetApplyProductKey))) || {};
    const existingList =
      savedStateData.ingredients || targetProductObj.ingredients || [];
    const newIngredients = calculatedRatioIngredients.map((item) => {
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
    const targetStorageKey = productStorageKey(targetApplyProductKey);
    const targetCurrentData = restoreData(
      targetProductObj,
      await getLocalRecord(targetStorageKey),
    );
    const updatedTargetData = {
      ...targetCurrentData,
      ingredients: newIngredients,
    };

    await setLocalRecord(targetStorageKey, updatedTargetData);

    // اگر محصول هدف همین محصول فعال است، state را هم آپدیت کن
    if (targetApplyProductKey === activeProduct) {
      setData(updatedTargetData);
    } else {
      switchProduct(targetApplyProductKey);
    }

    setShowApplyModal(false);
    setActiveTab("cost");
  };

  if (!storageReady || !productDataReady || !recipesLoaded) {
    return (
      <main className="app-shell">
        <p role={storageError ? "alert" : "status"}>
          {storageError || "در حال آماده‌سازی فضای ذخیره‌سازی محلی…"}
        </p>
      </main>
    );
  }

  const reportProps = { product, reportDate, data, money, calc };
  const costProps = {
    products,
    activeProduct,
    switchProduct,
    isAddingProduct,
    addProduct,
    newProductName,
    setNewProductName,
    productNameError,
    setProductNameError,
    setIsAddingProduct,
    removeProduct,
    product,
    data,
    addIngredient,
    editIngredient,
    removeIngredient,
    money,
    calc,
    addExtra,
    editExtra,
    removeExtra,
    update,
    printReport,
  };
  const ratioProps = {
    ratioMode,
    setRatioMode,
    recipes,
    selectedRecipeId,
    setSelectedRecipeId,
    createNewRecipe,
    newRecipeTitle,
    setNewRecipeTitle,
    activeRecipe,
    setShowApplyModal,
    addRecipeBaseItem,
    deleteCurrentRecipe,
    calculatedRatioIngredients,
    ratioScaleTarget,
    ratioAnchor,
    updateRecipeBaseItem,
    quantityFormat,
    number,
    setRatioScaleTarget,
    setRatioAnchor,
    money,
    allRecipePricesEntered,
    ratioTotals,
    ratioFactor,
    baseRatioTotals,
    setRecipes,
    removeRecipeBaseItem,
    updateRecipeYield,
  };

  return (
    <main className="app-shell">
      <ProductionReport {...reportProps} />

      <AppHeader
        saved={saved}
        reset={reset}
        storageError={storageError}
      />

      <WorkflowGuide
        activeTab={activeTab}
        ratioMode={ratioMode}
        showApplyModal={showApplyModal}
        setActiveTab={setActiveTab}
        setRatioMode={setRatioMode}
        setShowApplyModal={setShowApplyModal}
        printReport={printReport}
      />

      {activeTab === "cost" && <CostProductionView {...costProps} />}

      {activeTab === "ratio" && <RatioCalculatorView {...ratioProps} />}

      <ApplyRecipeModal
        show={showApplyModal}
        products={products}
        targetProductKey={targetApplyProductKey}
        onTargetProductChange={setTargetApplyProductKey}
        onConfirm={confirmApplyToProduct}
        onCancel={() => setShowApplyModal(false)}
      />

      <footer>
        همه مبالغ به تومان هستند <span>·</span> اطلاعات این دستگاه به‌صورت
        خودکار ذخیره می‌شود.
      </footer>
    </main>
  );
}

export default App;
