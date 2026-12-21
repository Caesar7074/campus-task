import Assignment from '../models/Assignment.js';

export const mongoAssignments = {
  async list() {
    return Assignment.find().sort({ dueDate: 1, createdAt: -1 }).lean();
  },
  async get(id) {
    return Assignment.findById(id).lean();
  },
  async create(data) {
    return (await Assignment.create(data)).toObject();
  },
  async update(id, data) {
    return Assignment.findByIdAndUpdate(id, { $set: data }, {
      new: true, runValidators: true
    }).lean();
  },
  async remove(id) {
    return Assignment.findByIdAndDelete(id).lean();
  }
};
