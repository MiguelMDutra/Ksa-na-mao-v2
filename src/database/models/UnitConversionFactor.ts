import { DataTypes, Model, Sequelize } from "sequelize";
import type { DatabaseModels } from "./index";

class UnitConversionFactor extends Model {
  declare unitId: number;
  declare ingredientId: number;
  declare equivalentAmount: number;

  static associate(models: DatabaseModels) {
    UnitConversionFactor.belongsTo(models.ingredient, {
      foreignKey: "ingredientId",
      as: "ingredient",
    });

    UnitConversionFactor.belongsTo(models.unit, {
      foreignKey: "unitId",
      as: "unit",
    });
  }
}

export default (sequelize: Sequelize) => {
  UnitConversionFactor.init(
    {
      unitId: {
        type: DataTypes.INTEGER,
        references: {
          model: "Units",
          key: "unitId",
        },
        allowNull: false,
        primaryKey: true,
      },
      ingredientId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        references: {
          model: "Ingredients",
          key: "ingredientId",
        },
      },
      equivalentAmount: {
        type: DataTypes.DECIMAL,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "UnitConversionFactor",
      tableName: "UnitConversionFactors",
    },
  );
  return UnitConversionFactor;
};
