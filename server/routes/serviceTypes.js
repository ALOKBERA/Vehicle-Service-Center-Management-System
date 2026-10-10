const express = require('express');
const router = express.Router();
const { getServiceTypes } = require('../controllers/serviceTypeController');
const auth = require('../middleware/auth');

router.get('/', auth, getServiceTypes);

module.exports = router;
