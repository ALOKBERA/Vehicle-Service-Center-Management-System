const ServiceType = require('../models/ServiceType');

// @desc    Get all service types
// @route   GET /api/service-types
// @access  Private (Any logged-in user)
const getServiceTypes = async (req, res) => {
  try {
    const serviceTypes = await ServiceType.find().sort({ name: 1 });
    return res.json(serviceTypes);
  } catch (error) {
    console.error('getServiceTypes error:', error);
    return res.status(500).json({ message: 'Server error fetching service types.' });
  }
};

module.exports = {
  getServiceTypes,
};
