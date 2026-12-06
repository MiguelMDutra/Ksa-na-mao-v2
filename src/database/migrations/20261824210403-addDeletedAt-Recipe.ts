import { DataTypes, QueryInterface } from "sequelize";

export default {
  async up(queryInterface: QueryInterface) {
    await queryInterface.addColumn("Recipes", "deletedAt", {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: Date,
    });
  },

  async down(queryInterface: QueryInterface) {
    await queryInterface.removeColumn("Recipes", "deletedAt");
  },
};
