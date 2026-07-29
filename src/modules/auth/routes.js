const express = require("express");
const jwt = require("jsonwebtoken");
const { sanitizeString } = require("../../utils/sanitize");

const registerAuthRoutes = (app, { collections, adminEmails }) => {
  const usersCollection = collections.usersCollection;

  app.post("/jwt", async (req, res) => {
    const user = req.body || {};
    const email = sanitizeString(user.email);

    if (!email) {
      return res.status(400).send({ error: true, message: "email is required" });
    }

    const existingUser = await usersCollection.findOne({ email });
    const resolvedRole = adminEmails.includes(email) ? "admin" : existingUser?.role || "buyer";
    const token = jwt.sign(
      {
        email,
        role: resolvedRole,
        name: sanitizeString(user.name || existingUser?.name),
      },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "1d" }
    );

    res.send({ token });
  });
};

module.exports = registerAuthRoutes;
