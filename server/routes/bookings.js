const express = require('express');
const router = express.Router();
const {
  createBooking,
  getBookings,
  getBookingById,
  cancelBooking,
  assignMechanic,
  updateStatus,
} = require('../controllers/bookingController');
const auth = require('../middleware/auth');
const role = require('../middleware/role');

router.use(auth);

router.post('/', role('customer'), createBooking);
router.get('/', getBookings);
router.get('/:id', getBookingById);
router.put('/:id/cancel', role('customer', 'admin'), cancelBooking);
router.put('/:id/assign', role('admin'), assignMechanic);
router.put('/:id/status', role('mechanic'), updateStatus);

module.exports = router;
