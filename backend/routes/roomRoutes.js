import express from 'express';
import mongoose from 'mongoose';
import Room from '../models/Room.js';

const router = express.Router();
const allowedFields = ['roomNumber', 'roomType', 'pricePerNight', 'capacity', 'amenities', 'status'];

const roomFields = (body = {}) => Object.fromEntries(
  Object.entries(body).filter(([key]) => allowedFields.includes(key))
);

const handleError = (res, error) => {
  if (error.code === 11000) {
    return res.status(409).json({ message: 'Room number already exists' });
  }
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: error.message });
  }
  return res.status(500).json({ message: 'Server error' });
};

router.post('/', async (req, res) => {
  try {
    const room = await Room.create(roomFields(req.body));
    return res.status(201).json(room);
  } catch (error) {
    return handleError(res, error);
  }
});

router.get('/', async (_req, res) => {
  try {
    return res.json(await Room.find());
  } catch (error) {
    return handleError(res, error);
  }
});

router.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid room ID' });
  }
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    return res.json(room);
  } catch (error) {
    return handleError(res, error);
  }
});

router.put('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid room ID' });
  }
  try {
    const room = await Room.findByIdAndUpdate(
      req.params.id,
      roomFields(req.body),
      { new: true, runValidators: true }
    );
    if (!room) return res.status(404).json({ message: 'Room not found' });
    return res.json(room);
  } catch (error) {
    return handleError(res, error);
  }
});

router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid room ID' });
  }
  try {
    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    return res.json({ message: 'Room deleted successfully' });
  } catch (error) {
    return handleError(res, error);
  }
});

export default router;
