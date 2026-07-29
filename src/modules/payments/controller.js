const { createPaymentsService } = require("./service");
const stripe = require("../../config/stripe");

const createPaymentsController = (collections) => {
  const service = createPaymentsService(collections);

  return {
    createPaymentIntent: async (req, res) => {
      const amount = Math.round(Number(req.body.amount) * 100);

      if (!amount || amount < 100) return res.status(400).send({ error: true, message: "amount must be at least 1.00" });

      if (!process.env.STRIPE_SECRET_KEY) return res.send({ clientSecret: "demo-client-secret", isMock: true });

      const paymentIntent = await stripe.paymentIntents.create({ amount, currency: "usd", automatic_payment_methods: { enabled: true } });
      res.send({ clientSecret: paymentIntent.client_secret, isMock: false });
    },
    record: async (req, res) => {
      const payment = { orderId: String(req.body.orderId || "").replace(/[<>]/g, "").trim(), amount: Number(req.body.amount) || 0, buyerEmail: req.currentUser.email, transactionId: String(req.body.transactionId || "").replace(/[<>]/g, "").trim(), createdAt: new Date().toISOString() };
      const result = await service.record(payment);
      res.send(result);
    },
  };
};

module.exports = { createPaymentsController };
