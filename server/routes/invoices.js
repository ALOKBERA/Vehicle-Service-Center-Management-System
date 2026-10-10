const express = require('express');
const router = express.Router();
const {
  createInvoice,
  getInvoices,
  getInvoiceById,
  markInvoicePaid,
} = require('../controllers/invoiceController');
const auth = require('../middleware/auth');
const role = require('../middleware/role');

router.use(auth);

router.post('/', role('admin'), createInvoice);
router.get('/', role('customer', 'admin'), getInvoices);
router.get('/:id', role('customer', 'admin'), getInvoiceById);
router.put('/:id/pay', role('admin'), markInvoicePaid);

module.exports = router;
