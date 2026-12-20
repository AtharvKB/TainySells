const dns = require('dns');
const mongoose = require('mongoose');

const ensureSrvDns = async (uri) => {
  if (!uri.startsWith('mongodb+srv://')) return;

  try {
    const host = new URL(uri).hostname;
    await Promise.race([
      dns.promises.resolveTxt(host),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('SRV TXT DNS timeout')), 3000)
      ),
    ]);
  } catch {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }
};

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.warn('MONGO_URI is not set in environment variables. Running in limited mode.');
    return false;
  }

  try {
    await ensureSrvDns(uri);
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    throw error;
  }
};

module.exports = connectDB;
