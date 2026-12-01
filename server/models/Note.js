import mongoose from 'mongoose'
const NoteSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 150 },
  description: { type: String, required: true, maxlength: 10000 },
  summary: { type: String, default: '' },
  tags: { type: [String], default: [] },
  pinned: { type: Boolean, default: false },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }
}, { timestamps: true })
export default mongoose.model('Note', NoteSchema)
