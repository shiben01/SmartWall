module.exports = {
  JWT_SECRET: process.env.JWT_SECRET || 'smartwall-super-secure-production-secret-key-2025',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d'
};
