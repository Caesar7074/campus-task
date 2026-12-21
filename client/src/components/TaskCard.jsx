import { CalendarDays, Check, Pencil, Trash2 } from 'lucide-react';
import { formatDate, overdue } from '../dates.js';

export default function TaskCard({ task, onEdit, onToggle, onDelete, busy }) {
  const complete = task.status === 'Completed';
  const late = overdue(task);
  return <article className={'task-card' + (complete ? ' complete' : '')}>
    <button className={'check-button' + (complete ? ' checked' : '')} title={complete ? 'Mark pending' : 'Mark complete'} aria-label={(complete ? 'Mark pending: ' : 'Mark complete: ') + task.title} aria-pressed={complete} onClick={() => onToggle(task)} disabled={busy}>{complete && <Check size={17} strokeWidth={3}/>}</button>
    <div className="task-main">
      <div className="task-top"><span className="subject">{task.subject}</span><span className={'priority ' + task.priority.toLowerCase()}><i/>{task.priority}</span></div>
      <h3>{task.title}</h3>
      {task.notes && <p className="notes">{task.notes}</p>}
      <div className="task-bottom"><span className={late ? 'due late' : 'due'}><CalendarDays size={15}/>{formatDate(task.dueDate)}{late && ' · Overdue'}</span><span className={'task-status ' + (complete ? 'done' : '')}>{complete ? 'Completed' : 'Pending'}</span></div>
    </div>
    <div className="task-actions"><button className="icon-button" aria-label={'Edit ' + task.title} title="Edit" onClick={() => onEdit(task)} disabled={busy}><Pencil size={18}/></button><button className="icon-button danger" aria-label={'Delete ' + task.title} title="Delete" onClick={() => onDelete(task)} disabled={busy}><Trash2 size={18}/></button></div>
  </article>;
}
