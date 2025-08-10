const express = require('express');
const router = express.Router();
const Medication = require('../models/Medication');
const auth = require('../middleware/auth');

// Get all medications for a user
router.get('/', auth, async (req, res) => {
  try {
    const medications = await Medication.find({ userId: req.user._id })
      .sort({ createdAt: -1 });
    res.json(medications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get a specific medication
router.get('/:id', auth, async (req, res) => {
  try {
    const medication = await Medication.findOne({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!medication) {
      return res.status(404).json({ message: 'Medication not found' });
    }
    
    res.json(medication);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new medication
router.post('/', auth, async (req, res) => {
  try {
    const medication = new Medication({
      ...req.body,
      userId: req.user._id
    });
    
    await medication.save();
    res.status(201).json(medication);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update a medication
router.put('/:id', auth, async (req, res) => {
  try {
    const medication = await Medication.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!medication) {
      return res.status(404).json({ message: 'Medication not found' });
    }
    
    res.json(medication);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete a medication
router.delete('/:id', auth, async (req, res) => {
  try {
    const medication = await Medication.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!medication) {
      return res.status(404).json({ message: 'Medication not found' });
    }
    
    res.json({ message: 'Medication deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get medications due today
router.get('/due/today', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const medications = await Medication.find({
      userId: req.user._id,
      nextDose: { $gte: today, $lt: tomorrow }
    });
    
    res.json(medications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
