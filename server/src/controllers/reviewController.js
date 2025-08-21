import Review from '../models/Review.js';

export const listReviews = async (req, res) => {
  try {
    const { courseId } = req.params;
    const reviews = await Review.find({ course: courseId }).populate('user', 'name');
    res.json(reviews);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const upsertReview = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { rating, comment } = req.body;
    const review = await Review.findOneAndUpdate(
      { course: courseId, user: req.user._id },
      { rating, comment },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json(review);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
};


