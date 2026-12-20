const User = require('../models/User');

const ensureSeedData = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (adminEmail && adminPassword) {
      const existingAdmin = await User.findOne({ email: adminEmail.toLowerCase() });
      if (!existingAdmin) {
        await User.create({
          name: 'Vault Administrator',
          email: adminEmail,
          password: adminPassword,
          role: 'admin',
          consentGiven: true,
          consentTimestamp: new Date(),
        });
        console.log(`Seeded admin account: ${adminEmail}`);
      }
    } else {
      console.warn('ADMIN_EMAIL or ADMIN_PASSWORD not set; skipping admin auto-seed.');
    }
  } catch (error) {
    console.warn(`Seed skipped or failed: ${error.message}`);
  }
};

module.exports = { ensureSeedData };
