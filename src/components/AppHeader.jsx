export default function AppHeader({ saved, reset, storageError }) {
  return (
    <header id="top" className="topbar">
      <a className="brand" href="#top" aria-label="پرسی چند، خانه">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false">
            <path d="M10 6.5a2 2 0 0 1 4 0v1" />
            <path d="M4.5 15a7.5 7.5 0 0 1 15 0h-15Z" />
            <path d="M3 17h18l-1.5 2H4.5L3 17Z" />
          </svg>
        </span>
        <span>
          پرسی چند<small>حساب‌وکتابِ تولید</small>
        </span>
      </a>

      <div className="top-actions">
        <span className="save-state">
          <i className={saved ? "dot active" : "dot"} />
          {storageError || (saved ? "ذخیره شد" : "ذخیره خودکار")}
        </span>
        <button className="reset-button" onClick={reset}>
          <span aria-hidden="true">↺</span> بازنشانی
        </button>
      </div>
    </header>
  );
}
