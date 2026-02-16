const express = require('express');
const config = require('./config');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Enable pretty-printing for JSON responses
app.set('json spaces', 2);

app.use(express.json());

app.use('/', routes);

app.use(errorHandler);

const server = app.listen(config.PORT, () => {
  console.log(`GitHub Gists API server listening on port ${config.PORT}`);
  console.log(`Health check available at: http://localhost:${config.PORT}/health`);
});

const gracefulShutdown = () => {
  console.log('Received shutdown signal, closing server gracefully...');
  server.close(() => {
    console.log('Server closed successfully');
    process.exit(0);
  });

  setTimeout(() => {
    console.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

module.exports = app;
