import { useState } from 'react'
import './App.css'

function App() {
  const [tasks, setTasks] = useState([])
  const [input, setInput] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState('medium')
  const [reminder, setReminder] = useState('')
  const [project, setProject] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editData, setEditData] = useState({})
  
  // Filter states
  const [filterPriority, setFilterPriority] = useState('all')
  const [filterProject, setFilterProject] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterDueDateRange, setFilterDueDateRange] = useState('all')
  
  // Sort state
  const [sortBy, setSortBy] = useState('priority')

  const addTask = () => {
    if (input.trim() !== '') {
      setTasks([...tasks, {
        id: Date.now(),
        title: input,
        completed: false,
        priority,
        dueDate,
        reminder,
        project: project || 'General',
        createdAt: new Date().toLocaleDateString()
      }])
      setInput('')
      setDueDate('')
      setPriority('medium')
      setReminder('')
      setProject('')
    }
  }

  const startEdit = (task) => {
    setEditingId(task.id)
    setEditData(task)
  }

  const saveEdit = () => {
    setTasks(tasks.map(task =>
      task.id === editingId ? editData : task
    ))
    setEditingId(null)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditData({})
  }

  const toggleTask = (id) => {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ))
  }

  const deleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id))
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      addTask()
    }
  }

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return '#ff6b6b'
      case 'medium': return '#ffd93d'
      case 'low': return '#6bcf7f'
      default: return '#667eea'
    }
  }

  const isOverdue = (dueDate) => {
    if (!dueDate) return false
    return new Date(dueDate) < new Date() && new Date(dueDate).toDateString() !== new Date().toDateString()
  }

  const getUniqueProjects = () => {
    const projects = new Set(tasks.map(task => task.project))
    return Array.from(projects).sort()
  }

  const getDaysUntilDue = (dueDate) => {
    if (!dueDate) return null
    const today = new Date()
    const due = new Date(dueDate)
    const diffTime = due - today
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const filterByDateRange = (task) => {
    if (filterDueDateRange === 'all') return true
    if (!task.dueDate) return filterDueDateRange === 'no-date'
    
    const daysUntil = getDaysUntilDue(task.dueDate)
    
    switch(filterDueDateRange) {
      case 'overdue':
        return isOverdue(task.dueDate)
      case 'today':
        return new Date(task.dueDate).toDateString() === new Date().toDateString()
      case 'this-week':
        return daysUntil >= 0 && daysUntil <= 7
      case 'this-month':
        return daysUntil >= 0 && daysUntil <= 30
      case 'future':
        return daysUntil > 30
      case 'no-date':
        return !task.dueDate
      default:
        return true
    }
  }

  // Apply filters
  let filteredTasks = tasks.filter(task => {
    let matches = true
    
    if (filterPriority !== 'all') {
      matches = matches && task.priority === filterPriority
    }
    
    if (filterProject !== 'all') {
      matches = matches && task.project === filterProject
    }
    
    if (filterStatus !== 'all') {
      matches = matches && (
        filterStatus === 'completed' ? task.completed : !task.completed
      )
    }
    
    if (!filterByDateRange(task)) {
      matches = false
    }
    
    return matches
  })

  // Apply sorting
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    switch(sortBy) {
      case 'priority':
        const priorityOrder = { high: 0, medium: 1, low: 2 }
        return priorityOrder[a.priority] - priorityOrder[b.priority]
      
      case 'priority-asc':
        const priorityOrderAsc = { low: 0, medium: 1, high: 2 }
        return priorityOrderAsc[a.priority] - priorityOrderAsc[b.priority]
      
      case 'due-date':
        if (!a.dueDate && !b.dueDate) return 0
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return new Date(a.dueDate) - new Date(b.dueDate)
      
      case 'due-date-latest':
        if (!a.dueDate && !b.dueDate) return 0
        if (!a.dueDate) return -1
        if (!b.dueDate) return 1
        return new Date(b.dueDate) - new Date(a.dueDate)
      
      case 'created':
        return b.createdAt - a.createdAt
      
      case 'title':
        return a.title.localeCompare(b.title)
      
      case 'project':
        return a.project.localeCompare(b.project)
      
      default:
        return 0
    }
  })

  return (
    <div className="app">
      <h1>Tasks</h1>
      
      <div className="input-section">
        <div className="input-row">
          <input
            type="text"
            placeholder="Add a new task..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            className="task-input"
          />
          <button onClick={addTask} className="add-btn">Add Task</button>
        </div>

        <div className="options-row">
          <div className="option-group">
            <label>Project:</label>
            <input
              type="text"
              placeholder="e.g., Work, Personal"
              value={project}
              onChange={(e) => setProject(e.target.value)}
              className="text-input"
            />
          </div>

          <div className="option-group">
            <label>Priority:</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="select-input">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="option-group">
            <label>Due Date:</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="date-input"
            />
          </div>

          <div className="option-group">
            <label>Reminder:</label>
            <input
              type="time"
              value={reminder}
              onChange={(e) => setReminder(e.target.value)}
              className="time-input"
            />
          </div>
        </div>
      </div>

      <div className="controls-section">
        <div className="sorting-section">
          <label>Sort by:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="sort-select">
            <option value="priority">Priority (High → Low)</option>
            <option value="priority-asc">Priority (Low → High)</option>
            <option value="due-date">Due Date (Earliest First)</option>
            <option value="due-date-latest">Due Date (Latest First)</option>
            <option value="created">Recently Created</option>
            <option value="title">Title (A-Z)</option>
            <option value="project">Project Name</option>
          </select>
        </div>
      </div>

      <div className="filters-section">
        <div className="filter-group">
          <label className="filter-label">Priority</label>
          <div className="filter-buttons">
            <button 
              className={`filter-btn ${filterPriority === 'all' ? 'active' : ''}`}
              onClick={() => setFilterPriority('all')}
            >
              All
            </button>
            <button 
              className={`filter-btn high ${filterPriority === 'high' ? 'active' : ''}`}
              onClick={() => setFilterPriority('high')}
            >
              High
            </button>
            <button 
              className={`filter-btn medium ${filterPriority === 'medium' ? 'active' : ''}`}
              onClick={() => setFilterPriority('medium')}
            >
              Medium
            </button>
            <button 
              className={`filter-btn low ${filterPriority === 'low' ? 'active' : ''}`}
              onClick={() => setFilterPriority('low')}
            >
              Low
            </button>
          </div>
        </div>

        <div className="filter-group">
          <label className="filter-label">Due Date</label>
          <div className="filter-buttons">
            <button 
              className={`filter-btn ${filterDueDateRange === 'all' ? 'active' : ''}`}
              onClick={() => setFilterDueDateRange('all')}
            >
              All
            </button>
            <button 
              className={`filter-btn ${filterDueDateRange === 'overdue' ? 'active' : ''}`}
              onClick={() => setFilterDueDateRange('overdue')}
            >
              Overdue
            </button>
            <button 
              className={`filter-btn ${filterDueDateRange === 'today' ? 'active' : ''}`}
              onClick={() => setFilterDueDateRange('today')}
            >
              Today
            </button>
            <button 
              className={`filter-btn ${filterDueDateRange === 'this-week' ? 'active' : ''}`}
              onClick={() => setFilterDueDateRange('this-week')}
            >
              This Week
            </button>
            <button 
              className={`filter-btn ${filterDueDateRange === 'this-month' ? 'active' : ''}`}
              onClick={() => setFilterDueDateRange('this-month')}
            >
              This Month
            </button>
            <button 
              className={`filter-btn ${filterDueDateRange === 'future' ? 'active' : ''}`}
              onClick={() => setFilterDueDateRange('future')}
            >
              Future
            </button>
            <button 
              className={`filter-btn ${filterDueDateRange === 'no-date' ? 'active' : ''}`}
              onClick={() => setFilterDueDateRange('no-date')}
            >
              No Date
            </button>
          </div>
        </div>

        {getUniqueProjects().length > 0 && (
          <div className="filter-group">
            <label className="filter-label">Project</label>
            <div className="filter-buttons">
              <button 
                className={`filter-btn ${filterProject === 'all' ? 'active' : ''}`}
                onClick={() => setFilterProject('all')}
              >
                All
              </button>
              {getUniqueProjects().map(proj => (
                <button 
                  key={proj}
                  className={`filter-btn ${filterProject === proj ? 'active' : ''}`}
                  onClick={() => setFilterProject(proj)}
                >
                  {proj}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="filter-group">
          <label className="filter-label">Status</label>
          <div className="filter-buttons">
            <button 
              className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
              onClick={() => setFilterStatus('all')}
            >
              All
            </button>
            <button 
              className={`filter-btn ${filterStatus === 'pending' ? 'active' : ''}`}
              onClick={() => setFilterStatus('pending')}
            >
              Pending
            </button>
            <button 
              className={`filter-btn ${filterStatus === 'completed' ? 'active' : ''}`}
              onClick={() => setFilterStatus('completed')}
            >
              Completed
            </button>
          </div>
        </div>
      </div>

      <div className="tasks-list">
        {sortedTasks.length === 0 ? (
          <p className="empty">No tasks match your filters. Create one above!</p>
        ) : (
          sortedTasks.map(task => (
            <div key={task.id} className={`task-item ${task.completed ? 'completed' : ''} ${isOverdue(task.dueDate) ? 'overdue' : ''}`}>
              {editingId === task.id ? (
                <div className="edit-mode">
                  <input
                    type="text"
                    value={editData.title}
                    onChange={(e) => setEditData({...editData, title: e.target.value})}
                    className="edit-input"
                  />
                  <input
                    type="text"
                    value={editData.project}
                    onChange={(e) => setEditData({...editData, project: e.target.value})}
                    placeholder="Project"
                    className="edit-input"
                  />
                  <select 
                    value={editData.priority} 
                    onChange={(e) => setEditData({...editData, priority: e.target.value})}
                    className="edit-select"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                  <input
                    type="date"
                    value={editData.dueDate}
                    onChange={(e) => setEditData({...editData, dueDate: e.target.value})}
                    className="edit-date"
                  />
                  <input
                    type="time"
                    value={editData.reminder}
                    onChange={(e) => setEditData({...editData, reminder: e.target.value})}
                    className="edit-time"
                  />
                  <button onClick={saveEdit} className="save-btn">Save</button>
                  <button onClick={cancelEdit} className="cancel-btn">Cancel</button>
                </div>
              ) : (
                <>
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                    className="task-checkbox"
                  />
                  <div className="task-content">
                    <div className="task-header">
                      <span className={`task-title ${task.completed ? 'completed' : ''}`}>
                        {task.title}
                      </span>
                      <div className="badges">
                        <span className="priority-badge" style={{backgroundColor: getPriorityColor(task.priority)}}>
                          {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                        </span>
                        {task.project && (
                          <span className="project-badge">
                            {task.project}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="task-details">
                      {task.dueDate && (
                        <span className={`detail-item ${isOverdue(task.dueDate) ? 'overdue-text' : ''}`}>
                          {new Date(task.dueDate).toLocaleDateString()} 
                          {getDaysUntilDue(task.dueDate) !== null && (
                            <span className="days-info">
                              ({getDaysUntilDue(task.dueDate) === 0 ? 'Today' : getDaysUntilDue(task.dueDate) > 0 ? `${getDaysUntilDue(task.dueDate)}d` : 'Overdue'})
                            </span>
                          )}
                        </span>
                      )}
                      {task.reminder && (
                        <span className="detail-item">
                          {task.reminder}
                        </span>
                      )}
                    </div>
                  </div>
                  <button onClick={() => startEdit(task)} className="edit-btn">Edit</button>
                  <button onClick={() => deleteTask(task.id)} className="delete-btn">Delete</button>
                </>
              )}
            </div>
          ))
        )}
      </div>

      <div className="stats">
        <div className="stat">
          <span>Total:</span>
          <strong>{tasks.length}</strong>
        </div>
        <div className="stat">
          <span>Completed:</span>
          <strong>{tasks.filter(t => t.completed).length}</strong>
        </div>
        <div className="stat">
          <span>Pending:</span>
          <strong>{tasks.filter(t => !t.completed).length}</strong>
        </div>
        <div className="stat">
          <span>Overdue:</span>
          <strong>{tasks.filter(t => !t.completed && isOverdue(t.dueDate)).length}</strong>
        </div>
      </div>
    </div>
  )
}

export default App
