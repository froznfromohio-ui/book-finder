import mongoose, { Schema, Document } from 'mongoose';

export interface ILibrarian extends Document {
  username: string;
  email: string;
  passwordHash: string;
  role: string;
  provider: 'local' | 'google' | 'apple';
  passwordResetToken?: string;
  passwordResetExpires?: Date;
}

const LibrarianSchema: Schema = new Schema({
  username: { type: String, required: true, unique: true, index: true },
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  role: { type: String, required: true },
  provider: { type: String, enum: ['local', 'google', 'apple'], required: true },
  passwordResetToken: { type: String },
  passwordResetExpires: { type: Date },
});

export default mongoose.model<ILibrarian>('Librarian', LibrarianSchema);
