import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const assessmentSchema = new mongoose.Schema({}, { strict: false });
const Assessment = mongoose.model('Assessment', assessmentSchema, 'assessments');

const run = async () => {
  try {
    const dbUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/femwell';
    await mongoose.connect(dbUri);
    console.log('Connected to MongoDB.');

    const docs = await Assessment.find({
      conditionType: { $in: ['PCOS', 'HYPOTHYROIDISM'] }
    }).sort({ createdAt: -1 }).limit(3);

    console.log(JSON.stringify(docs, null, 2));
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
};

run();
