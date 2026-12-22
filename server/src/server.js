'use strict';
const config = require('./config/env'); // exits with a message when JWT_SECRET is missing
const { createApp } = require('./app');

const app = createApp();

// app.listen(PORT) listens on every interface. Express 5 passes a listen error to this callback.
const server = app.listen(config.port, (err) => {
  if (err) {
    process.stderr.write(`Cannot listen on port ${config.port}: ${err.message}\n`);
    process.exit(1);
  }
  process.stdout.write(`GradStudio server listening on port ${server.address().port}\n`);
});
