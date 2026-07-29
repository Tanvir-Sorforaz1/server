const { verifyJwt, attachCurrentUser, verifyRoles } = require("../../middleware/authMiddleware");
const { createAnalyticsController } = require("./controller");

const registerAnalyticsRoutes = (app, ctx) => {
  const controller = createAnalyticsController(ctx.collections);

  app.get("/analytics/admin", verifyJwt, attachCurrentUser(ctx.collections.usersCollection), verifyRoles("admin"), controller.admin);
  app.get("/analytics/seller", verifyJwt, attachCurrentUser(ctx.collections.usersCollection), verifyRoles("seller", "admin"), controller.seller);
  app.get("/analytics/buyer", verifyJwt, attachCurrentUser(ctx.collections.usersCollection), controller.buyer);
};

module.exports = registerAnalyticsRoutes;
