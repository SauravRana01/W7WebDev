const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: [100, 'Title must be at most 100 characters'] },
  description: { type: String, trim: true, default: '' },
  isCompleted: { type: Boolean, default: false },
  dueDate: { type: Date, default: null }
}, { timestamps: true, versionKey: false, toJSON: { virtuals: true, transform(_doc, ret) { ret.id = ret._id.toString(); delete ret._id; return ret; } } });

taskSchema.index({ isCompleted: 1, createdAt: -1 });
module.exports = mongoose.model('Task', taskSchema);
