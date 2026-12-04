import { quantityFormat } from "../domain/production.js";

export default function RatioTargetsPanel({
  ratioMode,
  ratioScaleTarget,
  ratioTotals,
  setRatioScaleTarget,
  allRecipePricesEntered,
  baseRatioTotals,
  ratioFactor,
  setRatioAnchor,
  activeRecipe,
  updateRecipeYield,
}) {
  if (ratioMode === "edit-recipe") {
    return (
      <div className="ratio-footer-summary">
        <div className="ratio-targets-line">
          <label className="ratio-target-item">
            <span>تعداد در دستور پایه</span>
            <span className="ratio-target-input-wrap">
              <input
                type="number"
                min="0"
                step="1"
                value={activeRecipe.baseCount ?? 1}
                onChange={(event) =>
                  updateRecipeYield("baseCount", event.target.value)
                }
                aria-label="تعداد پایه دستور"
              />
              <select
                value={activeRecipe.baseUnit || "کیلو"}
                onChange={(event) =>
                  updateRecipeYield("baseUnit", event.target.value)
                }
                aria-label="واحد تعداد پایه"
              >
                <option>نفر</option>
                <option>پرس</option>
                <option>بسته</option>
                <option>کیلو</option>
              </select>
            </span>
          </label>
        </div>
        <small className="ratio-price-warning">
          تعداد نفر، پرس، بسته‌ یا کیلویی را که این مقادیر پایه برای آن ثبت شده
          وارد کنید.
        </small>
      </div>
    );
  }

  if (ratioMode !== "calculate") return null;

  return (
    <div className="ratio-footer-summary">
      <div className="ratio-targets-line">
        <label className="ratio-target-item">
          <span>تعداد هدف</span>
          <span className="ratio-target-input-wrap">
            <input
              type="number"
              min="0"
              step="any"
              value={
                ratioScaleTarget?.type === "count"
                  ? ratioScaleTarget.value
                  : Number(
                      ((activeRecipe.baseCount ?? 1) * ratioFactor).toFixed(3),
                    )
              }
              onChange={(event) =>
                setRatioScaleTarget({
                  type: "count",
                  value: event.target.value,
                })
              }
              aria-label={`تعداد هدف به ${activeRecipe.baseUnit || "کیلو"}`}
            />
            <small>{activeRecipe.baseUnit || "کیلو"}</small>
          </span>
        </label>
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
                allRecipePricesEntered && ratioScaleTarget?.type === "price"
                  ? ratioScaleTarget.value
                  : Math.round(ratioTotals.totalPrice)
              }
              disabled={
                !allRecipePricesEntered || baseRatioTotals.totalPrice <= 0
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
            {quantityFormat.format(Number(ratioFactor.toFixed(3)))} برابر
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
  );
}
