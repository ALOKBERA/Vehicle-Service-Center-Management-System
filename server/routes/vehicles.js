const express = require('express');
const router = express.Router();
const {
  getMyVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  getVehicleHistory,
} = require('../controllers/vehicleController');
const auth = require('../middleware/auth');
const role = require('../middleware/role');

router.use(auth);
router.use(role('customer'));

router.get('/', getMyVehicles);
router.post('/', createVehicle);
router.get('/:id', getVehicleById);
router.put('/:id', updateVehicle);
router.delete('/:id', deleteVehicle);
router.get('/:id/history', getVehicleHistory);

module.exports = router;
