import mongoose from 'mongoose';

export async function connectDatabase(uri) {
  if (!uri) throw new Error('MONGODB_URI is required. Add your MongoDB Atlas connection string to server/.env.');
  mongoose.set('strictQuery', true);
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000, maxPoolSize: 10, autoIndex: true });
    return mongoose.connection;
  } catch (error) {
    const detail = error?.name === 'MongoServerSelectionError' ? 'MongoDB Atlas could not be reached. Check the URI, network access list, and database user.' : 'MongoDB connection could not be established. Check the backend configuration.';
    console.error(`[database] connection failed (${error?.name || 'unknown error'})`);
    throw new Error(detail);
  }
}

export async function closeDatabase() {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
}
