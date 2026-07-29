const { verifyJwt, attachCurrentUser, verifyRoles } = require("../../middleware/authMiddleware");
const { createProductsController } = require("./controller");

const registerProductRoutes = (app, ctx) => {
  const controller = createProductsController(ctx.collections);

  app.get("/categories", controller.categories);
  app.get("/testimonials", controller.testimonials);
  app.put("/categories/seed", controller.seedCategories);

  app.get("/products", controller.list);
  app.get("/products/featured", controller.featured);

  app.get("/products/seller/my", verifyJwt, attachCurrentUser(ctx.collections.usersCollection), verifyRoles("seller", "admin"), controller.sellerMy);
  app.post("/products", verifyJwt, attachCurrentUser(ctx.collections.usersCollection), verifyRoles("seller", "admin"), controller.create);
  app.patch("/products/:id", verifyJwt, attachCurrentUser(ctx.collections.usersCollection), verifyRoles("seller", "admin"), controller.update);
  app.delete("/products/:id", verifyJwt, attachCurrentUser(ctx.collections.usersCollection), verifyRoles("seller", "admin"), controller.delete);
};

module.exports = registerProductRoutes;
