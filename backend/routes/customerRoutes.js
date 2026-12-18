import express from 'express';
import mongoose from 'mongoose';
import Customer from '../models/Customer.js';

const router = express.Router();
const allowedFields = ['customerName', 'email', 'phone', 'address', 'idProofType'];

const customerFields = (body = {}) => Object.fromEntries(
  Object.entries(body).filter(([key]) => allowedFields.includes(key))
);

const handleError = (res, error) => {
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: error.message });
  }
  return res.status(500).json({ message: 'Server error' });
};

router.post('/', async (req, res) => {
  try {
    const customer = await Customer.create(customerFields(req.body));
    return res.status(201).json(customer);
  } catch (error) {
    return handleError(res, error);
  }
});

router.get('/', async (_req, res) => {
  try {
    return res.json(await Customer.find());
  } catch (error) {
    return handleError(res, error);
  }
});

router.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid customer ID' });
  }
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    return res.json(customer);
  } catch (error) {
    return handleError(res, error);
  }
});

router.put('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid customer ID' });
  }
  try {
    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      customerFields(req.body),
      { new: true, runValidators: true }
    );
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    return res.json(customer);
  } catch (error) {
    return handleError(res, error);
  }
});

router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid customer ID' });
  }
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    return res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    return handleError(res, error);
  }
});

export default router;
