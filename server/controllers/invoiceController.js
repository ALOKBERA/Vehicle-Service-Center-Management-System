const Invoice = require('../models/Invoice');
const Booking = require('../models/Booking');

// @desc    Create invoice for completed booking
// @route   POST /api/invoices
// @access  Private (Admin)
const createInvoice = async (req, res) => {
  try {
    const { bookingId, extraItems } = req.body;

    if (!bookingId) {
      return res.status(400).json({ message: 'Booking ID is required.' });
    }

    const booking = await Booking.findById(bookingId)
      .populate('serviceTypes')
      .populate('serviceType');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    if (booking.status !== 'Completed') {
      return res.status(400).json({ message: 'Invoices can only be generated for Completed bookings.' });
    }

    const existingInvoice = await Invoice.findOne({ booking: booking._id });
    if (existingInvoice) {
      return res.status(400).json({ message: 'An invoice for this booking has already been created.' });
    }

    // Base items from selected service types (with fallback to legacy single serviceType)
    const selectedServices =
      booking.serviceTypes && booking.serviceTypes.length > 0
        ? booking.serviceTypes
        : booking.serviceType
          ? [booking.serviceType]
          : [];

    const items = selectedServices.map((st) => ({
      description: `${st.name} (Base Service)`,
      amount: Number(st.basePrice),
    }));

    // Additional extra line items
    if (Array.isArray(extraItems)) {
      for (const item of extraItems) {
        if (item.description && !isNaN(item.amount) && Number(item.amount) > 0) {
          items.push({
            description: item.description.trim(),
            amount: Number(item.amount),
          });
        }
      }
    }

    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const taxPercent = 18;
    const taxAmount = Math.round((subtotal * 0.18) * 100) / 100;
    const total = Math.round((subtotal + taxAmount) * 100) / 100;

    const invoice = await Invoice.create({
      booking: booking._id,
      customer: booking.customer,
      items,
      subtotal,
      taxPercent,
      taxAmount,
      total,
      paymentStatus: 'Unpaid',
    });

    const populated = await Invoice.findById(invoice._id)
      .populate('customer', 'name email phone')
      .populate({
        path: 'booking',
        populate: [
          { path: 'vehicle' },
          { path: 'serviceTypes' },
          { path: 'serviceType' },
          { path: 'mechanic', select: 'name phone' },
        ],
      });

    return res.status(201).json({
      message: 'Invoice created successfully.',
      invoice: populated,
    });
  } catch (error) {
    console.error('createInvoice error:', error);
    return res.status(500).json({ message: 'Server error creating invoice.' });
  }
};

// @desc    Get invoices (Customer: own, Admin: all)
// @route   GET /api/invoices
// @access  Private (Customer / Admin)
const getInvoices = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'customer') {
      query.customer = req.user._id;
    }

    const invoices = await Invoice.find(query)
      .populate('customer', 'name email phone')
      .populate({
        path: 'booking',
        populate: [
          { path: 'vehicle' },
          { path: 'serviceTypes' },
          { path: 'serviceType' },
          { path: 'mechanic', select: 'name phone' },
        ],
      })
      .sort({ createdAt: -1 });

    return res.json(invoices);
  } catch (error) {
    console.error('getInvoices error:', error);
    return res.status(500).json({ message: 'Server error fetching invoices.' });
  }
};

// @desc    Get single invoice by ID
// @route   GET /api/invoices/:id
// @access  Private (Customer own, Admin)
const getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('customer', 'name email phone')
      .populate({
        path: 'booking',
        populate: [
          { path: 'vehicle' },
          { path: 'serviceTypes' },
          { path: 'serviceType' },
          { path: 'mechanic', select: 'name phone' },
        ],
      });

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found.' });
    }

    if (req.user.role === 'customer' && invoice.customer._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    return res.json(invoice);
  } catch (error) {
    console.error('getInvoiceById error:', error);
    return res.status(500).json({ message: 'Server error fetching invoice.' });
  }
};

// @desc    Mark invoice as paid
// @route   PUT /api/invoices/:id/pay
// @access  Private (Admin)
const markInvoicePaid = async (req, res) => {
  try {
    const { paymentMethod } = req.body;

    if (!paymentMethod || !['Cash', 'UPI', 'Card'].includes(paymentMethod)) {
      return res.status(400).json({ message: 'Valid payment method is required (Cash, UPI, or Card).' });
    }

    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found.' });
    }

    if (invoice.paymentStatus === 'Paid') {
      return res.status(400).json({ message: 'Invoice is already marked as Paid.' });
    }

    invoice.paymentStatus = 'Paid';
    invoice.paymentMethod = paymentMethod;
    invoice.paidAt = new Date();

    await invoice.save();

    const populated = await Invoice.findById(invoice._id)
      .populate('customer', 'name email phone')
      .populate({
        path: 'booking',
        populate: [
          { path: 'vehicle' },
          { path: 'serviceTypes' },
          { path: 'serviceType' },
          { path: 'mechanic', select: 'name phone' },
        ],
      });

    return res.json({
      message: 'Invoice marked as Paid.',
      invoice: populated,
    });
  } catch (error) {
    console.error('markInvoicePaid error:', error);
    return res.status(500).json({ message: 'Server error updating invoice.' });
  }
};

module.exports = {
  createInvoice,
  getInvoices,
  getInvoiceById,
  markInvoicePaid,
};
