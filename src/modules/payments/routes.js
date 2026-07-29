const { verifyJwt, attachCurrentUser } = require("../../middleware/authMiddleware");
const { createPaymentsController } = require("./controller");

const registerPaymentRoutes = (app, ctx) => {
  const controller = createPaymentsController(ctx.collections);

  app.post("/payments/create-payment-intent", verifyJwt, attachCurrentUser(ctx.collections.usersCollection), controller.createPaymentIntent);
  app.post("/payments/record", verifyJwt, attachCurrentUser(ctx.collections.usersCollection), controller.record);
};

module.exports = registerPaymentRoutes;
