const sanitizeString = (value = "") => String(value).replace(/[<>]/g, "").trim();

const sanitizeProduct = (payload = {}) => ({
  name: sanitizeString(payload.name),
  variety: sanitizeString(payload.variety),
  category: sanitizeString(payload.category),
  qualityGrade: sanitizeString(payload.qualityGrade),
  description: sanitizeString(payload.description),
  image: sanitizeString(payload.image),
  season: sanitizeString(payload.season),
  sellerId: sanitizeString(payload.sellerId),
  sellerName: sanitizeString(payload.sellerName),
  sellerEmail: sanitizeString(payload.sellerEmail),
  price: Number(payload.price) || 0,
  stock: Number(payload.stock) || 0,
  minOrder: Number(payload.minOrder) || 1,
  origin: sanitizeString(payload.origin),
  approved: Boolean(payload.approved),
  featured: Boolean(payload.featured),
  rating: Number(payload.rating) || 0,
  reviewCount: Number(payload.reviewCount) || 0,
  createdAt: payload.createdAt || new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

const sanitizeOrder = (payload = {}) => ({
  buyerEmail: sanitizeString(payload.buyerEmail),
  buyerName: sanitizeString(payload.buyerName),
  buyerPhone: sanitizeString(payload.buyerPhone),
  shippingAddress: sanitizeString(payload.shippingAddress),
  note: sanitizeString(payload.note),
  paymentStatus: sanitizeString(payload.paymentStatus || "pending"),
  fulfillmentStatus: sanitizeString(payload.fulfillmentStatus || "processing"),
  transactionId: sanitizeString(payload.transactionId),
  total: Number(payload.total) || 0,
  createdAt: payload.createdAt || new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  items: Array.isArray(payload.items)
    ? payload.items.map((item) => ({
        productId: sanitizeString(item.productId),
        productName: sanitizeString(item.productName),
        sellerEmail: sanitizeString(item.sellerEmail),
        quantity: Number(item.quantity) || 0,
        price: Number(item.price) || 0,
      }))
    : [],
});

module.exports = { sanitizeString, sanitizeProduct, sanitizeOrder };
