import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema({
  customerName: { type: String, required: [true, 'Customer name is required'] },
  email: { type: String, required: [true, 'Email is required'] },
  phone: { type: String, required: [true, 'Phone is required'] },
  address: { type: String, required: [true, 'Address is required'] },
  idProofType: {
    type: String,
    required: [true, 'ID proof type is required'],
    enum: ['Aadhaar', 'Passport', 'Driving Licence']
  },
  createdAt: { type: Date, default: Date.now }
});

const Customer = mongoose.model('Customer', customerSchema);

export default Customer;
