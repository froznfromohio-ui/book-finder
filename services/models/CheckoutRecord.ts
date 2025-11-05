import mongoose, { Schema, Document } from 'mongoose';

export interface ICheckoutRecord extends Document {
  bookSerialNumber: string;
  readerId: string;
  checkoutDate: string;
  returnDate: string | null;
}

const CheckoutRecordSchema: Schema = new Schema({
  bookSerialNumber: { type: String, required: true },
  readerId: { type: String, required: true },
  checkoutDate: { type: String, required: true },
  returnDate: { type: String, default: null },
});

export default mongoose.model<ICheckoutRecord>('CheckoutRecord', CheckoutRecordSchema);
