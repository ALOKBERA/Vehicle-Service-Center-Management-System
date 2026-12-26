const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');

// @desc    Get all vehicles belonging to current customer
// @route   GET /api/vehicles
// @access  Private (Customer)
const getMyVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ owner: req.user._id }).sort({ createdAt: -1 });
    return res.json(vehicles);
  } catch (error) {
    console.error('getMyVehicles error:', error);
    return res.status(500).json({ message: 'Server error fetching vehicles.' });
  }
};

// @desc    Get single vehicle by ID (with ownership check)
// @route   GET /api/vehicles/:id
// @access  Private (Customer)
const getVehicleById = async (req, res) => {
  try {
    const vehicle = await Vehicle.findOne({ _id: req.params.id, owner: req.user._id });
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found or unauthorized.' });
    }
    return res.json(vehicle);
  } catch (error) {
    console.error('getVehicleById error:', error);
    return res.status(500).json({ message: 'Server error fetching vehicle.' });
  }
};

// @desc    Create a new vehicle
// @route   POST /api/vehicles
// @access  Private (Customer)
const createVehicle = async (req, res) => {
  try {
    const { registrationNumber, type, make, model, year, fuelType } = req.body;

    if (!registrationNumber || !type || !make || !model || !year || !fuelType) {
      return res.status(400).json({ message: 'All vehicle fields are required.' });
    }

    const regUpper = registrationNumber.trim().toUpperCase();
    const existingVehicle = await Vehicle.findOne({ registrationNumber: regUpper });
    if (existingVehicle) {
      return res.status(400).json({ message: 'A vehicle with this registration number already exists.' });
    }

    const vehicle = await Vehicle.create({
      owner: req.user._id,
      registrationNumber: regUpper,
      type,
      make: make.trim(),
      model: model.trim(),
      year: Number(year),
      fuelType,
    });

    return res.status(201).json({
      message: 'Vehicle added successfully.',
      vehicle,
    });
  } catch (error) {
    console.error('createVehicle error:', error);
    return res.status(500).json({ message: 'Server error creating vehicle.' });
  }
};

// @desc    Update a vehicle (ownership check)
// @route   PUT /api/vehicles/:id
// @access  Private (Customer)
const updateVehicle = async (req, res) => {
  try {
    const { registrationNumber, type, make, model, year, fuelType } = req.body;

    const vehicle = await Vehicle.findOne({ _id: req.params.id, owner: req.user._id });
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found or unauthorized.' });
    }

    if (registrationNumber) {
      const regUpper = registrationNumber.trim().toUpperCase();
      if (regUpper !== vehicle.registrationNumber) {
        const existingVehicle = await Vehicle.findOne({
          registrationNumber: regUpper,
          _id: { $ne: vehicle._id },
        });
        if (existingVehicle) {
          return res.status(400).json({ message: 'A vehicle with this registration number already exists.' });
        }
        vehicle.registrationNumber = regUpper;
      }
    }

    if (type) vehicle.type = type;
    if (make) vehicle.make = make.trim();
    if (model) vehicle.model = model.trim();
    if (year) vehicle.year = Number(year);
    if (fuelType) vehicle.fuelType = fuelType;

    await vehicle.save();

    return res.json({
      message: 'Vehicle updated successfully.',
      vehicle,
    });
  } catch (error) {
    console.error('updateVehicle error:', error);
    return res.status(500).json({ message: 'Server error updating vehicle.' });
  }
};

// @desc    Delete a vehicle (cannot delete if active bookings exist)
// @route   DELETE /api/vehicles/:id
// @access  Private (Customer)
const deleteVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findOne({ _id: req.params.id, owner: req.user._id });
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found or unauthorized.' });
    }

    // Check for active bookings (Pending, Assigned, In Progress)
    const activeBooking = await Booking.findOne({
      vehicle: vehicle._id,
      status: { $in: ['Pending', 'Assigned', 'In Progress'] },
    });

    if (activeBooking) {
      return res.status(400).json({
        message: 'Cannot delete vehicle with active service bookings (Pending, Assigned, or In Progress).',
      });
    }

    await Vehicle.deleteOne({ _id: vehicle._id });

    return res.json({ message: 'Vehicle deleted successfully.' });
  } catch (error) {
    console.error('deleteVehicle error:', error);
    return res.status(500).json({ message: 'Server error deleting vehicle.' });
  }
};

// @desc    Get service history for a vehicle
// @route   GET /api/vehicles/:id/history
// @access  Private (Customer)
const getVehicleHistory = async (req, res) => {
  try {
    const vehicle = await Vehicle.findOne({ _id: req.params.id, owner: req.user._id });
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found or unauthorized.' });
    }

    const bookings = await Booking.find({ vehicle: vehicle._id })
      .populate('serviceTypes', 'name basePrice vehicleType')
      .populate('serviceType', 'name basePrice vehicleType')
      .populate('mechanic', 'name phone')
      .sort({ createdAt: -1 });

    return res.json({
      vehicle,
      bookings,
    });
  } catch (error) {
    console.error('getVehicleHistory error:', error);
    return res.status(500).json({ message: 'Server error fetching service history.' });
  }
};

module.exports = {
  getMyVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  getVehicleHistory,
};
