import mongoose, { Schema, Document } from 'mongoose';
import { Category } from '../../types';

export interface IBook extends Document {
  serialNumber: string;
  title: string;
  author: string;
  category: Category;
  shelfLocation: string;
  publicationYear: number;
  description: string;
  imageUrl: string;
  available: boolean;
}

const BookSchema: Schema = new Schema({
  serialNumber: { type: String, required: true, unique: true, index: true },
  title: { type: String, required: true },
  author: { type: String, required: true },
  category: { type: String, enum: Object.values(Category), required: true },
  shelfLocation: { type: String, required: true },
  publicationYear: { type: Number, required: true },
  description: { type: String, required: true },
  imageUrl: { type: String, required: true },
  available: { type: Boolean, required: true, default: true },
});

export default mongoose.model<IBook>('Book', BookSchema);
