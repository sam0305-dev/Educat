import User from '../models/User.js';

export const ensureAdminUserExists = async () => {
  // Prefer matching by email for idempotency; fallback to any admin role
  let admin = await User.findOne({ email: 'admin@elearn.local' });
  if (!admin) admin = await User.findOne({ role: 'admin' });

  if (admin) {
    // Ensure canonical fields and reset password to default
    admin.name = 'admin';
    admin.email = 'admin@elearn.local';
    admin.role = 'admin';
    admin.password = 'asdfghj'; // hashed by pre-save hook
    await admin.save();
    console.log('Ensured default admin exists: name="admin" password="asdfghj"');
    return admin;
  }

  // Create default admin with plaintext password (pre-save will hash exactly once)
  const newAdmin = new User({
    name: 'admin',
    email: 'admin@elearn.local',
    password: 'asdfghj',
    role: 'admin',
    joinedAt: new Date()
  });
  await newAdmin.save();
  console.log('Seeded default admin: name="admin" password="asdfghj"');
  return newAdmin;
};


