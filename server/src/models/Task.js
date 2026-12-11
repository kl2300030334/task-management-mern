import mongoose, { Schema } from 'mongoose';

const taskSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: String,
  status: {
    type: String,
    enum: ['todo', 'in-progress', 'done'],
    default: 'todo',
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium',
  },
  dueDate: Date,
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
},
  { timestamps: true }
);

taskSchema.index({ userId: 1, status: 1 });
taskSchema.index({ status: 1 });

export default mongoose.model('Task', taskSchema);