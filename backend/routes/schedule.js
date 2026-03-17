const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleController');
const auth = require('../middleware/authMiddleware');

// Protected by auth
router.use(auth);

// GET /api/schedule/generate
router.get('/generate', scheduleController.generateSchedule);

module.exports = router;
