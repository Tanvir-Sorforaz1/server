const createCartService = (collections) => {
  const cartsCollection = collections.cartsCollection;

  return {
    findByBuyer: async (buyerEmail) => cartsCollection.find({ buyerEmail }).sort({ updatedAt: -1 }).toArray(),
    upsertItem: async (buyerEmail, productId, payload, quantityToAdd, now) => cartsCollection.updateOne(
      { buyerEmail, productId },
      {
        $set: {
          buyerEmail,
          productId,
          name: payload.name,
          image: payload.image,
          price: Number(payload.price) || 0,
          sellerName: payload.sellerName,
          sellerEmail: payload.sellerEmail,
          stock: Number(payload.stock) || 0,
          updatedAt: now,
        },
        $inc: { quantity: quantityToAdd },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    ),
    updateQuantity: async (buyerEmail, productId, quantity) => cartsCollection.updateOne({ buyerEmail, productId }, { $set: { quantity, updatedAt: new Date().toISOString() } }),
    deleteItem: async (buyerEmail, productId) => cartsCollection.deleteOne({ buyerEmail, productId }),
    clearCart: async (buyerEmail) => cartsCollection.deleteMany({ buyerEmail }),
  };
};

module.exports = { createCartService };
