const express = require("express");
const cors = require("cors");
const registerAuthRoutes = require("./modules/auth/routes");
const registerUserRoutes = require("./modules/users/routes");
const registerProductRoutes = require("./modules/products/routes");
const registerCartRoutes = require("./modules/cart/routes");
const registerOrderRoutes = require("./modules/orders/routes");
const registerReviewRoutes = require("./modules/reviews/routes");
const registerPaymentRoutes = require("./modules/payments/routes");
const registerAnalyticsRoutes = require("./modules/analytics/routes");

const createApp = (ctx) => {
  const app = express();
  app.use(
    cors({ origin: process.env.CLIENT_URL?.split(",") || true, credentials: true })
  );
  app.use(express.json());

  app.get("/", (req, res) => res.send({ service: "MangoMart API", status: "ok" }));
  app.get("/health", (req, res) => res.send({ status: "healthy", timestamp: new Date().toISOString() }));

  // register routes
  registerAuthRoutes(app, ctx);
  registerUserRoutes(app, ctx);
  registerProductRoutes(app, ctx);
  registerCartRoutes(app, ctx);
  registerOrderRoutes(app, ctx);
  registerReviewRoutes(app, ctx);
  registerPaymentRoutes(app, ctx);
  registerAnalyticsRoutes(app, ctx);

  return app;
};

module.exports = { createApp };
