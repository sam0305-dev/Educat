import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Activity from '../models/Activity.js';

const canEditCourse = (user, course) => {
  if (!user) return false;
  if (user.role === 'admin') return true;
  return String(course.teacher) === String(user._id);
};

export const createCourse = async (req, res) => {
  try {
    const { title, description, tags } = req.body;
    if (!title) return res.status(400).json({ message: 'Title required' });
    const course = await Course.create({ title, description, tags: tags || [], teacher: req.user._id });
    await Activity.create({ user: req.user._id, type: 'create_course', course: course._id });
    res.json(course);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const listCourses = async (req, res) => {
  try {
    const { q } = req.query;
    const filter = { isPublished: true };
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { tags: { $regex: q, $options: 'i' } }
      ];
    }
    const courses = await Course.find(filter).populate('teacher', 'name email');
    res.json(courses);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const course = await Course.findById(id).populate('teacher', 'name email');
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (!canEditCourse(req.user, course)) return res.status(403).json({ message: 'Forbidden' });

    const allowed = ['title', 'description', 'tags', 'isPublished'];
    for (const key of allowed) {
      if (key in req.body) course[key] = req.body[key];
    }
    await course.save();
    res.json(course);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (!canEditCourse(req.user, course)) return res.status(403).json({ message: 'Forbidden' });
    await Enrollment.deleteMany({ course: course._id });
    await course.deleteOne();
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const addContent = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (!canEditCourse(req.user, course)) return res.status(403).json({ message: 'Forbidden' });

    const { title, type, text, fileUrl, videoUrl, audioUrl, youtubeId, durationSeconds } = req.body;
    if (!title || !type) return res.status(400).json({ message: 'Missing fields' });
    const content = { title, type, text, fileUrl, videoUrl, audioUrl, youtubeId, durationSeconds };
    course.contents.push(content);
    await course.save();
    res.json(course);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const removeContent = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (!canEditCourse(req.user, course)) return res.status(403).json({ message: 'Forbidden' });
    const { contentId } = req.params;
    const idx = course.contents.findIndex((c) => String(c._id) === String(contentId));
    if (idx === -1) return res.status(404).json({ message: 'Content not found' });
    course.contents.splice(idx, 1);
    await course.save();
    res.json(course);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const enroll = async (req, res) => {
  try {
    const { id } = req.params;
    const course = await Course.findById(id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    const existing = await Enrollment.findOne({ user: req.user._id, course: id });
    if (existing) return res.json(existing);
    const enrollment = await Enrollment.create({ user: req.user._id, course: id });
    await Activity.create({ user: req.user._id, type: 'enroll', course: id });
    res.json(enrollment);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const viewContent = async (req, res) => {
  try {
    const { id, contentId } = req.params;
    const course = await Course.findById(id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    const content = course.contents.id(contentId);
    if (!content) return res.status(404).json({ message: 'Content not found' });

    // Ensure enrollment
    let enrollment = await Enrollment.findOne({ user: req.user._id, course: id });
    if (!enrollment) enrollment = await Enrollment.create({ user: req.user._id, course: id });

    // Increment views
    content.views += 1;
    course.totalViews += 1;
    await course.save();

    // Mark progress
    enrollment.progressByContentId.set(String(content._id), true);
    enrollment.lastViewedAt = new Date();
    const allIds = course.contents.map((c) => String(c._id));
    const completedAll = allIds.every((cid) => enrollment.progressByContentId.get(cid));
    enrollment.completed = completedAll;
    await enrollment.save();

    await Activity.create({ user: req.user._id, type: 'view_content', course: id, contentId: String(content._id) });
    if (enrollment.completed) await Activity.create({ user: req.user._id, type: 'complete_course', course: id });

    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const myEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ user: req.user._id }).populate('course');
    res.json(enrollments);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const teacherStats = async (req, res) => {
  try {
    const courses = await Course.find({ teacher: req.user._id });
    const courseIds = courses.map((c) => c._id);
    const enrollments = await Enrollment.aggregate([
      { $match: { course: { $in: courseIds } } },
      { $group: { _id: '$course', total: { $sum: 1 }, completed: { $sum: { $cond: ['$completed', 1, 0] } } } }
    ]);
    const statsByCourse = {};
    enrollments.forEach((e) => (statsByCourse[String(e._id)] = e));
    res.json({ courses, statsByCourse });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};


