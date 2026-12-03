export default function ApplyRecipeModal({
  show,
  products,
  targetProductKey,
  onTargetProductChange,
  onConfirm,
  onCancel,
}) {
  if (!show) return null;

  return (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3>انتخاب محصول مقصد</h3>
            <p>
              انتخاب کنید مقادیر محاسبه‌شده‌ی این دستور روی کدام محصول اعمال
              شود:
            </p>

            <div className="modal-select-wrap">
              <select
                value={targetProductKey}
                onChange={(e) => onTargetProductChange(e.target.value)}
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
                onClick={onConfirm}
              >
                تایید و اعمال روی این محصول
              </button>
              <button
                className="reset-button"
                onClick={onCancel}
              >
                لغو
              </button>
            </div>
          </div>
        </div>
  );
}
