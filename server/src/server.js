'use strict';
const config = require('./config/env'); // exits with a message when JWT_SECRET is missing
const app = require('./app');

// app.listen(PORT) listens on every interface.
const server = app.listen(config.port, () => {
  process.stdout.write(`GradStudio server listening on port ${server.address().port}\n`);
});

server.on('error', (err) => {
  process.stderr.write(`Cannot listen on port ${config.port}: ${err.message}\n`);
  process.exit(1);
});
