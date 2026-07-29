const { verifyJwt, attachCurrentUser } = require("../../middleware/authMiddleware");
const { createReviewsController } = require("./controller");

const registerReviewRoutes = (app, ctx) => {
  const controller = createReviewsController(ctx.collections);

  app.get("/reviews", controller.list);
  app.post("/reviews", verifyJwt, attachCurrentUser(ctx.collections.usersCollection), controller.create);
};

module.exports = registerReviewRoutes;
