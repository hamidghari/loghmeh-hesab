import { number, quantityFormat } from "../domain/production.js";

export default function RecipeIngredientsTable({
  activeRecipe,
  ratioMode,
  setShowApplyModal,
  addRecipeBaseItem,
  deleteCurrentRecipe,
  calculatedRatioIngredients,
  ratioScaleTarget,
  ratioAnchor,
  updateRecipeBaseItem,
  setRatioScaleTarget,
  setRatioAnchor,
  setRecipes,
  selectedRecipeId,
  removeRecipeBaseItem,
  money,
}) {
  return (
    <>
      <div className="section-heading ratio-section-heading">
        <div className="ratio-title-copy">
          <h2>
            <span className="ratio-product-title">{activeRecipe.name}</span>{" "}
            {ratioMode === "calculate"
              ? "— محاسبه مقادیر جدید و هزینه"
              : "— تعریف نسبت پایه و قیمت"}
          </h2>
          <p>
            {ratioMode === "calculate"
              ? "مقدار یک ماده یا وزن کل را وارد کنید؛ برای محاسبه بر اساس بودجه، قیمت همه مواد لازم است."
              : "مقادیر و قیمت‌های استاندارد این دستور را تنظیم کنید."}
          </p>
        </div>

        <div
          className={`ratio-panel-actions ${ratioMode === "edit-recipe" ? "recipe-edit-actions" : ""}`}
        >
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
              <button className="add-button" onClick={addRecipeBaseItem}>
                افزودن ماده جدید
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
        <table className={`ratio-table ${ratioMode === "edit-recipe" ? "ratio-table-editing" : "ratio-table-calculating"}`}>
          <thead>
            <tr>
              {ratioMode === "edit-recipe" && <th>ردیف</th>}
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
            {calculatedRatioIngredients.map((item, index) => (
              <tr
                key={item.id}
                className={
                  ratioScaleTarget?.type === "ingredient" &&
                  ratioAnchor.id === item.id
                    ? "anchor-active-row"
                    : ""
                }
              >
                {ratioMode === "edit-recipe" && (
                  <td className="ratio-index-cell" data-label="ردیف">
                    {quantityFormat.format(index + 1)}
                  </td>
                )}
                <td
                  className={ratioMode === "edit-recipe" ? "ratio-ingredient-name-cell" : "ratio-calculation-name-cell"}
                  data-label="نام ماده"
                  data-row-number={quantityFormat.format(index + 1)}
                >
                  {ratioMode === "edit-recipe" ? (
                    <div className="ratio-ingredient-name-control">
                      <input
                        className="name-input"
                        aria-label={`نام ماده ${quantityFormat.format(index + 1)}`}
                        value={item.name}
                        onChange={(e) =>
                          updateRecipeBaseItem(item.id, "name", e.target.value)
                        }
                        placeholder="نام ماده"
                      />
                      <button
                        className="ratio-inline-remove"
                        aria-label={`حذف ${item.name || "ماده"}`}
                        title="حذف ماده"
                        onClick={() => removeRecipeBaseItem(item.id)}
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <strong>{item.name || "—"}</strong>
                  )}
                </td>

                {ratioMode === "calculate" && (
                  <td className="ratio-new-quantity-cell" data-label="مقدار جدید">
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

                <td className={ratioMode === "edit-recipe" ? "ratio-base-quantity-cell" : "ratio-calc-base-cell"} data-label="مقدار پایه">
                  {ratioMode === "edit-recipe" ? (
                    <input
                      type="number"
                      className="table-input"
                      min="0"
                      step={
                        item.unit === "عدد" && item.name.includes("تخم")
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
                      {quantityFormat.format(number(item.quantity))} {item.unit}
                    </span>
                  )}
                </td>

                {ratioMode === "edit-recipe" && (
                  <td className="ratio-unit-cell" data-label="واحد">
                    <select
                      value={item.unit}
                      onChange={(e) =>
                        updateRecipeBaseItem(item.id, "unit", e.target.value)
                      }
                    >
                      <option>کیلوگرم</option>
                      <option>گرم</option>
                      <option>لیتر</option>
                      <option>عدد</option>
                    </select>
                  </td>
                )}

                <td className={ratioMode === "edit-recipe" ? "ratio-unit-price-cell" : "ratio-calc-price-cell"} data-label={ratioMode === "edit-recipe" ? "قیمت واحد" : "قیمت هر واحد/کیلو"}>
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
                        updateRecipeBaseItem(item.id, "price", e.target.value)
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
                                  ingredients: r.ingredients.map((ing) =>
                                    ing.id === item.id
                                      ? {
                                          ...ing,
                                          price: newPrice,
                                          priceEntered: enteredPrice !== "",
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
                  <td className="table-action-cell ratio-desktop-remove" data-label="عملیات">
                    <button
                      className="icon-button"
                      title="حذف ماده"
                      onClick={() => removeRecipeBaseItem(item.id)}
                    >
                      ×
                    </button>
                  </td>
                )}

                <td className={`row-cost ${ratioMode === "edit-recipe" ? "ratio-row-cost-cell" : "ratio-calc-cost-cell"}`} data-label="هزینه ردیف">
                  {ratioMode === "edit-recipe" ? (
                    <div className="ratio-cost-control">
                      <span className="ratio-cost-label">هزینه ردیف</span>
                      <span className="ratio-cost-value">{money(item.rowCost)}</span>
                    </div>
                  ) : money(item.rowCost)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
