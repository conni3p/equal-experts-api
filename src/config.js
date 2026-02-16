const config = {
  GITHUB_API_BASE_URL: process.env.GITHUB_API_BASE_URL || 'https://api.github.com',
  REQUEST_TIMEOUT: parseInt(process.env.REQUEST_TIMEOUT, 10) || 10000,
  PORT: parseInt(process.env.PORT, 10) || 8080,
  USER_AGENT: 'GitHub-Gists-API/1.0'
};

module.exports = config;
