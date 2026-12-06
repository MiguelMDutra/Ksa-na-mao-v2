import swaggerJsdoc from "swagger-jsdoc";
import { userSwagger } from "@src/swagger/user-swagger/userSwagger";
import { pantrySwagger } from "@src/swagger/pantry-swagger/pantrySwagger";
import { pantryIngredientsSwagger } from "@src/swagger/pantry-swagger/pantryIngredientsSwagger";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Ksa-na-mao API",
      version: "0.1.0",
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
    paths: {
      ...userSwagger.paths,
      ...pantrySwagger.paths,
      ...pantryIngredientsSwagger.paths,
    },
  },
  apis: [],
};

export const allDoc = swaggerJsdoc(options);
