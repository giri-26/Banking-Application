const { executeFundTransfer } = require('../services/transferService');

async function createTransfer(req, res, next) {
  try {
    const {
      receiverAccountNumber,
      amount,
      description,
      confirm = true,
      idempotencyKey,
    } = req.body;

    const result = await executeFundTransfer({
      userId: req.user.id,
      receiverAccountNumber,
      amount,
      description,
      confirm,
      idempotencyKey,
      ipAddress: req.ip,
    });

    return res.status(201).json({
      success: true,
      message: 'Fund transfer completed successfully.',
      ...result,
    });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({
        success: false,
        message: err.message,
        dfa: err.dfa || null,
        existingTransaction: err.existingTransaction || null,
      });
    }
    return next(err);
  }
}

module.exports = { createTransfer };
