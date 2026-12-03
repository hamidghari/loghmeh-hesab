import { number, toman } from "../domain/production.js";

export default function CostSummary({
  data,
  calc,
  money,
  printReport,
}) {
  return (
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
                  <span>پورسانت بازاریاب از سود</span>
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
  );
}
