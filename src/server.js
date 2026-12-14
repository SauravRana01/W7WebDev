const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });
const app = require('./app');
const config = require('./config');
const mongoose = require('mongoose');
const { connectDatabase } = require('./db');

async function start() {
  await connectDatabase();
  const server = app.listen(config.PORT, () => console.info(`API listening on port ${config.PORT}`));
  const shutdown = (signal) => {
    console.info(`${signal} received; closing server`);
    server.close(async () => { await mongoose.disconnect(); process.exit(0); });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start().catch((error) => {
  console.error('Unable to start API:', error.message);
  process.exit(1);
});
