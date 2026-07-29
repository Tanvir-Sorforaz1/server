const express = require("express");
const { createUsersController } = require("./controller");
const { verifyJwt, attachCurrentUser, verifyRoles } = require("../../middleware/authMiddleware");

const registerUserRoutes = (app, ctx) => {
  const { collections, adminEmails } = ctx;
  const controller = createUsersController(collections, adminEmails);

  app.put("/users/sync", controller.sync);
  app.get("/users/me", verifyJwt, attachCurrentUser(collections.usersCollection), controller.me);
  app.get("/users", verifyJwt, attachCurrentUser(collections.usersCollection), verifyRoles("admin"), controller.list);
  app.post("/users/apply-seller", verifyJwt, attachCurrentUser(collections.usersCollection), controller.applySeller);
  app.patch("/users/:id/verification", verifyJwt, attachCurrentUser(collections.usersCollection), verifyRoles("admin"), controller.patchVerification);
  app.patch("/users/:id/status", verifyJwt, attachCurrentUser(collections.usersCollection), verifyRoles("admin"), controller.patchStatus);
};

module.exports = registerUserRoutes;
