require('dotenv').config();
const { connect } = require('./config/db');
const Tenant = require('./models/Tenant');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

async function seed() {
  await connect(process.env.MONGO_URI);
  console.log('Seeding...');

  // Remove existing tenants/users (careful in prod)
  // await Tenant.deleteMany({});
  // await User.deleteMany({});

  const tenants = [
    { name: 'Acme Corporation', slug: 'acme', plan: 'free' },
    { name: 'Globex Corporation', slug: 'globex', plan: 'free' }
  ];

  for (const t of tenants) {
    let tenant = await Tenant.findOne({ slug: t.slug });
    if(!tenant) {
      tenant = new Tenant(t);
      await tenant.save();
      console.log('Created tenant', t.slug);
    } else {
      tenant.plan = 'free';
      await tenant.save();
      console.log('Reset tenant plan to free for', t.slug);
    }

    // create admin and member accounts
    const usersToMake = [
      { email: `admin@${t.slug}.test`, role: 'Admin' },
      { email: `user@${t.slug}.test`, role: 'Member' }
    ];
    for(const u of usersToMake) {
      const exists = await User.findOne({ email: u.email });
      if(!exists) {
        const passwordHash = await bcrypt.hash('password', 10);
        const user = new User({ email: u.email, passwordHash: passwordHash, role: u.role, tenantId: tenant._id });
        await user.save();
        console.log('Created user', u.email);
      } else {
        // ensure same tenant and role
        exists.role = u.role;
        exists.tenantId = tenant._id;
        exists.password = await bcrypt.hash("password", 10); // ✅ keep consistent
        await exists.save();
      }
    }
  }

  console.log('Seed completed. Test accounts: admin@acme.test, user@acme.test, admin@globex.test, user@globex.test (password: password)');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
