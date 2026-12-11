import { DataTypes, Model, Sequelize } from "sequelize";
import type { DatabaseModels } from "./index";

class Unit extends Model {
  declare unitId: number;
  declare name: string;
  declare abbreviation: string;
  declare type: string;
  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date;

  static associate(models: DatabaseModels) {
    Unit.hasMany(models.recipeIngredient, {
      foreignKey: "unitId",
      as: "recipeEntries",
    });
    Unit.hasMany(models.shoppingListItem, {
      foreignKey: "unitId",
      as: "shoppingListUnits",
    });
    Unit.hasMany(models.unitConversionFactor, {
      foreignKey: "unitId",
      as: "conversionFactors",
    });
    Unit.hasMany(models.pantryIngredient, {
      foreignKey: "unitId",
      as: "pantryIngredients",
    });
  }
}

export default (sequelize: Sequelize) => {
  Unit.init(
    {
      unitId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(40),
        allowNull: true,
      },
      abbreviation: {
        type: DataTypes.STRING(5),
        allowNull: true,
      },
      type: {
        type: DataTypes.ENUM("Mass", "Volume"),
        defaultValue: "Mass",
        allowNull: false,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    { sequelize, modelName: "Unit", tableName: "Units", paranoid: true },
  );
  return Unit;
};
