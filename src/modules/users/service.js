const { ObjectId } = require("mongodb");

const createUsersService = (collections, adminEmails) => {
  const usersCollection = collections.usersCollection;

  return {
    findAll: async () => usersCollection.find().sort({ createdAt: -1 }).toArray(),
    findByEmail: async (email) => usersCollection.findOne({ email }),
    sync: async (payload) => {
      const email = String(payload.email || "").replace(/[<>]/g, "").trim();
      const existingUser = await usersCollection.findOne({ email });
      const derivedRole = adminEmails.includes(email) ? "admin" : existingUser?.role || "buyer";

      const userDocument = {
        name: String(payload.name || payload.displayName || email.split("@")[0]).replace(/[<>]/g, "").trim(),
        email,
        photoURL: String(payload.photoURL || "").replace(/[<>]/g, "").trim(),
        role: String(derivedRole) || "buyer",
        status: String(existingUser?.status || payload.status || "active") || "active",
        sellerVerification: String(existingUser?.sellerVerification || payload.sellerVerification || "not-requested") || "not-requested",
        phone: String(payload.phone || "").replace(/[<>]/g, "").trim(),
        updatedAt: new Date().toISOString(),
      };

      const result = await usersCollection.updateOne(
        { email },
        {
          $set: userDocument,
          $setOnInsert: { createdAt: new Date().toISOString(), blockedReason: "" },
        },
        { upsert: true }
      );

      const savedUser = await usersCollection.findOne({ email });
      return { result, user: savedUser };
    },
    applySeller: async (email, payload, currentUser) => {
      const storeName = String(payload.storeName || "").replace(/[<>]/g, "").trim();
      const orchardLocation = String(payload.orchardLocation || "").replace(/[<>]/g, "").trim();
      if (!storeName || !orchardLocation) {
        const err = new Error("store name and orchard location are required");
        err.status = 400;
        throw err;
      }

      const result = await usersCollection.updateOne(
        { email },
        {
          $set: {
            role: currentUser.role === "admin" ? "admin" : "buyer",
            sellerVerification: "pending",
            storeName,
            orchardLocation,
            farmCapacity: String(payload.farmCapacity || "").replace(/[<>]/g, "").trim(),
            updatedAt: new Date().toISOString(),
          },
        }
      );

      return result;
    },
    patchVerification: async (id, decision) => {
      if (!["approved", "rejected"].includes(decision)) {
        const err = new Error("invalid verification decision");
        err.status = 400;
        throw err;
      }

      const result = await usersCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: { role: decision === "approved" ? "seller" : "buyer", sellerVerification: decision, updatedAt: new Date().toISOString() } }
      );

      return result;
    },
    patchStatus: async (id, status, blockedReason) => {
      if (!["active", "blocked"].includes(status)) {
        const err = new Error("invalid account status");
        err.status = 400;
        throw err;
      }

      const result = await usersCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: { status, blockedReason: String(blockedReason || "").replace(/[<>]/g, "").trim(), updatedAt: new Date().toISOString() } }
      );

      return result;
    },
  };
};

module.exports = { createUsersService };
