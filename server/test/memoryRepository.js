import { randomBytes } from 'node:crypto';

export function memoryRepository(initial = []) {
  const data = new Map(initial.map(item => [item._id, { ...item }]));
  return {
    async list() { return [...data.values()].sort((a, b) => a.dueDate.localeCompare(b.dueDate)); },
    async get(id) { return data.get(id) || null; },
    async create(value) {
      const now = new Date().toISOString();
      const item = { _id: randomBytes(12).toString('hex'), status: 'Pending', priority: 'Medium', notes: '', ...value, createdAt: now, updatedAt: now };
      data.set(item._id, item);
      return item;
    },
    async update(id, value) {
      if (!data.has(id)) return null;
      const item = { ...data.get(id), ...value, updatedAt: new Date().toISOString() };
      data.set(id, item);
      return item;
    },
    async remove(id) {
      const item = data.get(id);
      data.delete(id);
      return item || null;
    }
  };
}
