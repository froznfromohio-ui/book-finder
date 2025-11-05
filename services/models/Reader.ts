import mongoose, { Schema, Document } from 'mongoose';

export interface IReader extends Document {
  username: string;
  email: string;
  passwordHash: string;
  provider: 'local' | 'google' | 'apple';
  passwordResetToken?: string;
  passwordResetExpires?: number;
}

const ReaderSchema: Schema = new Schema({
  username: { type: String, required: true, unique: true, index: true },
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  provider: { type: String, enum: ['local', 'google', 'apple'], required: true },
  passwordResetToken: { type: String },
  passwordResetExpires: { type: Number },
});

export default mongoose.model<IReader>('Reader', ReaderSchema);
