const User = require('./models/User');

(async () => {
  try {
    const u = await User.findOne({ email: 'admin@tourtravel.com' });
    console.log('User:', u ? { id: u._id, role: u.role, status: u.status } : null);
  } catch (e) {
    console.error(e);
  }
})();
