const { sanitizeOrder, sanitizeString } = require("../../utils/sanitize");
const { createOrdersService } = require("./service");

const createOrdersController = (collections) => {
  const service = createOrdersService(collections);

  return {
    listAll: async (req, res) => {
      const orders = await service.findAll();
      res.send(orders);
    },
    listMy: async (req, res) => {
      const orders = await service.findByBuyer(req.currentUser.email);
      res.send(orders);
    },
    listSeller: async (req, res) => {
      const query = req.currentUser.role === "admin" ? {} : { "items.sellerEmail": req.currentUser.email };
      const orders = await service.findBySeller(query);
      res.send(orders);
    },
    create: async (req, res) => {
      try {
        const order = sanitizeOrder({ ...req.body, buyerEmail: req.currentUser.email, buyerName: req.currentUser.name });
        if (!order.items.length) return res.status(400).send({ error: true, message: "order items are required" });

        const result = await service.create(order);
        res.send(result);
      } catch (err) {
        res.status(500).send({ error: true, message: err.message });
      }
    },
    patchStatus: async (req, res) => {
      try {
        const { id } = req.params;
        const nextStatus = sanitizeString(req.body.fulfillmentStatus);
        const order = await service.findOne(id);
        if (!order) return res.status(404).send({ error: true, message: "order not found" });

        const sellerOwnsOrder = order.items.some((item) => item.sellerEmail === req.currentUser.email);
        if (req.currentUser.role !== "admin" && !sellerOwnsOrder) return res.status(403).send({ error: true, message: "forbidden access" });

        const result = await service.updateStatus(id, { fulfillmentStatus: nextStatus, updatedAt: new Date().toISOString() });
        res.send(result);
      } catch (err) {
        res.status(500).send({ error: true, message: err.message });
      }
    },
  };
};

module.exports = { createOrdersController };
