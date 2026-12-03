export const toman = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 0 });
export const quantityFormat = new Intl.NumberFormat("fa-IR", {
  maximumFractionDigits: 3,
});

export const number = (value) => Number(value) || 0;

export const calculateIngredientWeightAndCost = (qty, unit, price, name = "") => {
  const quantity = number(qty);
  const unitPrice = number(price);
  const isEgg = name.includes("تخم");
  let weightInKg = 0;
  let rowCost = 0;

  if (unit === "کیلوگرم" || unit === "لیتر") weightInKg = quantity;
  else if (unit === "گرم") weightInKg = quantity / 1000;
  else if (unit === "عدد" && isEgg) weightInKg = quantity * 0.06;

  if (unit === "گرم") rowCost = (quantity * unitPrice) / 1000;
  else if (unit === "کیلوگرم" || unit === "لیتر") rowCost = quantity * unitPrice;
  else if (unit === "عدد") rowCost = isEgg ? quantity * 0.06 * unitPrice : quantity * unitPrice;

  return { weightInKg, rowCost };
};
