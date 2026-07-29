const { sanitizeString } = require("../../utils/sanitize");
const { createReviewsService } = require("./service");

const createReviewsController = (collections) => {
  const service = createReviewsService(collections);

  return {
    list: async (req, res) => {
      const query = req.query.productId ? { productId: sanitizeString(req.query.productId) } : {};
      const reviews = await service.find(query);
      res.send(reviews);
    },
    create: async (req, res) => {
      const review = {
        productId: sanitizeString(req.body.productId),
        productName: sanitizeString(req.body.productName),
        reviewerEmail: req.currentUser.email,
        reviewerName: req.currentUser.name,
        rating: Number(req.body.rating) || 0,
        comment: sanitizeString(req.body.comment),
        createdAt: new Date().toISOString(),
      };

      if (!review.productId || !review.rating) return res.status(400).send({ error: true, message: "product and rating are required" });

      const result = await service.create(review);
      res.send(result);
    },
  };
};

module.exports = { createReviewsController };
