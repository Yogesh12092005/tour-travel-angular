const jwt = require('jsonwebtoken');
const User = require('../models/User');

module.exports = async (req, res, next) => {
  try {
    console.log('[Auth] Middleware called for:', req.method, req.originalUrl);
    const token = req.header('x-auth-token');
    console.log('[Auth] Token found:', !!token);
    
    if (!token) {
      console.log('[Auth] No token provided');
      return res.status(401).json({ message: 'No token, authorization denied' });
    }
    
    console.log('[Auth] Verifying token...');
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    console.log('[Auth] Token decoded:', decoded);
    
    const userId = decoded?.userId || decoded?.user?.id || decoded?.user?.userId;
    console.log('[Auth] Extracted userId:', userId);

    if (!userId) {
      console.log('[Auth] No userId found in token');
      return res.status(401).json({ message: 'Token is not valid' });
    }

    console.log('[Auth] Finding user in database...');
    const user = await User.findById(userId);
    console.log('[Auth] User found:', !!user);
    if (user) {
      console.log('[Auth] User details:', { _id: user._id, email: user.email, name: user.name });
    }
    
    if (!user) {
      console.log('[Auth] User not found in database');
      return res.status(401).json({ message: 'Token is not valid' });
    }
    
    req.user = user;
    console.log('[Auth] Authentication successful');
    next();
  } catch (error) {
    console.error('[Auth] Auth middleware error:', error);
    console.error('[Auth] Error stack:', error.stack);
    res.status(401).json({ message: 'Token is not valid', error: error.message });
  }
};
