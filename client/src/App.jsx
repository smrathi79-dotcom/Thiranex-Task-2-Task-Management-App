import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
  const [isLogin, setIsLogin] = useState(true);
  const [authData, setAuthData] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Task States
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    status: 'Pending',
    due_date: '',
  });

  const authHeader = { headers: { Authorization: `Bearer ${token}` } };

  // Fetch Tasks
  const fetchTasks = async () => {
    try {
      const res = await axios.get(`${API_URL}/tasks`, authHeader);
      setTasks(res.data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 400) {
        handleLogout();
      }
    }
  };

  useEffect(() => {
    if (token) fetchTasks();
  }, [token]);

  // Register / Login Submit
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (isLogin) {
        const res = await axios.post(`${API_URL}/auth/login`, {
          email: authData.email,
          password: authData.password,
        });
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setToken(res.data.token);
        setUser(res.data.user);
      } else {
        await axios.post(`${API_URL}/auth/register`, authData);
        setIsLogin(true);
        alert('Registration successful! Please login.');
      }
      setAuthData({ name: '', email: '', password: '' });
    } catch (err) {
      if (!err.response) {
        setAuthError('Backend server is not running! Run "node index.js" in server folder.');
      } else {
        setAuthError(err.response.data?.message || 'Authentication failed');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
    setTasks([]);
  };

  // Create or Update Task
  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return;
    try {
      if (editingId) {
        await axios.put(`${API_URL}/tasks/${editingId}`, taskForm, authHeader);
        setEditingId(null);
      } else {
        await axios.post(`${API_URL}/tasks`, taskForm, authHeader);
      }
      setTaskForm({ title: '', description: '', priority: 'Medium', status: 'Pending', due_date: '' });
      fetchTasks();
    } catch (err) {
      alert('Error saving task');
    }
  };

  // Edit Click
  const handleEdit = (task) => {
    setEditingId(task.id);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      status: task.status,
      due_date: task.due_date ? task.due_date.split('T')[0] : '',
    });
  };

  // Quick Status Toggle
  const handleStatusChange = async (task, newStatus) => {
    await axios.put(
      `${API_URL}/tasks/${task.id}`,
      { ...task, status: newStatus, due_date: task.due_date ? task.due_date.split('T')[0] : '' },
      authHeader
    );
    fetchTasks();
  };

  // Delete Task
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    await axios.delete(`${API_URL}/tasks/${id}`, authHeader);
    fetchTasks();
  };

  // Filtered Tasks
  const filteredTasks = tasks.filter((t) => {
    const matchesStatus = filter === 'All' || t.status === filter;
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // 1. AUTH SCREEN (LOGIN / REGISTER)
  if (!token) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
          <p className="subtitle">Task Management Application</p>
          {authError && <div className="error-msg">{authError}</div>}

          <form onSubmit={handleAuthSubmit}>
            {!isLogin && (
              <input
                type="text"
                placeholder="Enter your full name"
                value={authData.name}
                onChange={(e) => setAuthData({ ...authData, name: e.target.value })}
                required
              />
            )}
            <input
              type="email"
              placeholder="Enter your email address"
              value={authData.email}
              onChange={(e) => setAuthData({ ...authData, email: e.target.value })}
              required
            />
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder={isLogin ? 'Enter your password' : 'Create a password'}
                value={authData.password}
                onChange={(e) => setAuthData({ ...authData, password: e.target.value })}
                style={{ width: '100%', paddingRight: '60px' }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  background: 'transparent',
                  color: '#2563eb',
                  fontSize: '0.8rem',
                  padding: '4px',
                }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <button type="submit" className="btn-primary">
              {isLogin ? 'Login' : 'Register'}
            </button>
          </form>

          <p className="toggle-text">
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <span onClick={() => { setIsLogin(!isLogin); setAuthError(''); }}>
              {isLogin ? 'Register' : 'Login'}
            </span>
          </p>
        </div>
      </div>
    );
  }

  // 2. TASK DASHBOARD SCREEN
  return (
    <div className="app-container">
      <header className="navbar">
        <h1>TaskFlow Manager</h1>
        <div className="nav-right">
          <span>Hi, <strong>{user?.name}</strong></span>
          <button onClick={handleLogout} className="btn-logout">Logout</button>
        </div>
      </header>

      {/* Stats Summary */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>{tasks.length}</h3>
          <p>Total Tasks</p>
        </div>
        <div className="stat-card pending">
          <h3>{tasks.filter((t) => t.status === 'Pending').length}</h3>
          <p>Pending</p>
        </div>
        <div className="stat-card progress">
          <h3>{tasks.filter((t) => t.status === 'In Progress').length}</h3>
          <p>In Progress</p>
        </div>
        <div className="stat-card completed">
          <h3>{tasks.filter((t) => t.status === 'Completed').length}</h3>
          <p>Completed</p>
        </div>
      </div>

      {/* Add / Edit Task Form */}
      <form className="task-form" onSubmit={handleTaskSubmit}>
        <h3>{editingId ? 'Edit Task' : 'Create New Task'}</h3>
        <div className="form-row">
          <input
            type="text"
            placeholder="Task Title *"
            value={taskForm.title}
            onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
            required
          />
          <select
            value={taskForm.priority}
            onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
          >
            <option value="Low">Low Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="High">High Priority</option>
          </select>
          <select
            value={taskForm.status}
            onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
          <input
            type="date"
            value={taskForm.due_date}
            onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })}
          />
        </div>
        <textarea
          placeholder="Task Description (optional)"
          rows="2"
          value={taskForm.description}
          onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
        />
        <div className="form-actions">
          <button type="submit" className="btn-primary">
            {editingId ? 'Update Task' : '+ Add Task'}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn-cancel"
              onClick={() => {
                setEditingId(null);
                setTaskForm({ title: '', description: '', priority: 'Medium', status: 'Pending', due_date: '' });
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Filter & Search Bar */}
      <div className="controls-bar">
        <div className="filter-tabs">
          {['All', 'Pending', 'In Progress', 'Completed'].map((tab) => (
            <button
              key={tab}
              className={filter === tab ? 'active' : ''}
              onClick={() => setFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
        <input
          type="text"
          className="search-input"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Task List */}
      <div className="task-grid">
        {filteredTasks.length === 0 ? (
          <p className="empty-state">No tasks found. Create one above!</p>
        ) : (
          filteredTasks.map((task) => (
            <div key={task.id} className={`task-card ${task.status === 'Completed' ? 'done' : ''}`}>
              <div className="task-header">
                <span className={`badge priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
                <select
                  className={`status-select status-${task.status.replace(' ', '').toLowerCase()}`}
                  value={task.status}
                  onChange={(e) => handleStatusChange(task, e.target.value)}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
              <h4>{task.title}</h4>
              {task.description && <p className="task-desc">{task.description}</p>}
              {task.due_date && (
                <p className="due-date">Due: {new Date(task.due_date).toLocaleDateString()}</p>
              )}
              <div className="card-actions">
                <button onClick={() => handleEdit(task)} className="btn-edit">Edit</button>
                <button onClick={() => handleDelete(task.id)} className="btn-delete">Delete</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;