const { sanitizeString } = require("../../utils/sanitize");
const { createCartService } = require("./service");

const createCartController = (collections) => {
  const service = createCartService(collections);

  return {
    my: async (req, res) => {
      const cartItems = await service.findByBuyer(req.currentUser.email);
      res.send(cartItems);
    },
    add: async (req, res) => {
      const payload = req.body || {};
      const productId = sanitizeString(payload.productId || payload._id);
      if (!productId) return res.status(400).send({ error: true, message: "product id is required" });

      const quantityToAdd = Number(payload.quantity) > 0 ? Number(payload.quantity) : 1;
      const now = new Date().toISOString();
      const result = await service.upsertItem(req.currentUser.email, productId, payload, quantityToAdd, now);
      res.send(result);
    },
    patchQuantity: async (req, res) => {
      const productId = sanitizeString(req.params.productId);
      const quantity = Number(req.body.quantity);
      if (!productId) return res.status(400).send({ error: true, message: "product id is required" });
      if (!Number.isFinite(quantity) || quantity < 1) return res.status(400).send({ error: true, message: "quantity must be at least 1" });

      const result = await service.updateQuantity(req.currentUser.email, productId, quantity);
      res.send(result);
    },
    delete: async (req, res) => {
      const productId = sanitizeString(req.params.productId);
      if (!productId) return res.status(400).send({ error: true, message: "product id is required" });
      const result = await service.deleteItem(req.currentUser.email, productId);
      res.send(result);
    },
    clearMy: async (req, res) => {
      const result = await service.clearCart(req.currentUser.email);
      res.send(result);
    },
  };
};

module.exports = { createCartController };
