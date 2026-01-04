// Initialize the app
let todos = [];
const editModal = new bootstrap.Modal(document.getElementById('editModal'));

// DOM Elements
const todoForm = document.getElementById('todoForm');
const todoTitle = document.getElementById('todoTitle');
const todoDescription = document.getElementById('todoDescription');
const todosList = document.getElementById('todosList');
const totalTodos = document.getElementById('totalTodos');
const completedTodos = document.getElementById('completedTodos');
const pendingTodos = document.getElementById('pendingTodos');

// Form submission
todoForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  if (todoTitle.value.trim() === '') {
    alert('Please enter a task title');
    return;
  }

  try {
    const response = await fetch('/api/todos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: todoTitle.value,
        description: todoDescription.value
      })
    });

    if (response.ok) {
      todoTitle.value = '';
      todoDescription.value = '';
      await loadTodos();
    } else {
      alert('Error adding todo');
    }
  } catch (error) {
    console.error('Error:', error);
    alert('Error adding todo');
  }
});

// Load todos from server
async function loadTodos() {
  try {
    const response = await fetch('/api/todos');
    todos = await response.json();
    renderTodos();
    updateStats();
  } catch (error) {
    console.error('Error loading todos:', error);
  }
}

// Render todos
function renderTodos() {
  if (todos.length === 0) {
    todosList.innerHTML = '<p class="text-muted text-center">No tasks yet. Add one to get started! 🎯</p>';
    return;
  }

  todosList.innerHTML = todos
    .map(todo => `
      <div class="todo-item ${todo.completed ? 'completed' : ''}">
        <input type="checkbox" class="form-check-input" ${todo.completed ? 'checked' : ''} 
               onchange="toggleTodo(${todo.id})">
        <div class="todo-content" onclick="editTodo(${todo.id})">
          <div class="todo-title">${escapeHtml(todo.title)}</div>
          ${todo.description ? `<div class="todo-description">${escapeHtml(todo.description)}</div>` : ''}
          <div class="todo-meta">Created: ${todo.createdAt}</div>
        </div>
        <div class="todo-actions">
          <button class="btn btn-sm btn-warning" onclick="editTodo(${todo.id})">Edit</button>
          <button class="btn btn-sm btn-danger" onclick="deleteTodo(${todo.id})">Delete</button>
        </div>
      </div>
    `)
    .join('');
}

// Toggle todo completion status
async function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (!todo) return;

  try {
    const response = await fetch(`/api/todos/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        completed: !todo.completed
      })
    });

    if (response.ok) {
      await loadTodos();
    }
  } catch (error) {
    console.error('Error updating todo:', error);
  }
}

// Edit todo
function editTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (!todo) return;

  document.getElementById('editId').value = id;
  document.getElementById('editTitle').value = todo.title;
  document.getElementById('editDescription').value = todo.description;
  editModal.show();
}

// Save edited todo
document.getElementById('saveEditBtn').addEventListener('click', async () => {
  const id = parseInt(document.getElementById('editId').value);
  const title = document.getElementById('editTitle').value;
  const description = document.getElementById('editDescription').value;

  if (title.trim() === '') {
    alert('Please enter a task title');
    return;
  }

  try {
    const response = await fetch(`/api/todos/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: title.trim(),
        description: description.trim()
      })
    });

    if (response.ok) {
      editModal.hide();
      await loadTodos();
    }
  } catch (error) {
    console.error('Error updating todo:', error);
    alert('Error updating todo');
  }
});

// Delete todo
async function deleteTodo(id) {
  if (!confirm('Are you sure you want to delete this task?')) {
    return;
  }

  try {
    const response = await fetch(`/api/todos/${id}`, {
      method: 'DELETE'
    });

    if (response.ok) {
      await loadTodos();
    } else {
      alert('Error deleting todo');
    }
  } catch (error) {
    console.error('Error deleting todo:', error);
    alert('Error deleting todo');
  }
}

// Update statistics
function updateStats() {
  const completed = todos.filter(t => t.completed).length;
  const pending = todos.length - completed;

  totalTodos.textContent = todos.length;
  completedTodos.textContent = completed;
  pendingTodos.textContent = pending;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Load todos on page load
document.addEventListener('DOMContentLoaded', () => {
  loadTodos();
});
