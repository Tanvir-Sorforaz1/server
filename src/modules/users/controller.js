const { createUsersService } = require("./service");
const { sanitizeString } = require("../../utils/sanitize");

const createUsersController = (collections, adminEmails) => {
  const service = createUsersService(collections, adminEmails);

  return {
    sync: async (req, res) => {
      try {
        const payload = req.body || {};
        const email = sanitizeString(payload.email);
        if (!email) return res.status(400).send({ error: true, message: "email is required" });

        const data = await service.sync(payload);
        res.send(data);
      } catch (err) {
        res.status(err.status || 500).send({ error: true, message: err.message });
      }
    },
    me: async (req, res) => res.send(req.currentUser),
    list: async (req, res) => {
      try {
        const users = await service.findAll();
        res.send(users);
      } catch (err) {
        res.status(500).send({ error: true, message: err.message });
      }
    },
    applySeller: async (req, res) => {
      try {
        const result = await service.applySeller(req.currentUser.email, req.body, req.currentUser);
        res.send(result);
      } catch (err) {
        res.status(err.status || 500).send({ error: true, message: err.message });
      }
    },
    patchVerification: async (req, res) => {
      try {
        const { id } = req.params;
        const { decision } = req.body;
        const result = await service.patchVerification(id, decision);
        res.send(result);
      } catch (err) {
        res.status(err.status || 500).send({ error: true, message: err.message });
      }
    },
    patchStatus: async (req, res) => {
      try {
        const { id } = req.params;
        const status = sanitizeString(req.body.status);
        const result = await service.patchStatus(id, status, req.body.blockedReason);
        res.send(result);
      } catch (err) {
        res.status(err.status || 500).send({ error: true, message: err.message });
      }
    },
  };
};

module.exports = { createUsersController };
