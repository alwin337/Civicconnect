const express = require('express');
const {
  createComplaint,
  getComplaints,
  getComplaintById,
  assignWorker,
  updateStatus,
  getWorkers,
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

// Must come before /:id so "workers" isn't treated as an ID
router.get('/workers/list', protect, authorize('admin', 'officer'), getWorkers);

router.post('/', protect, authorize('citizen'), upload.single('beforeImage'), createComplaint);
router.get('/', protect, getComplaints);
router.get('/:id', protect, getComplaintById);
router.patch('/:id/assign', protect, authorize('admin', 'officer'), assignWorker);
router.patch(
  '/:id/status',
  protect,
  authorize('worker', 'officer', 'admin'),
  upload.single('afterImage'),
  updateStatus
);

module.exports = router;