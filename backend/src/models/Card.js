import mongoose from 'mongoose';
const cardSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  slug: { type: String, required: true, unique: true },
  title: { type: String, default: 'My business card', maxlength: 80 },
  fullName: { type: String, required: true, maxlength: 80 },
  jobTitle: { type: String, default: '', maxlength: 80 },
  company: { type: String, default: '', maxlength: 80 },
  email: { type: String, default: '', maxlength: 120 },
  phone: { type: String, default: '', maxlength: 30 },
  website: { type: String, default: '', maxlength: 200 },
  tagline: { type: String, default: '', maxlength: 120 },
  template: { type: String, default: 'modern' },
  primaryColor: { type: String, default: '#6d5dfc' },
  backgroundColor: { type: String, default: '#ffffff' }
}, { timestamps: true });
export default mongoose.model('Card', cardSchema);
