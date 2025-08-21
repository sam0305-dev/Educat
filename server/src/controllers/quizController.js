import Quiz from '../models/Quiz.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Certificate from '../models/Certificate.js';

const canEditCourse = (user, course) => {
  if (!user) return false;
  if (user.role === 'admin') return true;
  return String(course.teacher) === String(user._id);
};

export const upsertQuiz = async (req, res) => {
  try {
    const { courseId } = req.params;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (!canEditCourse(req.user, course)) return res.status(403).json({ message: 'Forbidden' });

    const { passPercent, questions } = req.body;
    const quiz = await Quiz.findOneAndUpdate(
      { course: courseId },
      { teacher: course.teacher, passPercent, questions },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json(quiz);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getQuiz = async (req, res) => {
  try {
    const { courseId } = req.params;
    const quiz = await Quiz.findOne({ course: courseId });
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    res.json(quiz);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const submitQuiz = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { answers } = req.body; // array of indexes
    const quiz = await Quiz.findOne({ course: courseId });
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    // must be enrolled and completed course contents
    const enroll = await Enrollment.findOne({ user: req.user._id, course: courseId });
    if (!enroll) return res.status(400).json({ message: 'Enroll first' });

    const total = quiz.questions.length || 0;
    if (!total) return res.status(400).json({ message: 'No questions' });
    let correct = 0;
    quiz.questions.forEach((q, idx) => {
      if (Number(answers?.[idx]) === Number(q.correctIndex)) correct += 1;
    });
    const percent = Math.round((correct / total) * 100);
    const passed = percent >= quiz.passPercent;

    let cert = null;
    if (passed) {
      cert = await Certificate.findOneAndUpdate(
        { user: req.user._id, course: courseId },
        { scorePercent: percent, issuedAt: new Date() },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
    }

    res.json({ total, correct, percent, passed, certificate: cert });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const myCertificate = async (req, res) => {
  try {
    const { courseId } = req.params;
    const cert = await Certificate.findOne({ user: req.user._id, course: courseId })
      .populate('course', 'title')
      .populate('user', 'name');
    if (!cert) return res.status(404).json({ message: 'Certificate not found' });
    res.json(cert);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};


