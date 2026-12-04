export default function ExtraCostsEditor({
  data,
  addExtra,
  editExtra,
  removeExtra,
}) {
  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <span className="step">۰۲</span>
          <div>
            <h2>هزینه‌های دیگر</h2>
            <p>
              هزینه‌های این نوبت را وارد کنید و در صورت نیاز ردیف تازه بسازید.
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

            <label className="extra-mode-field">
              <span className="sr-only">نحوه محاسبه هزینه</span>
              <select
                aria-label={`نحوه محاسبه هزینه ${extra.name || "جدید"}`}
                value={extra.perPack ? "perPack" : "total"}
                onChange={(event) =>
                  editExtra(
                    extra.id,
                    "perPack",
                    event.target.value === "perPack",
                  )
                }
              >
                <option value="total">کل نوبت</option>
                <option value="perPack">هر بسته</option>
              </select>
            </label>
            <label className="field">
              <div className="input-wrap">
                <input
                  type="number"
                  min="0"
                  aria-label="مبلغ هزینه به تومان"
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
  );
}
