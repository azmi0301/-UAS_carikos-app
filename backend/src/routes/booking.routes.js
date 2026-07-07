const router = require('express').Router();
const { createBooking, getMyBookings, getBookingById, cancelBooking } = require('../controllers/booking.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.post('/',           authenticate, createBooking);
router.get('/my',          authenticate, getMyBookings);
router.get('/:id',         authenticate, getBookingById);
router.patch('/:id/cancel', authenticate, cancelBooking);

module.exports = router;