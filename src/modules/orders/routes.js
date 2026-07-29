const { verifyJwt, attachCurrentUser, verifyRoles } = require("../../middleware/authMiddleware");
const { createOrdersController } = require("./controller");

const registerOrderRoutes = (app, ctx) => {
  const controller = createOrdersController(ctx.collections);

  app.get("/orders", verifyJwt, attachCurrentUser(ctx.collections.usersCollection), verifyRoles("admin"), controller.listAll);
  app.get("/orders/my", verifyJwt, attachCurrentUser(ctx.collections.usersCollection), controller.listMy);
  app.get("/orders/seller", verifyJwt, attachCurrentUser(ctx.collections.usersCollection), verifyRoles("seller", "admin"), controller.listSeller);
  app.post("/orders", verifyJwt, attachCurrentUser(ctx.collections.usersCollection), controller.create);
  app.patch("/orders/:id/status", verifyJwt, attachCurrentUser(ctx.collections.usersCollection), verifyRoles("seller", "admin"), controller.patchStatus);
};

module.exports = registerOrderRoutes;
