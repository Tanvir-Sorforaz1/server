const { ObjectId } = require("mongodb");

const createReviewsService = (collections) => {
  const reviewsCollection = collections.reviewsCollection;
  const productsCollection = collections.productsCollection;

  return {
    find: async (query) => reviewsCollection.find(query).sort({ createdAt: -1 }).toArray(),
    create: async (review) => {
      const result = await reviewsCollection.insertOne(review);
      const productReviews = await reviewsCollection.find({ productId: review.productId }).toArray();
      const averageRating = productReviews.reduce((sum, item) => sum + item.rating, 0) / productReviews.length;
      await productsCollection.updateOne({ _id: new ObjectId(review.productId) }, { $set: { rating: Number(averageRating.toFixed(1)), reviewCount: productReviews.length } });
      return result;
    },
  };
};

module.exports = { createReviewsService };
