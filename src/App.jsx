import { useEffect, useMemo, useState } from "react";

const emptyIngredient = () => ({
  id: "empty-ingredient",
  name: "نمک",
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
  },
  "cheese-cocktail-sausage": {
    name: "سوسیس کوکتل پنیری",
    icon: "پ",
    ingredients: [emptyIngredient()],
    packCount: 0,
    packWeight: 0,
    sellPrice: 0,
  },
  "bulgarian-sausage": {
    name: "سوسیس بلغاری",
    icon: "ب",
    ingredients: [emptyIngredient()],
    packCount: 0,
    packWeight: 0,
    sellPrice: 0,
  },
  "german-sausage": {
    name: "سوسیس آلمانی",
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
  "kabab-chicken": {
    name: "کباب لقمه مرغ",
    icon: "م",
    ingredients: [
      {
        id: 1,
        name: "گوشت مرغ",
        quantity: 2.5,
        unit: "کیلوگرم",
        price: 800000,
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
  falafel: {
    name: "فلافل",
    icon: "ف",
    ingredients: [
      { id: 1, name: "نخود", quantity: 2, unit: "کیلوگرم", price: 180000 },
      { id: 2, name: "پیاز", quantity: 500, unit: "گرم", price: 180000 },
      { id: 3, name: "سیر", quantity: 100, unit: "گرم", price: 400000 },
      { id: 4, name: "ادویه فلافل", quantity: 80, unit: "گرم", price: 900000 },
    ],
    packCount: 20,
    packWeight: 250,
    sellPrice: 80000,
  },
};
const customProductsKey = "loghmeh-hesab-custom-products-v1";
const loadCustomProducts = () => {
  try {
    return JSON.parse(localStorage.getItem(customProductsKey) || "{}");
  } catch {
    return {};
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
    } catch {
      // The product is removed from the visible list even if storage is unavailable.
    }
    if (activeProduct === id) switchProduct("kabab-meat");
  };
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(data));
    setSaved(true);
    const timer = setTimeout(() => setSaved(false), 1300);
    return () => clearTimeout(timer);
  }, [data, storageKey]);
  const calc = useMemo(() => {
    const materials = data.ingredients.reduce(
      (sum, row) =>
        sum +
        (number(row.quantity) * number(row.price)) /
          (row.unit === "گرم" ? 1000 : 1),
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
        { id: Date.now(), name: "", quantity: 0, unit: "کیلوگرم", price: 0 },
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
  return (
    <main className="app-shell">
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
                  <th>نام ماده</th>
                  <th>مقدار</th>
                  <th>واحد</th>
                  <th>قیمت هر کیلو</th>
                  <th>هزینه ردیف</th>
                </tr>
              </thead>
              <tbody>
                {data.ingredients.length ? (
                  data.ingredients.map((row) => (
                    <tr key={row.id}>
                      <td>{row.name || "—"}</td>
                      <td>{quantityFormat.format(number(row.quantity))}</td>
                      <td>{row.unit}</td>
                      <td>{money(row.price)}</td>
                      <td>
                        {money(
                          (number(row.quantity) * number(row.price)) /
                            (row.unit === "گرم" ? 1000 : 1),
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5">مادهٔ اولیه‌ای ثبت نشده است.</td>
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
                <small className="product-name-error">{productNameError}</small>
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
        <div className="top-actions">
          <span className="save-state">
            <i className={saved ? "dot active" : "dot"} />
            {saved ? "ذخیره شد" : "ذخیره خودکار"}
          </span>
          <button className="reset-button" onClick={reset}>
            <span aria-hidden="true">↺</span> بازنشانی
          </button>
        </div>
      </header>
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
            مواد اولیه و هزینه‌ها را وارد کنید تا تصویر روشنی از هر نوبت تولید
            داشته باشید.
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
                  <p>قیمت مواد بر اساس کیلوگرم وارد می‌شود.</p>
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
                    <th>قیمت هر کیلو</th>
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
                            editIngredient(row.id, "quantity", e.target.value)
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
                        </select>
                      </td>
                      <td>
                        <input
                          className="table-input price-input"
                          aria-label="قیمت هر کیلو به تومان"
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
                          (number(row.quantity) * number(row.price)) /
                            (row.unit === "گرم" ? 1000 : 1),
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
          <div className={`remaining ${calc.remaining < 0 ? "negative" : ""}`}>
            <span>سود باقی‌مانده پس از هزینه‌های واردشده</span>
            <strong>{money(calc.remaining)}</strong>
            <small>
              هزینه‌هایی که وارد نشده‌اند در این محاسبه لحاظ نمی‌شوند؛ این مبلغ
              الزاماً سود خالص نیست.
            </small>
          </div>
          <div className="batch-note">
            <span>▤</span>
            <p>
              وزن کل تولید
              <small>
                {toman.format(number(data.packCount) * number(data.packWeight))}{" "}
                گرم
              </small>
            </p>
          </div>
        </aside>
      </div>
      <footer>
        همه مبالغ به تومان هستند <span>·</span> اطلاعات این دستگاه به‌صورت
        خودکار ذخیره می‌شود.
      </footer>
    </main>
  );
}
export default App;
