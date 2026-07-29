const createAnalyticsController = (collections) => {
  return {
    admin: async (req, res) => {
      const [users, orders, products, payments] = await Promise.all([
        collections.usersCollection.find().toArray(),
        collections.ordersCollection.find().toArray(),
        collections.productsCollection.find().toArray(),
        collections.paymentsCollection.find().toArray(),
      ]);

      res.send({
        totalUsers: users.length,
        totalSellers: users.filter((user) => user.role === "seller").length,
        pendingSellers: users.filter((user) => user.sellerVerification === "pending").length,
        blockedUsers: users.filter((user) => user.status === "blocked").length,
        totalOrders: orders.length,
        totalProducts: products.length,
        totalRevenue: payments.reduce((sum, payment) => sum + (payment.amount || 0), 0),
        monthlySales: orders.slice(0, 6).map((order) => ({ label: order.createdAt?.slice(0, 7) || "n/a", sales: order.total || 0 })),
      });
    },
    seller: async (req, res) => {
      const [products, orders] = await Promise.all([
        collections.productsCollection.find({ sellerEmail: req.currentUser.email }).toArray(),
        collections.ordersCollection.find({ "items.sellerEmail": req.currentUser.email }).toArray(),
      ]);

      const salesHistory = orders.map((order) => {
        const sellerItems = order.items.filter((item) => item.sellerEmail === req.currentUser.email);
        const revenue = sellerItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const quantity = sellerItems.reduce((sum, item) => sum + item.quantity, 0);
        return { label: order.createdAt?.slice(0, 10) || "n/a", revenue, quantity };
      });

      res.send({ totalProducts: products.length, availableStock: products.reduce((sum, product) => sum + (product.stock || 0), 0), totalOrders: orders.length, revenue: salesHistory.reduce((sum, item) => sum + item.revenue, 0), salesHistory });
    },
    buyer: async (req, res) => {
      const orders = await collections.ordersCollection.find({ buyerEmail: req.currentUser.email }).toArray();
      const spent = orders.reduce((sum, order) => sum + (order.total || 0), 0);
      const tracking = orders.slice(0, 4).map((order) => ({ id: String(order._id), fulfillmentStatus: order.fulfillmentStatus, paymentStatus: order.paymentStatus, total: order.total }));

      res.send({ totalOrders: orders.length, spent, tracking });
    },
  };
};

module.exports = { createAnalyticsController };
