const ServiceType = require('../models/ServiceType');

// @desc    Get all service types (optionally filtered by vehicleType)
// @route   GET /api/service-types
// @access  Private (Any logged-in user)
const getServiceTypes = async (req, res) => {
  try {
    const { vehicleType } = req.query;
    const filter = {};
    if (vehicleType && ['Bike', 'Rickshaw', 'Car', 'Bus'].includes(vehicleType)) {
      filter.vehicleType = vehicleType;
    }

    const serviceTypes = await ServiceType.find(filter).sort({ basePrice: 1, name: 1 });
    return res.json(serviceTypes);
  } catch (error) {
    console.error('getServiceTypes error:', error);
    return res.status(500).json({ message: 'Server error fetching service types.' });
  }
};

module.exports = {
  getServiceTypes,
};
