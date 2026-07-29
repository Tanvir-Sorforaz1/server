const { ObjectId } = require("mongodb");

const createOrdersService = (collections) => {
  const ordersCollection = collections.ordersCollection;
  const cartsCollection = collections.cartsCollection;

  return {
    findAll: async () => ordersCollection.find().sort({ createdAt: -1 }).toArray(),
    findByBuyer: async (buyerEmail) => ordersCollection.find({ buyerEmail }).sort({ createdAt: -1 }).toArray(),
    findBySeller: async (query) => ordersCollection.find(query).sort({ createdAt: -1 }).toArray(),
    create: async (order) => {
      const result = await ordersCollection.insertOne(order);
      await cartsCollection.deleteMany({ buyerEmail: order.buyerEmail, productId: { $in: order.items.map((i) => i.productId) } });
      return result;
    },
    updateStatus: async (id, update) => ordersCollection.updateOne({ _id: new ObjectId(id) }, { $set: update }),
    findOne: async (id) => ordersCollection.findOne({ _id: new ObjectId(id) }),
  };
};

module.exports = { createOrdersService };
