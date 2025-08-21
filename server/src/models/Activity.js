import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['enroll', 'view_content', 'complete_course', 'create_course', 'update_profile'], required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    contentId: { type: String },
    meta: { type: Object, default: {} }
  },
  { timestamps: true }
);

const Activity = mongoose.model('Activity', activitySchema);
export default Activity;


