'use strict';
// Demo accounts of docs/api/01-auth.md. Passwords are demo values for local use only;
// they are stored as bcrypt hashes. Running this twice gives the same 7 rows.
const bcrypt = require('bcryptjs');
const config = require('../../config/env');

// short name -> [id, display name, role]; e-mail is <short>@gradstudio.test, password <short>-demo
const DEMO_USERS = {
  linh: ['customer-linh', 'Nguyễn Thùy Linh', 'customer'],
  customer2: ['customer-2', 'Khách hàng 2', 'customer'],
  thao: ['admin-thao', 'Thảo', 'admin'],
  mai: ['staff-mai', 'Mai', 'staff'],
  tuan: ['staff-tuan', 'Tuấn', 'staff'],
  staff3: ['staff-3', 'Nhân viên 3', 'staff'],
  superadmin: ['user-superadmin', 'Superadmin', 'superadmin'],
};

async function seed(client) {
  const now = config.now();
  for (const [short, [id, name, role]] of Object.entries(DEMO_USERS)) {
    const hash = await bcrypt.hash(`${short}-demo`, 10);
    await client.query(
      `insert into users (id, name, email, password_hash, role, created_at)
       values ($1, $2, $3, $4, $5, $6)
       on conflict (id) do update
         set name = excluded.name, email = excluded.email, password_hash = excluded.password_hash,
             role = excluded.role, created_at = excluded.created_at`,
      [id, name, `${short}@gradstudio.test`, hash, role, now],
    );
  }
}

module.exports = { seed };
