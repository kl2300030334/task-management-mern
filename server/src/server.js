import 'dotenv/config';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 3001;

async function start() {
  await connectDB();
  const app = createApp();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

start();