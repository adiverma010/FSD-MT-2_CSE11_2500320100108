import express from 'express';
import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Customer from '../models/Customer.js';
import Room from '../models/Room.js';

const router = express.Router();
const bookingFields = ['customerId', 'roomId', 'checkInDate', 'checkOutDate', 'numberOfGuests', 'totalAmount', 'bookingStatus'];

const handleError = (res, error) => {
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: error.message });
  }
  return res.status(500).json({ message: 'Server error' });
};

router.post('/', async (req, res) => {
  const { customerId, roomId, checkInDate, checkOutDate, numberOfGuests } = req.body || {};

  if (!mongoose.isValidObjectId(customerId)) {
    return res.status(400).json({ message: 'Invalid customer ID' });
  }
  if (!mongoose.isValidObjectId(roomId)) {
    return res.status(400).json({ message: 'Invalid room ID' });
  }

  const checkIn = new Date(checkInDate);
  const checkOut = new Date(checkOutDate);
  if (Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime()) || checkOut <= checkIn) {
    return res.status(400).json({ message: 'Check-out date must be later than check-in date' });
  }

  try {
    const customer = await Customer.findById(customerId);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    if (Number(numberOfGuests) > room.capacity) {
      return res.status(400).json({ message: 'Number of guests exceeds room capacity' });
    }

    const fields = Object.fromEntries(
      Object.entries(req.body || {}).filter(([key]) => bookingFields.includes(key))
    );
    const booking = await Booking.create(fields);
    return res.status(201).json(booking);
  } catch (error) {
    return handleError(res, error);
  }
});

router.get('/', async (_req, res) => {
  try {
    return res.json(await Booking.find());
  } catch (error) {
    return handleError(res, error);
  }
});

router.get('/customer/:customerId', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.customerId)) {
    return res.status(400).json({ message: 'Invalid customer ID' });
  }
  try {
    const customer = await Customer.findById(req.params.customerId);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    return res.json(await Booking.find({ customerId: req.params.customerId }));
  } catch (error) {
    return handleError(res, error);
  }
});

router.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid booking ID' });
  }
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    return res.json(booking);
  } catch (error) {
    return handleError(res, error);
  }
});

router.put('/:id/cancel', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid booking ID' });
  }
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { bookingStatus: 'Cancelled' },
      { new: true, runValidators: true }
    );
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    return res.json(booking);
  } catch (error) {
    return handleError(res, error);
  }
});

export default router;
