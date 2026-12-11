// 1. Storage Keys & Initial State
const STORAGE_KEY = 'kanban_tasks_v1';
const THEME_KEY = 'kanban_theme_v1';

const defaultTasks = [
  {
    id: '1700001',
    title: 'Setup Git workflow',
    description: 'Create dev and feature branches for the Kanban project.',
    priority: 'high',
    status: 'todo'
  }
];

let tasks = loadTasks();

// 2. DOM References
const taskForm = document.getElementById('task-form');
const titleInput = document.getElementById('task-title');
const descInput = document.getElementById('task-desc');
const prioritySelect = document.getElementById('task-priority');
const searchInput = document.getElementById('search-input');
const filterPriority = document.getElementById('filter-priority');
const themeToggle = document.getElementById('theme-toggle');
const board = document.getElementById('board');
const columns = document.querySelectorAll('.column');

const lists = {
  'todo': document.getElementById('list-todo'),
  'in-progress': document.getElementById('list-in-progress'),
  'done': document.getElementById('list-done')
};

const counts = {
  'todo': document.getElementById('count-todo'),
  'in-progress': document.getElementById('count-in-progress'),
  'done': document.getElementById('count-done')
};

// 3. Persistence Helpers
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : defaultTasks;
  } catch (err) {
    console.error('Failed to parse tasks from localStorage:', err);
    return defaultTasks;
  }
}

// 4. Theme Management
function applyTheme(theme) {
  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    themeToggle.textContent = 'Light Mode';
  } else {
    document.documentElement.removeAttribute('data-theme');
    themeToggle.textContent = 'Dark Mode';
  }
}

const savedTheme = localStorage.getItem(THEME_KEY) || 'light';
applyTheme(savedTheme);

themeToggle.addEventListener('click', () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const nextTheme = isDark ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, nextTheme);
  applyTheme(nextTheme);
});

// 5. Security & Card Template Helpers
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function createCardHTML(task) {
  return `
    <article class="task-card" draggable="true" data-id="${task.id}">
      <div class="card-top">
        <span class="badge priority-${task.priority}">${task.priority}</span>
        <button type="button" class="btn-delete" data-delete-id="${task.id}" aria-label="Delete task">
          &times;
        </button>
      </div>
      <h3 class="card-title">${escapeHTML(task.title)}</h3>
      ${task.description ? `<p class="card-desc">${escapeHTML(task.description)}</p>` : ''}
    </article>
  `;
}

// 6. Render Board (Applies Active Search & Priority Filters)
function renderBoard() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedPriority = filterPriority.value;
  const statuses = ['todo', 'in-progress', 'done'];

  statuses.forEach((status) => {
    const matchingTasks = tasks.filter((task) => {
      const matchesStatus = task.status === status;
      const matchesPriority = selectedPriority === 'all' || task.priority === selectedPriority;
      const matchesQuery =
        !query ||
        task.title.toLowerCase().includes(query) ||
        (task.description && task.description.toLowerCase().includes(query));

      return matchesStatus && matchesPriority && matchesQuery;
    });

    lists[status].innerHTML = matchingTasks.length
      ? matchingTasks.map(createCardHTML).join('')
      : `<p class="empty-state">No tasks</p>`;

    counts[status].textContent = matchingTasks.length;
  });
}

// 7. Create & Delete Events
taskForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const title = titleInput.value.trim();
  const description = descInput.value.trim();
  const priority = prioritySelect.value;

  if (!title) return;

  tasks.push({
    id: Date.now().toString(),
    title,
    description,
    priority,
    status: 'todo'
  });

  saveTasks();
  taskForm.reset();
  renderBoard();
});

board.addEventListener('click', (e) => {
  const deleteBtn = e.target.closest('[data-delete-id]');
  if (!deleteBtn) return;

  tasks = tasks.filter((task) => task.id !== deleteBtn.dataset.deleteId);
  saveTasks();
  renderBoard();
});

// 8. Live Filter Events
searchInput.addEventListener('input', renderBoard);
filterPriority.addEventListener('change', renderBoard);

// 9. Drag-and-Drop Events
board.addEventListener('dragstart', (e) => {
  const card = e.target.closest('.task-card');
  if (!card) return;

  e.dataTransfer.setData('text/plain', card.dataset.id);
  e.dataTransfer.effectAllowed = 'move';
  card.classList.add('dragging');
});

board.addEventListener('dragend', (e) => {
  const card = e.target.closest('.task-card');
  if (card) card.classList.remove('dragging');
});

columns.forEach((column) => {
  column.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    column.classList.add('drag-over');
  });

  column.addEventListener('dragleave', (e) => {
    if (!column.contains(e.relatedTarget)) {
      column.classList.remove('drag-over');
    }
  });

  column.addEventListener('drop', (e) => {
    e.preventDefault();
    column.classList.remove('drag-over');

    const draggedId = e.dataTransfer.getData('text/plain');
    const newStatus = column.dataset.status;
    const task = tasks.find((t) => t.id === draggedId);

    if (task && task.status !== newStatus) {
      task.status = newStatus;
      saveTasks();
      renderBoard();
    }
  });
});

// 10. Initial Render
renderBoard();