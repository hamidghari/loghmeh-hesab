export default function ProductNavigation({
  products,
  activeProduct,
  switchProduct,
  isAddingProduct,
  addProduct,
  newProductName,
  setNewProductName,
  productNameError,
  setProductNameError,
  setIsAddingProduct,
}) {
  return (
<div className="product-nav-container">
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
                    <small className="product-name-error">
                      {productNameError}
                    </small>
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
          </div>
  );
}
