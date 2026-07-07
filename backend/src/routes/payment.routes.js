const router = require('express').Router();
const { createPayment, confirmPayment } = require('../controllers/payment.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.post('/',            authenticate, createPayment);
router.patch('/:id/confirm', authenticate, confirmPayment);

module.exports = router;