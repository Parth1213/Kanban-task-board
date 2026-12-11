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

// 8. Initial Render
renderBoard();