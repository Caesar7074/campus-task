import 'dotenv/config';
import mongoose from 'mongoose';
import { createApp } from './app.js';

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('Missing MONGODB_URI. Copy server/.env.example to server/.env.');
  process.exit(1);
}
mongoose.set('bufferCommands', false);
try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  const port = process.env.PORT || 5000;
  const server = createApp(undefined, { serveClient: true }).listen(port, () => {
    console.log(`CampusTask API running on http://localhost:${port}`);
  });
  for (const signal of ['SIGTERM', 'SIGINT']) {
    process.once(signal, () => server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    }));
  }
} catch (error) {
  console.error('MongoDB connection failed. Check MONGODB_URI and that MongoDB is running.');
  process.exit(1);
}
