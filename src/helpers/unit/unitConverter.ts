import AppError from "@src/core/errors/AppError.error";

export default (
  quantity: number,
  type?: string,
  abbreviation?: string,
  conversionFactor?: number,
): number => {
  if (type === "Mass") {
    if (abbreviation === "mg") return quantity / 1000;
    if (abbreviation === "kg") return quantity * 1000;

    return quantity;
  }

  if (type === "Volume") {
    if (abbreviation === "L") return quantity * 1000;

    return quantity;
  }

  if (conversionFactor === undefined) {
    throw new AppError("Conversão não encontrada.");
  }

  return conversionFactor * quantity;
};
