import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: [true, 'Room number is required'], unique: true },
  roomType: { type: String, enum: ['Single', 'Double', 'Deluxe'] },
  pricePerNight: { type: Number, required: [true, 'Price per night is required'], min: [0.01, 'Price per night must be positive'] },
  capacity: { type: Number, required: [true, 'Capacity is required'], min: [0.01, 'Capacity must be positive'] },
  amenities: { type: [String], default: [] },
  status: { type: String, enum: ['Available', 'Maintenance'] },
  createdAt: { type: Date, default: Date.now }
});

const Room = mongoose.model('Room', roomSchema);

export default Room;
