import { DataTypes, QueryInterface } from "sequelize";

export default {
  async up(queryInterface: QueryInterface) {
    await queryInterface.addColumn("PantryIngredients", "unitId", {
      type: DataTypes.INTEGER,
      allowNull: false,
    });
  },

  async down(queryInterface: QueryInterface) {
    await queryInterface.removeColumn("PantryIngredients", "unitId");
  },
};
