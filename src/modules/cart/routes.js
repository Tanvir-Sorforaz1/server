const { verifyJwt, attachCurrentUser } = require("../../middleware/authMiddleware");
const { createCartController } = require("./controller");

const registerCartRoutes = (app, ctx) => {
  const controller = createCartController(ctx.collections);

  app.get("/cart/my", verifyJwt, attachCurrentUser(ctx.collections.usersCollection), controller.my);
  app.post("/cart", verifyJwt, attachCurrentUser(ctx.collections.usersCollection), controller.add);
  app.patch("/cart/:productId", verifyJwt, attachCurrentUser(ctx.collections.usersCollection), controller.patchQuantity);
  app.delete("/cart/:productId", verifyJwt, attachCurrentUser(ctx.collections.usersCollection), controller.delete);
  app.delete("/cart/clear/my", verifyJwt, attachCurrentUser(ctx.collections.usersCollection), controller.clearMy);
};

module.exports = registerCartRoutes;
