import {
  calculateIngredientWeightAndCost,
  quantityFormat,
} from "../domain/production.js";

export default function IngredientsEditor({
  data,
  addIngredient,
  editIngredient,
  removeIngredient,
  money,
  calc,
}) {
  return (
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
                        <th>ردیف</th>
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
                      {data.ingredients.map((row, index) => (
                        <tr key={row.id}>
                          <td className="ingredient-index-cell" data-label="ردیف">
                            {quantityFormat.format(index + 1)}
                          </td>
                          <td
                            className="ingredient-name-cell"
                            data-label="نام ماده"
                            data-row-number={quantityFormat.format(index + 1)}
                          >
                            <div className="ingredient-name-control">
                              <input
                                className="name-input"
                                aria-label="نام ماده"
                                value={row.name}
                                onChange={(e) =>
                                  editIngredient(row.id, "name", e.target.value)
                                }
                                placeholder="مثلاً گوشت"
                              />
                              <button
                                className="ingredient-inline-remove"
                                aria-label={`حذف ${row.name || "ماده"}`}
                                title="حذف ماده"
                                onClick={() => removeIngredient(row.id)}
                              >
                                ×
                              </button>
                            </div>
                          </td>
                          <td className="ingredient-quantity-cell" data-label="مقدار">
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
                          <td className="ingredient-unit-cell" data-label="واحد">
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
                          <td className="ingredient-price-cell" data-label="قیمت هر کیلو">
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
                          <td className="ingredient-cost-cell row-cost" data-label="هزینه ردیف">
                            <span className="ingredient-cost-value">
                              {money(
                                calculateIngredientWeightAndCost(
                                  row.quantity,
                                  row.unit,
                                  row.price,
                                  row.name,
                                ).rowCost,
                              )}
                            </span>
                          </td>
                          <td className="ingredient-remove-cell table-action-cell">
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
  );
}
