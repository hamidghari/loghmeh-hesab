import { useEffect, useRef, useState } from "react";

export default function RecipeToolbar({
  ratioMode,
  setRatioMode,
  recipes,
  selectedRecipeId,
  setSelectedRecipeId,
  createNewRecipe,
  newRecipeTitle,
  setNewRecipeTitle,
}) {
  const [isAddingRecipe, setIsAddingRecipe] = useState(false);
  const recipeNameInput = useRef(null);

  useEffect(() => {
    if (isAddingRecipe) recipeNameInput.current?.focus();
  }, [isAddingRecipe]);

  const handleCreateRecipe = (event) => {
    if (!newRecipeTitle.trim()) {
      event.preventDefault();
      return;
    }
    createNewRecipe(event);
    setIsAddingRecipe(false);
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">ابزار فرمولاسیون و مقیاس‌پذیری</p>
          <h1>ماشین‌حساب نسبت و تناسب دستورات</h1>
          <p className="intro">
            با تغییر مقدار یک ماده، وزن کل، قیمت کل یا تعداد نفر، پرس و بسته،
            بقیه مواد متناسب محاسبه می‌شوند؛ برای محاسبهٔ قیمت کل، قیمت همهٔ
            مواد را وارد کنید.
          </p>
        </div>

        <div className="ratio-actions-top">
          <button
            className={`tab-btn-pill calculator-button ${ratioMode === "calculate" ? "active" : ""}`}
            onClick={() => setRatioMode("calculate")}
          >
            <svg
              className="calculator-icon"
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false"
            >
              <rect x="5" y="2.75" width="14" height="18.5" rx="2.2" />
              <path d="M8 6.5h8v3H8zM8 13h1m3 0h1m3 0h.01M8 16.5h1m3 0h1m3 0h.01" />
            </svg>
            ماشین‌حساب تناسب
          </button>
          <button
            className={`tab-btn-pill ${ratioMode === "edit-recipe" ? "active" : ""}`}
            onClick={() => setRatioMode("edit-recipe")}
          >
            ✏️ ویرایش دستور پایه
          </button>
        </div>
      </div>

      <div className="recipe-bar">
        <h2 className="recipe-bar-title">دستورهای ثبت‌شده</h2>
        <div className="recipe-tabs">
          <label className="recipe-selector-label" htmlFor="saved-recipe-selector">انتخاب دستور</label>
          <select
            id="saved-recipe-selector"
            className="recipe-selector"
            value={selectedRecipeId || ""}
            onChange={(event) => setSelectedRecipeId(event.target.value)}
            disabled={recipes.length === 0}
          >
            {recipes.length === 0 && <option value="">دستوری ثبت نشده</option>}
            {recipes.map((recipe) => (
              <option key={recipe.id} value={recipe.id}>
                {recipe.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className={`new-recipe-toggle ${isAddingRecipe ? "is-hidden" : ""}`}
          aria-expanded={isAddingRecipe}
          aria-controls="new-recipe-form"
          onClick={() => setIsAddingRecipe(true)}
        >
          ＋ ثبت دستور جدید
        </button>
        <form
          id="new-recipe-form"
          onSubmit={handleCreateRecipe}
          className={`new-recipe-form ${isAddingRecipe ? "is-open" : ""}`}
        >
          <input
            ref={recipeNameInput}
            type="text"
            placeholder="نام دستور جدید..."
            aria-label="نام دستور جدید"
            value={newRecipeTitle}
            onChange={(e) => setNewRecipeTitle(e.target.value)}
          />
          <button type="submit" className="add-button">
            ＋ ثبت دستور جدید
          </button>
          <button
            type="button"
            className="cancel-new-recipe"
            onClick={() => {
              setNewRecipeTitle("");
              setIsAddingRecipe(false);
            }}
          >
            انصراف
          </button>
        </form>
      </div>
    </>
  );
}
