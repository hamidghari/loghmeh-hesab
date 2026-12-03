import Field from "./Field.jsx";
import { number } from "../domain/production.js";

export default function SalesSettings({ data, update }) {
  return (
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
                    label="پورسانت بازاریاب از سود"
                    value={data.commission}
                    suffix="٪"
                    step="0.1"
                    onChange={(v) => update("commission", number(v))}
                  />
                </div>
                <p className="intro commission-note">
                  درصد پورسانت از سودِ قبل از کسر پورسانت محاسبه می‌شود؛ با تغییر
                  درصد، محاسبه همیشه از همین مبلغ پایه انجام می‌شود.
                </p>
              </section>
  );
}
