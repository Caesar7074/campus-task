export class HttpError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validateAssignment(body, partial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Send an assignment object.');
  }
  const fields = Object.create(null);
  const result = {};
  const allowed = ['title', 'subject', 'dueDate', 'priority', 'status', 'notes'];
  for (const key of Object.keys(body)) {
    if (!allowed.includes(key)) fields[key] = 'Unexpected field.';
  }
  const string = (key, min, max, required = false) => {
    if (!Object.hasOwn(body, key)) {
      if (required && !partial) fields[key] = 'Required.';
      return;
    }
    const value = body[key];
    if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) {
      fields[key] = `Enter ${min}–${max} characters.`;
    } else result[key] = value.trim();
  };
  string('title', 2, 100, true);
  string('subject', 2, 60, true);
  string('notes', 0, 500);
  if (Object.hasOwn(body, 'dueDate')) {
    if (!validDate(body.dueDate)) fields.dueDate = 'Enter a valid date (YYYY-MM-DD).';
    else result.dueDate = body.dueDate;
  } else if (!partial) fields.dueDate = 'Required.';
  for (const [key, choices] of Object.entries({
    priority: ['Low', 'Medium', 'High'], status: ['Pending', 'Completed']
  })) {
    if (Object.hasOwn(body, key)) {
      if (!choices.includes(body[key])) fields[key] = 'Choose a valid option.';
      else result[key] = body[key];
    }
  }
  if (partial && !Object.keys(body).length) fields.body = 'Provide at least one field.';
  if (Object.keys(fields).length) throw new HttpError(400, 'Please check the highlighted fields.', fields);
  return result;
}

export function validateId(id) {
  if (!/^[0-9a-fA-F]{24}$/.test(id)) throw new HttpError(400, 'Invalid assignment ID.');
}
