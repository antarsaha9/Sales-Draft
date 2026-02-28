export const itemCatalog = {
  "Bumchum 24": { price: 13, baseUnit: "piece" },
  "Bumchum 26": { price: 15, baseUnit: "piece" },
  "Bumchum 28": { price: 17, baseUnit: "piece" },
  "Bumchum 30": { price: 19, baseUnit: "piece" },
  "Bumchum 32": { price: 21, baseUnit: "piece" },
  "Bumchum 34": { price: 23, baseUnit: "piece" },
  "Bumchum 36": { price: 25, baseUnit: "piece" },
  "Bumchum 40": { price: 27, baseUnit: "piece" },
  "Bumchum 42": { price: 29, baseUnit: "piece" },
  "Shirt S":    { price: 350, baseUnit: "piece" },
  "Shirt M":    { price: 360, baseUnit: "piece" },
  "Shirt L":    { price: 370, baseUnit: "piece" },
  "Shirt XL":   { price: 380, baseUnit: "piece" },
  "Shirt XXL":  { price: 390, baseUnit: "piece" },
  "Shoe 6":     { price: 850, baseUnit: "pair" },
  "Shoe 7":     { price: 850, baseUnit: "pair" },
  "Shoe 8":     { price: 900, baseUnit: "pair" },
  "Shoe 9":     { price: 900, baseUnit: "pair" },
  "Shoe 10":    { price: 950, baseUnit: "pair" },
};

export const unitMap = { piece: 1, dozen: 12, pair: 1 };

export const sets = {
  bumchum: ["Bumchum 24","Bumchum 26","Bumchum 28","Bumchum 30","Bumchum 32","Bumchum 34","Bumchum 36","Bumchum 40","Bumchum 42"],
  shirt:   ["Shirt S","Shirt M","Shirt L","Shirt XL","Shirt XXL"],
  shoe:    ["Shoe 6","Shoe 7","Shoe 8","Shoe 9","Shoe 10"],
};

export function computeRowTotal(qty, rate, qtyUnit, rateUnit) {
  return qty * unitMap[qtyUnit] * (rate / unitMap[rateUnit]);
}
