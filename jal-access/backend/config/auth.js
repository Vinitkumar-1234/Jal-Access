module.exports = {
  jwtSecret: process.env.JWT_SECRET || 'supersecurejalaccesssecret',
  jwtExpires: '8h',
};
