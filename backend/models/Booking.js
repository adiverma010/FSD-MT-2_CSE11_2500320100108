import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: [true, 'Customer is required'] },
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: [true, 'Room is required'] },
  checkInDate: { type: Date, required: [true, 'Check-in date is required'] },
  checkOutDate: { type: Date, required: [true, 'Check-out date is required'] },
  numberOfGuests: { type: Number, required: [true, 'Number of guests is required'] },
  totalAmount: { type: Number, required: [true, 'Total amount is required'] },
  bookingStatus: { type: String, enum: ['Confirmed', 'Cancelled'] },
  bookingDate: { type: Date, default: Date.now }
});

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;
