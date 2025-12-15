const swaggerJsdoc = require("swagger-jsdoc");

const port = process.env.Port || 8000;

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Restauration / E-commerce API",
      version: "1.0.0",
      description:
        "Documentation des endpoints backend (auth, utilisateurs, produits, commandes).",
    },
    servers: [
      {
        url: `http://localhost:${port}/api`,
        description: "Local",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            email: { type: "string" },
            role: { type: "string", enum: ["user", "admin"] },
            createdAt: { type: "string" },
            updatedAt: { type: "string" },
          },
        },
        Product: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            description: { type: "string" },
            price: { type: "number" },
            images: { type: "array", items: { type: "string" } },
            category: { type: "string" },
            subCategory: { type: "string" },
            sizes: { type: "array", items: { type: "string" } },
            bestseller: { type: "boolean" },
            createdAt: { type: "string" },
            updatedAt: { type: "string" },
          },
        },
        OrderItem: {
          type: "object",
          properties: {
            product: { type: "string" },
            quantity: { type: "number" },
            size: { type: "string" },
            price: { type: "number" },
          },
        },
        Order: {
          type: "object",
          properties: {
            _id: { type: "string" },
            user: { type: "string" },
            items: { type: "array", items: { $ref: "#/components/schemas/OrderItem" } },
            status: {
              type: "string",
              enum: [
                "pending",
                "confirmed",
                "preparing",
                "out-for-delivery",
                "delivered",
                "cancelled",
              ],
            },
            total: { type: "number" },
            notes: { type: "string" },
            deliveryAddress: { type: "string" },
            createdAt: { type: "string" },
            updatedAt: { type: "string" },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
    paths: {
      "/auth/signup": {
        post: {
          tags: ["Auth"],
          summary: "Créer un compte utilisateur",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["name", "email", "password"],
                  properties: {
                    name: { type: "string" },
                    email: { type: "string" },
                    password: { type: "string" },
                    role: { type: "string", enum: ["user", "admin"] },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: "Utilisateur créé (token retourné)" },
          },
        },
      },
      "/auth/login": {
        post: {
          tags: ["Auth"],
          summary: "Connexion utilisateur",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["email", "password"],
                  properties: {
                    email: { type: "string" },
                    password: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Token JWT" },
          },
        },
      },
      "/users": {
        get: {
          tags: ["Users"],
          summary: "Lister les utilisateurs (admin)",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Liste des utilisateurs" } },
        },
        post: {
          tags: ["Users"],
          summary: "Créer un utilisateur (admin)",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/User",
                },
              },
            },
          },
          responses: { 201: { description: "Utilisateur créé" } },
        },
      },
      "/users/{id}": {
        get: {
          tags: ["Users"],
          summary: "Obtenir un utilisateur (admin)",
          security: [{ bearerAuth: [] }],
          parameters: [
            { in: "path", name: "id", required: true, schema: { type: "string" } },
          ],
          responses: { 200: { description: "Utilisateur" }, 404: { description: "Not found" } },
        },
        patch: {
          tags: ["Users"],
          summary: "Mettre à jour un utilisateur (admin)",
          security: [{ bearerAuth: [] }],
          parameters: [
            { in: "path", name: "id", required: true, schema: { type: "string" } },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    email: { type: "string" },
                    role: { type: "string", enum: ["user", "admin"] },
                    password: { type: "string" },
                  },
                },
              },
            },
          },
          responses: { 200: { description: "Mis à jour" }, 404: { description: "Not found" } },
        },
        delete: {
          tags: ["Users"],
          summary: "Supprimer un utilisateur (admin)",
          security: [{ bearerAuth: [] }],
          parameters: [
            { in: "path", name: "id", required: true, schema: { type: "string" } },
          ],
          responses: { 204: { description: "Supprimé" } },
        },
      },
      "/products": {
        get: {
          tags: ["Products"],
          summary: "Lister les produits",
          responses: { 200: { description: "Liste des produits" } },
        },
        post: {
          tags: ["Products"],
          summary: "Créer un produit (admin)",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Product",
                },
              },
            },
          },
          responses: { 201: { description: "Produit créé" } },
        },
      },
      "/products/{id}": {
        get: {
          tags: ["Products"],
          summary: "Obtenir un produit",
          parameters: [
            { in: "path", name: "id", required: true, schema: { type: "string" } },
          ],
          responses: { 200: { description: "Produit" }, 404: { description: "Not found" } },
        },
        patch: {
          tags: ["Products"],
          summary: "Mettre à jour un produit (admin)",
          security: [{ bearerAuth: [] }],
          parameters: [
            { in: "path", name: "id", required: true, schema: { type: "string" } },
          ],
          responses: { 200: { description: "Mis à jour" }, 404: { description: "Not found" } },
        },
        delete: {
          tags: ["Products"],
          summary: "Supprimer un produit (admin)",
          security: [{ bearerAuth: [] }],
          parameters: [
            { in: "path", name: "id", required: true, schema: { type: "string" } },
          ],
          responses: { 204: { description: "Supprimé" }, 404: { description: "Not found" } },
        },
      },
      "/orders": {
        get: {
          tags: ["Orders"],
          summary: "Lister toutes les commandes (admin)",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Liste des commandes" } },
        },
        post: {
          tags: ["Orders"],
          summary: "Créer une commande (user ou admin)",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    userId: { type: "string", description: "Optionnel si admin" },
                    items: {
                      type: "array",
                      items: { $ref: "#/components/schemas/OrderItem" },
                    },
                    notes: { type: "string" },
                    deliveryAddress: { type: "string" },
                  },
                  required: ["items"],
                },
              },
            },
          },
          responses: { 201: { description: "Commande créée" } },
        },
      },
      "/orders/me": {
        get: {
          tags: ["Orders"],
          summary: "Lister mes commandes (user)",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Commandes de l'utilisateur connecté" } },
        },
      },
      "/orders/{id}/status": {
        patch: {
          tags: ["Orders"],
          summary: "Mettre à jour le statut (admin)",
          security: [{ bearerAuth: [] }],
          parameters: [
            { in: "path", name: "id", required: true, schema: { type: "string" } },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: {
                      type: "string",
                      enum: [
                        "pending",
                        "confirmed",
                        "preparing",
                        "out-for-delivery",
                        "delivered",
                        "cancelled",
                      ],
                    },
                  },
                  required: ["status"],
                },
              },
            },
          },
          responses: { 200: { description: "Statut mis à jour" } },
        },
      },
    },
  },
  apis: [],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;

