const { MongoClient, ServerApiVersion } = require("mongodb");

const createMongoClient = (uri) => {
  return new MongoClient(uri, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
    },
    connectTimeoutMS: 15000,
    serverSelectionTimeoutMS: 15000,
  });
};

module.exports = { createMongoClient };
