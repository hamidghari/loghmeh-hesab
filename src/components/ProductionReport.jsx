import { calculateIngredientWeightAndCost, number, quantityFormat, toman } from "../domain/production.js";

export default function ProductionReport({ product, reportDate, data, money, calc }) {
  return (
      <section className="print-report" aria-label="گزارش تولید">
        <header className="report-header">
          <div>
            <p>پرسی چند · گزارش بهای تمام‌شده</p>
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
              پورسانت از سود: {quantityFormat.format(number(data.commission))}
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
                        <td>{money(number(extra.amount) * (extra.perPack ? number(data.packCount) : 1))}</td>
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
                  <dt>پورسانت بازاریاب از سود</dt>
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
          همهٔ مبالغ به تومان هستند. پورسانت از سودِ پیش از پورسانت محاسبه شده
          است؛ سود باقیمانده نیز بر پایهٔ هزینه‌های واردشده است.
        </footer>
      </section>
  );
}
