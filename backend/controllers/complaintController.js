const Complaint = require('../models/Complaint');
const User = require('../models/User');

// @desc    Create a new complaint (Citizen)
// @route   POST /api/complaints
const createComplaint = async (req, res) => {
  try {
    const { title, description, category, latitude, longitude, address } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({ message: 'Location coordinates are required' });
    }

    const complaint = await Complaint.create({
      title,
      description,
      category: category || 'other',
      location: {
        type: 'Point',
        coordinates: [parseFloat(longitude), parseFloat(latitude)],
      },
      address: address || '',
      beforeImage: req.file ? `/uploads/${req.file.filename}` : null,
      citizen: req.user._id,
    });

    res.status(201).json(complaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get complaints filtered by user role
// @route   GET /api/complaints
const getComplaints = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === 'citizen') {
      filter.citizen = req.user._id;
    } else if (req.user.role === 'officer' && req.user.department) {
      filter.category = req.user.department;
    } else if (req.user.role === 'worker') {
      filter.assignedWorker = req.user._id;
    }
    // Admin sees all complaints

    const complaints = await Complaint.find(filter)
      .populate('citizen', 'name email phone')
      .populate('assignedOfficer', 'name department')
      .populate('assignedWorker', 'name department')
      .sort({ createdAt: -1 });

    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single complaint by ID
// @route   GET /api/complaints/:id
const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('citizen', 'name email phone')
      .populate('assignedOfficer', 'name department')
      .populate('assignedWorker', 'name department');

    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Assign complaint to a field worker (Admin / Officer)
// @route   PATCH /api/complaints/:id/assign
const assignWorker = async (req, res) => {
  try {
    const { workerId, priority } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    const worker = await User.findById(workerId);
    if (!worker || worker.role !== 'worker') {
      return res.status(400).json({ message: 'Valid field worker not found' });
    }

    complaint.assignedWorker = workerId;
    complaint.assignedOfficer = req.user._id;
    complaint.status = 'assigned';
    if (priority) complaint.priority = priority;

    await complaint.save();
    res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update complaint status / resolve with after-image (Worker / Officer / Admin)
// @route   PATCH /api/complaints/:id/status
const updateStatus = async (req, res) => {
  try {
    const { status, resolutionNote } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    if (status) complaint.status = status;
    if (resolutionNote !== undefined) complaint.resolutionNote = resolutionNote;
    if (req.file) complaint.afterImage = `/uploads/${req.file.filename}`;
    if (status === 'resolved') complaint.resolvedAt = new Date();

    await complaint.save();
    res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all field workers (for Admin/Officer dropdown)
// @route   GET /api/complaints/workers/list
const getWorkers = async (req, res) => {
  try {
    const filter = { role: 'worker' };
    if (req.user.role === 'officer' && req.user.department) {
      filter.department = req.user.department;
    }
    const workers = await User.find(filter).select('name email department isAvailable');
    res.json(workers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  assignWorker,
  updateStatus,
  getWorkers,
};