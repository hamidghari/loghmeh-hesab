
import RecipeIngredientsTable from "./RecipeIngredientsTable.jsx";
import RecipeToolbar from "./RecipeToolbar.jsx";
import RatioTargetsPanel from "./RatioTargetsPanel.jsx";

export default function RatioCalculatorView(props) {
  const {
    ratioMode,
    setRatioMode,
    recipes,
    selectedRecipeId,
    setSelectedRecipeId,
    createNewRecipe,
    newRecipeTitle,
    setNewRecipeTitle,
    activeRecipe,
    setShowApplyModal,
    addRecipeBaseItem,
    deleteCurrentRecipe,
    calculatedRatioIngredients,
    ratioScaleTarget,
    ratioAnchor,
    updateRecipeBaseItem,
    quantityFormat,
    number,
    setRatioScaleTarget,
    setRatioAnchor,
    money,
    allRecipePricesEntered,
    ratioTotals,
    ratioFactor,
    baseRatioTotals,
    setRecipes,
    removeRecipeBaseItem,
    updateRecipeYield,
  } = props;
  return (
        <div className="ratio-calculator-module">
          <RecipeToolbar
            ratioMode={ratioMode}
            setRatioMode={setRatioMode}
            recipes={recipes}
            selectedRecipeId={selectedRecipeId}
            setSelectedRecipeId={setSelectedRecipeId}
            createNewRecipe={createNewRecipe}
            newRecipeTitle={newRecipeTitle}
            setNewRecipeTitle={setNewRecipeTitle}
          />

          {activeRecipe ? (
            <div className="ratio-workspace">
              <section className="panel">
                <RecipeIngredientsTable
                  activeRecipe={activeRecipe}
                  ratioMode={ratioMode}
                  setShowApplyModal={setShowApplyModal}
                  addRecipeBaseItem={addRecipeBaseItem}
                  deleteCurrentRecipe={deleteCurrentRecipe}
                  calculatedRatioIngredients={calculatedRatioIngredients}
                  ratioScaleTarget={ratioScaleTarget}
                  ratioAnchor={ratioAnchor}
                  updateRecipeBaseItem={updateRecipeBaseItem}
                  setRatioScaleTarget={setRatioScaleTarget}
                  setRatioAnchor={setRatioAnchor}
                  setRecipes={setRecipes}
                  selectedRecipeId={selectedRecipeId}
                  removeRecipeBaseItem={removeRecipeBaseItem}
                  money={money}
                />
                <RatioTargetsPanel
                  ratioMode={ratioMode}
                  ratioScaleTarget={ratioScaleTarget}
                  ratioTotals={ratioTotals}
                  setRatioScaleTarget={setRatioScaleTarget}
                  allRecipePricesEntered={allRecipePricesEntered}
                  baseRatioTotals={baseRatioTotals}
                  ratioFactor={ratioFactor}
                  setRatioAnchor={setRatioAnchor}
                  activeRecipe={activeRecipe}
                  updateRecipeYield={updateRecipeYield}
                />
              </section>
            </div>
          ) : (
            <div className="empty-recipe-notice">
              دستوری ثبت نشده است. از نوار بالا یک دستور جدید بسازید.
            </div>
          )}
        </div>
  );
}
