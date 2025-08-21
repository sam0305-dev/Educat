import User from '../models/User.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Activity from '../models/Activity.js';

export const adminOverview = async (req, res) => {
  try {
    const [userCount, courseCount, enrollCount, recentUsers, recentActivities] = await Promise.all([
      User.countDocuments(),
      Course.countDocuments(),
      Enrollment.countDocuments(),
      User.find().sort({ createdAt: -1 }).limit(10).select('-password'),
      Activity.find().sort({ createdAt: -1 }).limit(20).populate('user', 'name email').populate('course', 'title')
    ]);
    res.json({ userCount, courseCount, enrollCount, recentUsers, recentActivities });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const teacherOverview = async (req, res) => {
  try {
    const courses = await Course.find({ teacher: req.user._id });
    const courseIds = courses.map((c) => c._id);
    const enrollAgg = await Enrollment.aggregate([
      { $match: { course: { $in: courseIds } } },
      { $group: { _id: '$course', total: { $sum: 1 }, completed: { $sum: { $cond: ['$completed', 1, 0] } } } }
    ]);
    const stats = {};
    enrollAgg.forEach((e) => (stats[String(e._id)] = e));
    res.json({ courses, stats });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const studentOverview = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ user: req.user._id }).populate('course');
    res.json({ enrollments });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};


