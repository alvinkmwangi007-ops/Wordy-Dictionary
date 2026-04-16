module.exports = {
  testEnvironment: 'jsdom',
  collectCoverageFrom: [
    'index.js',
    '!node_modules/**'
  ],
  testMatch: ['**/*.test.js']
};
