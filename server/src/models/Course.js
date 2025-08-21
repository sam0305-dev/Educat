import mongoose from 'mongoose';

const contentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    type: { type: String, enum: ['note', 'video', 'audio', 'file', 'youtube'], required: true },
    text: { type: String, default: '' },
    fileUrl: { type: String, default: '' },
    videoUrl: { type: String, default: '' },
    audioUrl: { type: String, default: '' },
    youtubeId: { type: String, default: '' },
    durationSeconds: { type: Number, default: 0 },
    views: { type: Number, default: 0 }
  },
  { timestamps: true }
);

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    contents: [contentSchema],
    tags: [{ type: String }],
    totalViews: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true }
  },
  { timestamps: true }
);

const Course = mongoose.model('Course', courseSchema);
export default Course;


