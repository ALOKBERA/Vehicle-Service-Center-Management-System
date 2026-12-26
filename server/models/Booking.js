const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  vehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    required: true,
  },
  serviceTypes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ServiceType',
    },
  ],
  // Legacy single serviceType field kept optional for backwards compatibility
  serviceType: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ServiceType',
  },
  preferredDate: {
    type: Date,
    required: [true, 'Preferred date is required'],
  },
  notes: {
    type: String,
    trim: true,
  },
  status: {
    type: String,
    enum: ['Pending', 'Assigned', 'In Progress', 'Completed', 'Cancelled'],
    default: 'Pending',
  },
  mechanic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  mechanicNote: {
    type: String,
    default: '',
    trim: true,
  },
  statusHistory: [
    {
      status: {
        type: String,
        required: true,
      },
      at: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Booking', bookingSchema);
