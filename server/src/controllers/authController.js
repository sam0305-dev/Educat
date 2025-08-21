import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const signToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || 'devsecret', { expiresIn: '7d' });
};

export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });
    const normalizedEmail = String(email).toLowerCase().trim();
    if (role === 'admin') return res.status(400).json({ message: 'Cannot self-assign admin role' });

    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    const user = await User.create({ name, email: normalizedEmail, password, role: role || 'student' });
    const token = signToken(user._id);
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, joinedAt: user.joinedAt } });
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(400).json({ message: 'Email already registered' });
    }
    if (error && (error.name === 'ValidationError' || error._message === 'User validation failed')) {
      const errors = {};
      try {
        Object.keys(error.errors || {}).forEach((key) => {
          errors[key] = error.errors[key]?.message || 'Invalid value';
        });
      } catch {}
      const first = Object.values(errors)[0] || 'Validation error';
      return res.status(400).json({ message: first, errors });
    }
    console.error('Register error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Missing fields' });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });
    const match = await user.comparePassword(password);
    if (!match) return res.status(400).json({ message: 'Invalid credentials' });

    const token = signToken(user._id);
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, joinedAt: user.joinedAt } });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};


