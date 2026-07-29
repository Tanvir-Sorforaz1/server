
//for DNS resolution issues in some environments, we can set custom DNS servers
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);



require("dotenv").config();

const { createMongoClient } = require("./config/db");
const { createApp } = require("./app");

const port = process.env.PORT || 5000;

async function run() {
  const uri = process.env.MONGODB_URI || `mongodb+srv://${process.env.MONGODB_USER}:${process.env.MONGODB_PASS}@cluster0.67k8bfg.mongodb.net/?appName=Cluster0`;
  const client = createMongoClient(uri);
  await client.connect();

  const databaseName = process.env.DB_NAME || "mangoMart";
  const database = client.db(databaseName);

  const collections = {
    usersCollection: database.collection("users"),
    productsCollection: database.collection("products"),
    cartsCollection: database.collection("carts"),
    ordersCollection: database.collection("orders"),
    reviewsCollection: database.collection("reviews"),
    categoriesCollection: database.collection("categories"),
    testimonialsCollection: database.collection("testimonials"),
    paymentsCollection: database.collection("payments"),
  };

  await database.command({ ping: 1 });
  console.log("Connected to MongoDB");

  const adminEmails = (process.env.ADMIN_EMAILS || "tanvirsf826@gmail.com").split(",").map((s) => s.trim()).filter(Boolean);

  const ctx = { collections, adminEmails };
  const app = createApp(ctx);

  app.listen(port, () => console.log(`MangoMart server listening on port ${port}`));
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
