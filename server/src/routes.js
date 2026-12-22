'use strict';
// Routers of every module, mounted on /api by createApp. Each module adds its router here.
module.exports = [
  require('./modules/auth/routes'),
  require('./modules/catalogue/routes'),
  require('./modules/schedule/routes'),
  require('./modules/chat/routes'),
  require('./modules/bookings/routes'),
  require('./modules/admins/routes'),
  require('./modules/settings/routes'),
];
