import 'dotenv/config';
import mongoose from 'mongoose';
import Assignment from './models/Assignment.js';

const date = days => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
};
if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in server/.env first.');
await mongoose.connect(process.env.MONGODB_URI);
try {
  const examples = [
    { title:'Database normalization worksheet',subject:'Database Systems',dueDate:date(-2),priority:'High',notes:'Complete questions on 1NF, 2NF and 3NF.' },
    { title:'MERN stack mini project',subject:'Web Development',dueDate:date(3),priority:'High',notes:'Build the API, React interface and database integration.' },
    { title:'Linear regression notebook',subject:'Machine Learning',dueDate:date(5),priority:'Medium',notes:'Evaluate the model using MAE and R².' },
    { title:'Cloud computing case study',subject:'Cloud Computing',dueDate:date(7),priority:'Low',notes:'Compare IaaS, PaaS and SaaS.',status:'Completed' }
  ];
  let inserted = 0;
  for (const item of examples) {
    const result = await Assignment.updateOne({ title: item.title, subject: item.subject }, { $setOnInsert: item }, { upsert:true });
    inserted += result.upsertedCount;
  }
  console.log(`Inserted ${inserted} demo assignments without overwriting existing records.`);
} finally { await mongoose.disconnect(); }
