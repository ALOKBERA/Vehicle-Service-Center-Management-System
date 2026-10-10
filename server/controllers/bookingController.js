const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const ServiceType = require('../models/ServiceType');
const User = require('../models/User');

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private (Customer)
const createBooking = async (req, res) => {
  try {
    const { vehicleId, serviceTypeId, preferredDate, notes } = req.body;

    if (!vehicleId || !serviceTypeId || !preferredDate) {
      return res.status(400).json({ message: 'Vehicle, service type, and preferred date are required.' });
    }

    // Validate vehicle ownership
    const vehicle = await Vehicle.findOne({ _id: vehicleId, owner: req.user._id });
    if (!vehicle) {
      return res.status(400).json({ message: 'Selected vehicle does not belong to you or does not exist.' });
    }

    // Validate service type
    const serviceType = await ServiceType.findById(serviceTypeId);
    if (!serviceType) {
      return res.status(400).json({ message: 'Selected service type does not exist.' });
    }

    // Validate date cannot be in past (compare start of day)
    const bookingDate = new Date(preferredDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (bookingDate < today) {
      return res.status(400).json({ message: 'Preferred date cannot be in the past.' });
    }

    const booking = await Booking.create({
      customer: req.user._id,
      vehicle: vehicle._id,
      serviceType: serviceType._id,
      preferredDate: bookingDate,
      notes: notes ? notes.trim() : '',
      status: 'Pending',
      statusHistory: [
        {
          status: 'Pending',
          at: new Date(),
        },
      ],
    });

    const populated = await Booking.findById(booking._id)
      .populate('vehicle')
      .populate('serviceType')
      .populate('customer', 'name email phone');

    return res.status(201).json({
      message: 'Service booked successfully.',
      booking: populated,
    });
  } catch (error) {
    console.error('createBooking error:', error);
    return res.status(500).json({ message: 'Server error creating booking.' });
  }
};

// @desc    Get bookings based on role
// @route   GET /api/bookings
// @access  Private (Customer: own, Admin: all, Mechanic: assigned)
const getBookings = async (req, res) => {
  try {
    const { status } = req.query;
    let query = {};

    if (req.user.role === 'customer') {
      query.customer = req.user._id;
    } else if (req.user.role === 'mechanic') {
      query.mechanic = req.user._id;
    } else if (req.user.role === 'admin') {
      // Admin can view all, optional filter by status
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .populate('vehicle')
      .populate('serviceType')
      .populate('customer', 'name email phone')
      .populate('mechanic', 'name phone email')
      .sort({ createdAt: -1 });

    return res.json(bookings);
  } catch (error) {
    console.error('getBookings error:', error);
    return res.status(500).json({ message: 'Server error fetching bookings.' });
  }
};

// @desc    Get single booking by ID
// @route   GET /api/bookings/:id
// @access  Private
const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('vehicle')
      .populate('serviceType')
      .populate('customer', 'name email phone')
      .populate('mechanic', 'name phone email');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    // Role check
    if (req.user.role === 'customer' && booking.customer._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    if (req.user.role === 'mechanic' && (!booking.mechanic || booking.mechanic._id.toString() !== req.user._id.toString())) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    return res.json(booking);
  } catch (error) {
    console.error('getBookingById error:', error);
    return res.status(500).json({ message: 'Server error fetching booking details.' });
  }
};

// @desc    Cancel booking (Pending only)
// @route   PUT /api/bookings/:id/cancel
// @access  Private (Customer or Admin)
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    // Customer can only cancel their own booking
    if (req.user.role === 'customer' && booking.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    if (booking.status !== 'Pending') {
      return res.status(400).json({ message: 'Only Pending bookings can be cancelled.' });
    }

    booking.status = 'Cancelled';
    booking.statusHistory.push({
      status: 'Cancelled',
      at: new Date(),
    });

    await booking.save();

    const populated = await Booking.findById(booking._id)
      .populate('vehicle')
      .populate('serviceType')
      .populate('customer', 'name email phone')
      .populate('mechanic', 'name phone email');

    return res.json({
      message: 'Booking cancelled successfully.',
      booking: populated,
    });
  } catch (error) {
    console.error('cancelBooking error:', error);
    return res.status(500).json({ message: 'Server error cancelling booking.' });
  }
};

// @desc    Assign mechanic to booking (Pending -> Assigned)
// @route   PUT /api/bookings/:id/assign
// @access  Private (Admin)
const assignMechanic = async (req, res) => {
  try {
    const { mechanicId } = req.body;

    if (!mechanicId) {
      return res.status(400).json({ message: 'Mechanic ID is required.' });
    }

    const mechanic = await User.findOne({ _id: mechanicId, role: 'mechanic' });
    if (!mechanic) {
      return res.status(400).json({ message: 'Invalid mechanic selected.' });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    if (booking.status !== 'Pending' && booking.status !== 'Assigned') {
      return res.status(400).json({ message: `Cannot assign mechanic when status is ${booking.status}.` });
    }

    booking.mechanic = mechanic._id;
    booking.status = 'Assigned';
    booking.statusHistory.push({
      status: 'Assigned',
      at: new Date(),
    });

    await booking.save();

    const populated = await Booking.findById(booking._id)
      .populate('vehicle')
      .populate('serviceType')
      .populate('customer', 'name email phone')
      .populate('mechanic', 'name phone email');

    return res.json({
      message: 'Mechanic assigned successfully.',
      booking: populated,
    });
  } catch (error) {
    console.error('assignMechanic error:', error);
    return res.status(500).json({ message: 'Server error assigning mechanic.' });
  }
};

// @desc    Update booking status by mechanic
// @route   PUT /api/bookings/:id/status
// @access  Private (Mechanic)
const updateStatus = async (req, res) => {
  try {
    const { status, mechanicNote } = req.body;

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    // Ensure mechanic is assigned to this job
    if (!booking.mechanic || booking.mechanic.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied: You are not assigned to this job.' });
    }

    // Strict transitions: Assigned -> In Progress -> Completed
    const validTransitions = {
      Assigned: 'In Progress',
      'In Progress': 'Completed',
    };

    if (validTransitions[booking.status] !== status) {
      return res.status(400).json({
        message: `Invalid status transition from "${booking.status}" to "${status}". Allowed next status: "${validTransitions[booking.status] || 'None'}".`,
      });
    }

    booking.status = status;
    if (mechanicNote !== undefined) {
      booking.mechanicNote = mechanicNote.trim();
    }

    booking.statusHistory.push({
      status,
      at: new Date(),
    });

    await booking.save();

    const populated = await Booking.findById(booking._id)
      .populate('vehicle')
      .populate('serviceType')
      .populate('customer', 'name email phone')
      .populate('mechanic', 'name phone email');

    return res.json({
      message: `Status updated to ${status}.`,
      booking: populated,
    });
  } catch (error) {
    console.error('updateStatus error:', error);
    return res.status(500).json({ message: 'Server error updating status.' });
  }
};

module.exports = {
  createBooking,
  getBookings,
  getBookingById,
  cancelBooking,
  assignMechanic,
  updateStatus,
};
