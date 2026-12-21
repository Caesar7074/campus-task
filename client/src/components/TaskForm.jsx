import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { today } from '../dates.js';

export default function TaskForm({ task, onClose, onSave }) {
  const [form, setForm] = useState(task ? {
    title: task.title, subject: task.subject, dueDate: task.dueDate,
    priority: task.priority, status: task.status, notes: task.notes || ''
  } : { title: '', subject: '', dueDate: today(), priority: 'Medium', status: 'Pending', notes: '' });
  const [fields, setFields] = useState({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const dialog = useRef(null);
  useEffect(() => { dialog.current.showModal(); }, []);
  const set = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setFields(prev => ({ ...prev, [name]: undefined }));
  };
  const submit = async e => {
    e.preventDefault();
    setError('');
    const invalid = {};
    if (form.title.trim().length < 2) invalid.title = 'Enter at least 2 characters.';
    if (form.subject.trim().length < 2) invalid.subject = 'Enter at least 2 characters.';
    if (!form.dueDate) invalid.dueDate = 'Select a due date.';
    setFields(invalid);
    if (Object.keys(invalid).length) return;
    setSaving(true);
    try {
      await onSave(form);
    } catch (err) {
      setError(err.message);
      setFields(err.fields || {});
      setSaving(false);
    }
  };
  return <dialog ref={dialog} className="modal" onCancel={e => { e.preventDefault(); if (!saving) onClose(); }} aria-labelledby="form-title">
    <div className="modal-heading"><div><h2 id="form-title">{task ? 'Edit assignment' : 'New assignment'}</h2><p>Keep track of your academic deadlines.</p></div><button className="icon-button" aria-label="Close form" onClick={onClose} disabled={saving}><X size={21}/></button></div>
    <form onSubmit={submit} noValidate>
      {error && <div className="alert" role="alert">{error}</div>}
      <label>Assignment title <span className="required">*</span><input autoFocus name="title" value={form.title} onChange={set} placeholder="e.g. Data science mini project" maxLength={100} required aria-invalid={!!fields.title}/>{fields.title && <small className="field-error">{fields.title}</small>}</label>
      <label>Subject <span className="required">*</span><input name="subject" value={form.subject} onChange={set} placeholder="e.g. Machine Learning" maxLength={60} required aria-invalid={!!fields.subject}/>{fields.subject && <small className="field-error">{fields.subject}</small>}</label>
      <div className="form-row">
        <label>Due date <span className="required">*</span><input type="date" name="dueDate" value={form.dueDate} onChange={set} required aria-invalid={!!fields.dueDate}/>{fields.dueDate && <small className="field-error">{fields.dueDate}</small>}</label>
        <label>Priority<select aria-label="Priority" name="priority" value={form.priority} onChange={set}>{['Low','Medium','High'].map(v=><option key={v}>{v}</option>)}</select>{fields.priority && <small className="field-error">{fields.priority}</small>}</label>
      </div>
      <label>Status<select aria-label="Status" name="status" value={form.status} onChange={set}>{['Pending','Completed'].map(v=><option key={v}>{v}</option>)}</select></label>
      <label>Notes <span className="optional">(optional)</span><textarea name="notes" rows={3} maxLength={500} value={form.notes} onChange={set} placeholder="Submission instructions or reminders..."/>{fields.notes && <small className="field-error">{fields.notes}</small>}</label>
      <div className="modal-actions"><button type="button" className="secondary" onClick={onClose} disabled={saving}>Cancel</button><button className="primary" type="submit" disabled={saving}>{saving ? 'Saving…' : task ? 'Save changes' : 'Add assignment'}</button></div>
    </form>
  </dialog>;
}
