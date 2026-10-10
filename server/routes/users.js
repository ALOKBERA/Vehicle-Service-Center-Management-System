const express = require('express');
const router = express.Router();
const { updateMe, getMechanics, createMechanic } = require('../controllers/userController');
const auth = require('../middleware/auth');
const role = require('../middleware/role');

router.put('/me', auth, updateMe);
router.get('/mechanics', auth, role('admin'), getMechanics);
router.post('/mechanics', auth, role('admin'), createMechanic);

module.exports = router;
