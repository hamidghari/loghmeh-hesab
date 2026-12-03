import CostSummary from "./CostSummary.jsx";
import ExtraCostsEditor from "./ExtraCostsEditor.jsx";
import IngredientsEditor from "./IngredientsEditor.jsx";
import ProductNavigation from "./ProductNavigation.jsx";
import SalesSettings from "./SalesSettings.jsx";
import { number, toman } from "../domain/production.js";

export default function CostProductionView({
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
  removeProduct,
  product,
  data,
  addIngredient,
  editIngredient,
  removeIngredient,
  money,
  calc,
  addExtra,
  editExtra,
  removeExtra,
  update,
  printReport,
}) {
  return (
    <>
      <ProductNavigation
        products={products}
        activeProduct={activeProduct}
        switchProduct={switchProduct}
        isAddingProduct={isAddingProduct}
        addProduct={addProduct}
        newProductName={newProductName}
        setNewProductName={setNewProductName}
        productNameError={productNameError}
        setProductNameError={setProductNameError}
        setIsAddingProduct={setIsAddingProduct}
      />
      <div id="cost-production" className="page-heading">
            <div>
              <p className="eyebrow">مدیریت هزینه تولید</p>
              <div className="product-title-row">
                <h1>بهای تمام‌شده {product.name}</h1>
                {activeProduct.startsWith("custom-") && (
                  <button
                    className="delete-current-product"
                    onClick={() => removeProduct(activeProduct, product)}
                  >
                    حذف محصول
                  </button>
                )}
              </div>
              <p className="intro">
                مواد اولیه و هزینه‌ها را وارد کنید تا تصویر روشنی از هر نوبت
                تولید داشته باشید.
              </p>
            </div>
            <div className="batch-tag">
              <span className="batch-icon">▦</span>
              <span>
                محاسبه این نوبت تولید
                <small>{toman.format(number(data.packCount))} بسته</small>
              </span>
            </div>
          </div>
      <div className="workspace">
        <div className="main-column">
          <IngredientsEditor
            data={data}
            addIngredient={addIngredient}
            editIngredient={editIngredient}
            removeIngredient={removeIngredient}
            money={money}
            calc={calc}
          />
          <ExtraCostsEditor
            data={data}
            addExtra={addExtra}
            editExtra={editExtra}
            removeExtra={removeExtra}
          />
          <SalesSettings data={data} update={update} />
        </div>
        <CostSummary
          data={data}
          calc={calc}
          money={money}
          printReport={printReport}
        />
      </div>
    </>
  );
}
