const { ObjectId } = require("mongodb");

const createProductsService = (collections) => {
  const productsCollection = collections.productsCollection;
  const categoriesCollection = collections.categoriesCollection;
  const testimonialsCollection = collections.testimonialsCollection;

  return {
    find: async (query = {}) => productsCollection.find(query).sort({ createdAt: -1 }).toArray(),
    findWithFilters: async (filters) => productsCollection.find(filters).sort({ createdAt: -1 }).toArray(),
    findFeatured: async () => productsCollection.find({ approved: true, featured: true }).limit(6).toArray(),
    findSellerProducts: async (query) => productsCollection.find(query).sort({ createdAt: -1 }).toArray(),
    create: async (product) => productsCollection.insertOne(product),
    updateById: async (id, updated) => productsCollection.updateOne({ _id: new ObjectId(id) }, { $set: updated }),
    deleteById: async (id) => productsCollection.deleteOne({ _id: new ObjectId(id) }),
    getCategories: async () => categoriesCollection.find().sort({ name: 1 }).toArray(),
    getTestimonials: async () => testimonialsCollection.find().sort({ createdAt: -1 }).limit(12).toArray(),
    seedCategories: async (defaults) => {
      await categoriesCollection.deleteMany({});
      return categoriesCollection.insertMany(defaults);
    },
  };
};

module.exports = { createProductsService };
