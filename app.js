// 1. Central Application State
let tasks = [
  {
    id: '1700001',
    title: 'Setup Git workflow',
    description: 'Create dev and feature branches for the Kanban project.',
    priority: 'high',
    status: 'todo'
  }
];

// 2. DOM References
const taskForm = document.getElementById('task-form');
const titleInput = document.getElementById('task-title');
const descInput = document.getElementById('task-desc');
const prioritySelect = document.getElementById('task-priority');
const board = document.getElementById('board');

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

// dark-mode light-mode
const THEME_KEY = 'kanban_theme_v1';
const themeToggle = document.getElementById('theme-toggle');

function applyTheme(theme) {
  const isDark = theme === 'dark';

  if (isDark) {
    document.documentElement.dataset.theme = 'dark';
  } else {
    delete document.documentElement.dataset.theme;
  }

  if (themeToggle) {
    themeToggle.textContent = isDark ? 'Light Mode' : 'Dark Mode';
    themeToggle.setAttribute('aria-pressed', String(isDark));
  }

  try {
    localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

function initTheme() {
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem(THEME_KEY);
  } catch {
    savedTheme = null;
  }

  if (savedTheme === 'dark' || savedTheme === 'light') {
    applyTheme(savedTheme);
    return;
  }

  const prefersDark =
    window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(prefersDark ? 'dark' : 'light');
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const nextTheme =
      document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
  });
}

initTheme();

// 3. Helper: Prevent HTML injection from user input
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// 4. Create Card HTML String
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

// 5. Render Board from State
function renderBoard() {
  const statuses = ['todo', 'in-progress', 'done'];

  statuses.forEach((status) => {
    const filteredTasks = tasks.filter((task) => task.status === status);
    lists[status].innerHTML = filteredTasks.map(createCardHTML).join('');
    counts[status].textContent = filteredTasks.length;
  });
}

// 6. Create Task (Form Submission)
taskForm.addEventListener('submit', (e) => {
  e.preventDefault(); // Stop page reload

  const title = titleInput.value.trim();
  const description = descInput.value.trim();
  const priority = prioritySelect.value;

  if (!title) return;

  const newTask = {
    id: Date.now().toString(),
    title,
    description,
    priority,
    status: 'todo'
  };

  tasks.push(newTask);
  taskForm.reset();
  renderBoard();
});

// 7. Delete Task (Event Delegation on Board)
board.addEventListener('click', (e) => {
  const deleteBtn = e.target.closest('[data-delete-id]');
  if (!deleteBtn) return;

  const idToDelete = deleteBtn.dataset.deleteId;
  tasks = tasks.filter((task) => task.id !== idToDelete);
  renderBoard();
});

// 8. Native Drag-and-Drop
const columns = document.querySelectorAll('.column');

// A. Drag Start & End (Event Delegation on Board)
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

// B. Drop Zones (Columns)
columns.forEach((column) => {
  column.addEventListener('dragover', (e) => {
    e.preventDefault(); // Mandatory: tells browser this column accepts drops
    e.dataTransfer.dropEffect = 'move';
    column.classList.add('drag-over');
  });

  column.addEventListener('dragleave', (e) => {
    // Only remove highlight when leaving the column itself, not its child elements
    if (!column.contains(e.relatedTarget)) {
      column.classList.remove('drag-over');
    }
  });

  column.addEventListener('drop', (e) => {
    e.preventDefault();
    column.classList.remove('drag-over');

    const draggedId = e.dataTransfer.getData('text/plain');
    const newStatus = column.dataset.status;

    // Update task status in state and re-render
    const task = tasks.find((t) => t.id === draggedId);
    if (task && task.status !== newStatus) {
      task.status = newStatus;
      renderBoard();
    }
  });
});

// 8. Initial Render
renderBoard();

