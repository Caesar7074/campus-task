import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  subject: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
  dueDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  status: { type: String, enum: ['Pending', 'Completed'], default: 'Pending' },
  notes: { type: String, trim: true, maxlength: 500, default: '' }
}, { timestamps: true, versionKey: false });

export default mongoose.model('Assignment', schema);
