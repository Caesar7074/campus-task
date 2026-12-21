import { useEffect, useMemo, useState } from 'react';
import { BookOpen, CalendarClock, CheckCircle2, CircleAlert, ClipboardList, LayoutDashboard, ListChecks, Plus, Search, X, SlidersHorizontal, GraduationCap } from 'lucide-react';
import { api } from './api.js';
import { overdue } from './dates.js';
import TaskForm from './components/TaskForm.jsx';
import TaskCard from './components/TaskCard.jsx';

const filters = ['All', 'Pending', 'Completed', 'Overdue'];
const statIcons = [ClipboardList, CalendarClock, CheckCircle2, CircleAlert];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [priority, setPriority] = useState('Any priority');
  const [sort, setSort] = useState('Due date');
  const [editor, setEditor] = useState(null);
  const [busy, setBusy] = useState(false);
  const reload = async () => {
    setLoading(true); setError('');
    try { setTasks(await api.list()); }
    catch (err) { setError('Could not load assignments. ' + err.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { reload(); }, []);
  const stats = [tasks.length, tasks.filter(t => t.status === 'Pending').length, tasks.filter(t => t.status === 'Completed').length, tasks.filter(overdue).length];
  const progress = stats[0] ? Math.round(stats[2] / stats[0] * 100) : 0;
  const visible = useMemo(() => {
    let result = tasks.filter(t => {
      const matchesText = [t.title, t.subject, t.notes || ''].some(s => s.toLowerCase().includes(query.trim().toLowerCase()));
      const matchesStatus = filter === 'All' || (filter === 'Overdue' ? overdue(t) : t.status === filter);
      return matchesText && matchesStatus && (priority === 'Any priority' || t.priority === priority);
    });
    const rank = { High: 0, Medium: 1, Low: 2 };
    return result.sort((a, b) => sort === 'Priority' ? rank[a.priority] - rank[b.priority] || a.dueDate.localeCompare(b.dueDate) : sort === 'Newest' ? b.createdAt.localeCompare(a.createdAt) : a.dueDate.localeCompare(b.dueDate));
  }, [tasks, query, filter, priority, sort]);
  const save = async data => {
    const current = editor.task;
    const saved = current ? await api.update(current._id, data) : await api.create(data);
    setTasks(prev => current ? prev.map(t => t._id === saved._id ? saved : t) : [...prev, saved]);
    setEditor(null); setNotice(current ? 'Assignment updated.' : 'Assignment added.');
  };
  const act = async (fn, message) => {
    setBusy(true); setError('');
    try { await fn(); setNotice(message); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };
  const toggle = t => act(async () => {
    const saved = await api.update(t._id, { status: t.status === 'Completed' ? 'Pending' : 'Completed' });
    setTasks(prev => prev.map(item => item._id === saved._id ? saved : item));
  }, t.status === 'Completed' ? 'Marked pending.' : 'Assignment completed!');
  const remove = t => {
    if (!window.confirm('Delete "' + t.title + '"? This cannot be undone.')) return;
    act(async () => {
      await api.remove(t._id);
      setTasks(prev => prev.filter(item => item._id !== t._id));
    }, 'Assignment deleted.');
  };
  const reset = () => { setQuery(''); setFilter('All'); setPriority('Any priority'); setSort('Due date'); };
  return <div className="shell">
    <aside className="sidebar">
      <a className="brand" href="/" aria-label="CampusTask home"><span className="brand-icon"><GraduationCap size={24}/></span><span>Campus<span className="brand-accent">Task</span></span></a>
      <p className="nav-title">WORKSPACE</p>
      <nav aria-label="Assignment views">
        <button className={filter === 'All' ? 'nav-active' : ''} onClick={reset}><LayoutDashboard size={19}/> Overview</button>
        <button className={filter === 'Pending' ? 'nav-active' : ''} onClick={() => setFilter('Pending')}><CalendarClock size={19}/> Pending <span>{stats[1]}</span></button>
        <button className={filter === 'Completed' ? 'nav-active' : ''} onClick={() => setFilter('Completed')}><ListChecks size={19}/> Completed <span>{stats[2]}</span></button>
        <button className={filter === 'Overdue' ? 'nav-active' : ''} onClick={() => setFilter('Overdue')}><CircleAlert size={19}/> Overdue <span>{stats[3]}</span></button>
      </nav>
      <div className="sidebar-bottom"><div className="progress-card"><div className="progress-heading"><CheckCircle2 size={19}/><strong>Your progress</strong></div><div className="progress-value">{progress}%</div><div className="progress-track"><div style={{width: progress + '%'}}/></div><p>{stats[2]} of {stats[0]} assignments completed</p></div><div className="student"><div className="avatar">S</div><div><b>Student workspace</b><span>Personal planner</span></div></div></div>
    </aside>
    <main>
      <header className="topbar"><span><BookOpen size={18}/> Assignment dashboard</span><span className="date-label">{new Intl.DateTimeFormat('en-IN',{weekday:'short',day:'numeric',month:'long',year:'numeric'}).format(new Date())}</span></header>
      <div className="content">
        <div className="page-heading"><div><h1>Your assignments</h1><p>Stay organized and on top of every deadline.</p></div><button className="primary add" onClick={() => setEditor({task: null})} disabled={loading}><Plus size={19}/> New assignment</button></div>
        <section className="stats" aria-label="Assignment summary">
          {['Total assignments','Pending','Completed','Overdue'].map((label,i) => {
            const Icon = statIcons[i];
            return <div className={'stat stat-' + i} key={label}><span className="stat-icon"><Icon size={22}/></span><div><div className="stat-value">{loading ? '–' : stats[i]}</div><div className="stat-label">{label}</div></div></div>;
          })}
        </section>
        {error && <div className="alert" role="alert"><span>{error}</span><button className="secondary" onClick={reload}>Retry</button></div>}
        {notice && <div className="notice" role="status"><CheckCircle2 size={17}/>{notice}<button className="icon-button" onClick={() => setNotice('')} aria-label="Dismiss notification"><X size={17}/></button></div>}
        <section className="list-section" aria-label="Assignments">
          <div className="section-heading"><h2>Assignment list <span>{visible.length}</span></h2><button className="clear" onClick={reset}>Reset filters</button></div>
          <div className="toolbar"><label className="search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search assignments..." aria-label="Search assignments"/>{query && <button className="icon-button" aria-label="Clear search" onClick={()=>setQuery('')}><X size={16}/></button>}</label><label className="select-wrap"><SlidersHorizontal size={17}/><select aria-label="Filter priority" value={priority} onChange={e=>setPriority(e.target.value)}>{['Any priority','High','Medium','Low'].map(p=><option key={p}>{p}</option>)}</select></label><label className="select-wrap"><select aria-label="Sort assignments" value={sort} onChange={e=>setSort(e.target.value)}>{['Due date','Priority','Newest'].map(s=><option key={s}>{s}</option>)}</select></label></div>
          <div className="tabs" aria-label="Filter by status">{filters.map((f,i)=><button key={f} className={filter===f?'active':''} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f} <span>{stats[i]}</span></button>)}</div>
          <div className="task-list">{loading ? <div className="empty">Loading assignments…</div> : visible.length ? visible.map(task=><TaskCard key={task._id} task={task} onEdit={t=>setEditor({task:t})} onToggle={toggle} onDelete={remove} busy={busy}/>) : <div className="empty"><div className="empty-icon"><ClipboardList size={32}/></div><h3>{tasks.length ? 'No matching assignments' : 'No assignments yet'}</h3><p>{tasks.length ? 'Try a different search or filter.' : 'Create your first assignment to start tracking deadlines.'}</p><button className="secondary" onClick={tasks.length ? reset : ()=>setEditor({task:null})}>{tasks.length ? 'Reset filters' : 'Add assignment'}</button></div>}</div>
        </section>
        <footer>CampusTask · Built with MERN</footer>
      </div>
    </main>
    {editor && <TaskForm task={editor.task} onClose={()=>setEditor(null)} onSave={save}/>}
  </div>;
}
