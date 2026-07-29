const { sanitizeString, sanitizeProduct } = require("../../utils/sanitize");

const createProductsController = (collections) => {
  const service = require("./service").createProductsService(collections);

  return {
    list: async (req, res) => {
      try {
        const { minPrice, maxPrice, quality, seller, search, category } = req.query;
        const query = { $or: [{ approved: true }, { approved: "true" }, { approved: { $exists: false } }] };

        if (category) query.category = sanitizeString(category);
        if (quality) query.qualityGrade = sanitizeString(quality);
        if (seller) query.sellerEmail = sanitizeString(seller);
        if (search) {
          query.$or = [
            { name: { $regex: sanitizeString(search), $options: "i" } },
            { variety: { $regex: sanitizeString(search), $options: "i" } },
          ];
        }

        if (minPrice || maxPrice) {
          query.price = {};
          if (minPrice) query.price.$gte = Number(minPrice);
          if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        const products = await service.find(query);
        res.send(products);
      } catch (err) {
        res.status(500).send({ error: true, message: err.message });
      }
    },
    featured: async (req, res) => {
      try {
        const products = await service.findFeatured();
        res.send(products);
      } catch (err) {
        res.status(500).send({ error: true, message: err.message });
      }
    },
    sellerMy: async (req, res) => {
      try {
        const query = req.currentUser.role === "admin" ? {} : { sellerEmail: req.currentUser.email };
        const products = await service.findSellerProducts(query);
        res.send(products);
      } catch (err) {
        res.status(500).send({ error: true, message: err.message });
      }
    },
    create: async (req, res) => {
      try {
        const product = sanitizeProduct({ ...req.body, sellerId: String(req.currentUser._id), sellerName: req.currentUser.name, sellerEmail: req.currentUser.email, approved: req.currentUser.role === "admin" });
        const result = await service.create(product);
        res.send(result);
      } catch (err) {
        res.status(500).send({ error: true, message: err.message });
      }
    },
    update: async (req, res) => {
      try {
        const { id } = req.params;
        const existing = await collections.productsCollection.findOne({ _id: new (require("mongodb").ObjectId)(id) });
        if (!existing) return res.status(404).send({ error: true, message: "product not found" });
        if (req.currentUser.role !== "admin" && existing.sellerEmail !== req.currentUser.email) return res.status(403).send({ error: true, message: "forbidden access" });

        const updatedProduct = sanitizeProduct({ ...existing, ...req.body });
        const result = await service.updateById(id, updatedProduct);
        res.send(result);
      } catch (err) {
        res.status(500).send({ error: true, message: err.message });
      }
    },
    delete: async (req, res) => {
      try {
        const { id } = req.params;
        const existing = await collections.productsCollection.findOne({ _id: new (require("mongodb").ObjectId)(id) });
        if (!existing) return res.status(404).send({ error: true, message: "product not found" });
        if (req.currentUser.role !== "admin" && existing.sellerEmail !== req.currentUser.email) return res.status(403).send({ error: true, message: "forbidden access" });

        const result = await service.deleteById(id);
        res.send(result);
      } catch (err) {
        res.status(500).send({ error: true, message: err.message });
      }
    },
    categories: async (req, res) => {
      try {
        const categories = await service.getCategories();
        res.send(categories);
      } catch (err) {
        res.status(500).send({ error: true, message: err.message });
      }
    },
    testimonials: async (req, res) => {
      try {
        const testimonials = await service.getTestimonials();
        res.send(testimonials);
      } catch (err) {
        res.status(500).send({ error: true, message: err.message });
      }
    },
    seedCategories: async (req, res) => {
      try {
        const defaults = [
          { name: "Premium Export", qualityGrades: ["A+", "A"], season: "Apr-Jul" },
          { name: "Organic Orchard", qualityGrades: ["A", "B"], season: "May-Aug" },
          { name: "Everyday Table", qualityGrades: ["B", "C"], season: "Apr-Jun" },
        ];
        const result = await service.seedCategories(defaults);
        res.send(result);
      } catch (err) {
        res.status(500).send({ error: true, message: err.message });
      }
    },
  };
};

module.exports = { createProductsController };
