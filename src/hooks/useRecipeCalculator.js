import { useEffect, useMemo, useState } from "react";
import {
  defaultRecipesSeededKey,
  defaultRecipes,
  recipesStorageKey,
} from "../domain/productionData.js";
import { calculateIngredientWeightAndCost, number } from "../domain/production.js";
import { getLocalRecord, setLocalRecord } from "../storage/localDatabase.js";

export default function useRecipeCalculator(storageReady) {
  // ====== ماشین‌حساب نسبت و تناسب ======
  const [recipes, setRecipes] = useState(defaultRecipes);
  const [recipesLoaded, setRecipesLoaded] = useState(false);
  const [selectedRecipeId, setSelectedRecipeId] = useState(defaultRecipes[0]?.id || null);
  const [newRecipeTitle, setNewRecipeTitle] = useState("");
  const [ratioMode, setRatioMode] = useState("calculate"); // "calculate" | "edit-recipe"

  const activeRecipe = useMemo(() => {
    return recipes.find((r) => r.id === selectedRecipeId) || null;
  }, [recipes, selectedRecipeId]);

  const [ratioAnchor, setRatioAnchor] = useState({ id: null, value: "" });
  const [ratioScaleTarget, setRatioScaleTarget] = useState(null);

  useEffect(() => {
    if (!storageReady) return undefined;

    let active = true;
    Promise.all([
      getLocalRecord(recipesStorageKey),
      getLocalRecord(defaultRecipesSeededKey),
    ])
      .then(async ([savedRecipes, defaultsSeeded]) => {
        if (!active) return;
        const savedList = Array.isArray(savedRecipes) ? savedRecipes : [];
        let nextRecipes;
        if (defaultsSeeded) {
          nextRecipes = Array.isArray(savedRecipes) ? savedList : defaultRecipes;
        } else {
          const recipesById = new Map(
            defaultRecipes.map((recipe) => [recipe.id, recipe]),
          );
          savedList.forEach((recipe) => {
            recipesById.set(recipe.id, {
              ...recipesById.get(recipe.id),
              ...recipe,
            });
          });
          nextRecipes = Array.from(recipesById.values());
          await setLocalRecord(defaultRecipesSeededKey, true);
        }
        const defaultRecipesById = new Map(
          defaultRecipes.map((recipe) => [recipe.id, recipe]),
        );
        setRecipes(nextRecipes.map(({ category, ...recipe }) => ({
          ...defaultRecipesById.get(recipe.id),
          ...recipe,
          baseCount:
            recipe.baseCount ?? defaultRecipesById.get(recipe.id)?.baseCount ?? 1,
          baseUnit: recipe.baseUnit ?? defaultRecipesById.get(recipe.id)?.baseUnit ?? "کیلو",
        })));
        setSelectedRecipeId(nextRecipes[0]?.id || null);
        setRecipesLoaded(true);
      })
      .catch((error) => {
        console.error("Could not load saved recipes from IndexedDB.", error);
        if (active) setRecipesLoaded(true);
      });

    return () => {
      active = false;
    };
  }, [storageReady]);

  useEffect(() => {
    if (!storageReady || !recipesLoaded) return;
    setLocalRecord(recipesStorageKey, recipes).catch((error) => {
      console.error("Could not save recipes to IndexedDB.", error);
    });
  }, [recipes, recipesLoaded, storageReady]);

  useEffect(() => {
    setRatioAnchor({ id: null, value: "" });
    setRatioScaleTarget(null);
  }, [selectedRecipeId]);

  // ====== منطق محاسبات نسبت و تناسب ======
  const baseRatioTotals = useMemo(() => {
    if (!activeRecipe) return { totalWeight: 0, totalPrice: 0 };
    return activeRecipe.ingredients.reduce(
      (totals, item) => {
        const { weightInKg, rowCost } = calculateIngredientWeightAndCost(
          item.quantity,
          item.unit,
          item.price,
          item.name,
        );
        totals.totalWeight += weightInKg;
        totals.totalPrice += rowCost;
        return totals;
      },
      { totalWeight: 0, totalPrice: 0 },
    );
  }, [activeRecipe]);

  const allRecipePricesEntered = useMemo(() => {
    const pricedIngredients = activeRecipe?.ingredients.filter(
      (item) => number(item.quantity) > 0,
    );
    return Boolean(
      pricedIngredients?.length &&
      pricedIngredients.every(
        (item) => item.priceEntered || number(item.price) > 0,
      ),
    );
  }, [activeRecipe]);

  const ratioFactor = useMemo(() => {
    if (ratioScaleTarget?.type === "count") {
      const baseCount = number(activeRecipe?.baseCount);
      if (ratioScaleTarget.value === "" || baseCount <= 0) return 1;
      return number(ratioScaleTarget.value) / baseCount;
    }
    if (ratioScaleTarget?.type === "weight") {
      if (ratioScaleTarget.value === "" || baseRatioTotals.totalWeight <= 0)
        return 1;
      return number(ratioScaleTarget.value) / baseRatioTotals.totalWeight;
    }
    if (ratioScaleTarget?.type === "price") {
      if (
        ratioScaleTarget.value === "" ||
        !allRecipePricesEntered ||
        baseRatioTotals.totalPrice <= 0
      ) {
        return 1;
      }
      return number(ratioScaleTarget.value) / baseRatioTotals.totalPrice;
    }
    if (ratioScaleTarget?.type !== "ingredient") return 1;
    if (!activeRecipe || !ratioAnchor.id || ratioAnchor.value === "") return 1;
    const targetItem = activeRecipe.ingredients.find(
      (item) => item.id === ratioAnchor.id,
    );
    if (!targetItem || number(targetItem.quantity) === 0) return 1;
    const inputVal = number(ratioAnchor.value);
    return inputVal / number(targetItem.quantity);
  }, [
    activeRecipe,
    allRecipePricesEntered,
    baseRatioTotals,
    ratioAnchor,
    ratioScaleTarget,
  ]);

  const updateRecipeYield = (field, value) => {
    setRecipes((prev) =>
      prev.map((recipe) =>
        recipe.id === selectedRecipeId
          ? {
              ...recipe,
              [field]: value,
            }
          : recipe,
      ),
    );
  };

  const calculatedRatioIngredients = useMemo(() => {
    if (!activeRecipe) return [];
    return activeRecipe.ingredients.map((item) => {
      const isAnchor =
        ratioScaleTarget?.type === "ingredient" && item.id === ratioAnchor.id;
      const baseQty = number(item.quantity);
      const computedQty =
        isAnchor && ratioAnchor.value !== ""
          ? number(ratioAnchor.value)
          : Number((baseQty * ratioFactor).toFixed(3));

      const itemPrice = number(item.price);
      const { weightInKg, rowCost } = calculateIngredientWeightAndCost(
        computedQty,
        item.unit,
        itemPrice,
        item.name,
      );

      return {
        ...item,
        calculatedQuantity: computedQty,
        weightInKg,
        rowCost,
      };
    });
  }, [activeRecipe, ratioFactor, ratioAnchor, ratioScaleTarget]);

  // مجموع وزن و قیمت کل مواد در ماشین‌حساب تناسب
  const ratioTotals = useMemo(() => {
    let totalWeight = 0;
    let totalPrice = 0;
    calculatedRatioIngredients.forEach((item) => {
      totalWeight += item.weightInKg;
      totalPrice += item.rowCost;
    });
    return { totalWeight, totalPrice };
  }, [calculatedRatioIngredients]);

  const updateRecipeBaseItem = (ingId, field, val) => {
    setRecipes((prev) =>
      prev.map((r) =>
        r.id === selectedRecipeId
          ? {
              ...r,
              ingredients: r.ingredients.map((ing) => {
                if (ing.id !== ingId) return ing;

                const isEgg = (field === "name" ? val : ing.name).includes(
                  "تخم",
                );
                const nextUnit = field === "unit" ? val : ing.unit;
                if (
                  field === "quantity" &&
                  isEgg &&
                  nextUnit === "عدد" &&
                  val !== "" &&
                  !Number.isInteger(Number(val))
                ) {
                  return ing;
                }

                const updated = {
                  ...ing,
                  [field]:
                    field === "quantity" || field === "price"
                      ? number(val)
                      : val,
                };
                if (field === "price") updated.priceEntered = val !== "";
                if (
                  isEgg &&
                  nextUnit === "عدد" &&
                  (field === "unit" || field === "name")
                ) {
                  updated.quantity = Math.ceil(number(ing.quantity));
                }
                return updated;
              }),
            }
          : r,
      ),
    );
  };

  const addRecipeBaseItem = () => {
    setRecipes((prev) =>
      prev.map((r) =>
        r.id === selectedRecipeId
          ? {
              ...r,
              ingredients: [
                ...r.ingredients,
                {
                  id: Date.now() + Math.random(),
                  name: "",
                  quantity: 0,
                  unit: "کیلوگرم",
                  price: 0,
                },
              ],
            }
          : r,
      ),
    );
  };

  const removeRecipeBaseItem = (ingId) => {
    setRecipes((prev) =>
      prev.map((r) =>
        r.id === selectedRecipeId
          ? {
              ...r,
              ingredients: r.ingredients.filter((ing) => ing.id !== ingId),
            }
          : r,
      ),
    );
  };

  const createNewRecipe = (e) => {
    e.preventDefault();
    const name = newRecipeTitle.trim();
    if (!name) return;
    const newRec = {
      id: `recipe-${Date.now()}`,
      name,
      ingredients: [
        {
          id: Date.now(),
          name: "گوشت",
          quantity: 1,
          unit: "کیلوگرم",
          price: 0,
        },
      ],
      baseCount: 1,
      baseUnit: "کیلو",
    };
    setRecipes((prev) => [...prev, newRec]);
    setSelectedRecipeId(newRec.id);
    setNewRecipeTitle("");
    setRatioMode("edit-recipe");
  };

  const deleteCurrentRecipe = () => {
    if (!activeRecipe) return;
    if (
      !window.confirm(
        `آیا از حذف دستور ثبت‌شده «${activeRecipe.name}» مطمئن هستید؟`,
      )
    )
      return;
    const remaining = recipes.filter((r) => r.id !== activeRecipe.id);
    setRecipes(remaining);
    setSelectedRecipeId(remaining.length > 0 ? remaining[0].id : null);
  };

  return {
    recipes,
    setRecipes,
    selectedRecipeId,
    setSelectedRecipeId,
    newRecipeTitle,
    setNewRecipeTitle,
    ratioMode,
    setRatioMode,
    activeRecipe,
    ratioAnchor,
    setRatioAnchor,
    ratioScaleTarget,
    setRatioScaleTarget,
    baseRatioTotals,
    allRecipePricesEntered,
    ratioFactor,
    calculatedRatioIngredients,
    ratioTotals,
    recipesLoaded,
    updateRecipeBaseItem,
    addRecipeBaseItem,
    removeRecipeBaseItem,
    createNewRecipe,
    deleteCurrentRecipe,
    updateRecipeYield,
  };
}
