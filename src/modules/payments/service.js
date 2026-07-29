const createPaymentsService = (collections) => {
  const paymentsCollection = collections.paymentsCollection;

  return {
    record: async (payment) => paymentsCollection.insertOne(payment),
  };
};

module.exports = { createPaymentsService };
