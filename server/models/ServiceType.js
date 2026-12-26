const mongoose = require('mongoose');

const serviceTypeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Service name is required'],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  basePrice: {
    type: Number,
    required: [true, 'Base price is required'],
    min: 0,
  },
  vehicleType: {
    type: String,
    enum: ['Bike', 'Rickshaw', 'Car', 'Bus'],
    required: [true, 'Vehicle type is required'],
    default: 'Car',
  },
});

module.exports = mongoose.model('ServiceType', serviceTypeSchema);
