import { DataTypes, QueryInterface } from "sequelize";

export default {
  async up(queryInterface: QueryInterface) {
    await queryInterface.addColumn("ShoppingListItems", "unitId", {
      type: DataTypes.INTEGER,
      allowNull: false,
    });
  },

  async down(queryInterface: QueryInterface) {
    await queryInterface.removeColumn("ShoppingListItems", "unitId");
  },
};
