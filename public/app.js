const $ = (selector) => document.querySelector(selector);
const list = $('#task-list');
const createForm = $('#create-form');
const editDialog = $('#edit-dialog');
let tasks = [];
let activeFilter = 'all';
let editingId = null;
let toastTimer;

const api = async (path, options = {}) => {
  const response = await fetch(path, {
    ...options,
    headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers }
  });
  if (response.status === 204) return null;
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error?.message || `Request failed (${response.status})`);
  return payload.data;
};

const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const dateInputValue = (value) => value ? new Date(value).toISOString().slice(0, 10) : '';
const friendlyDate = (value) => {
  if (!value) return '';
  const due = new Date(value);
  const today = new Date();
  const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  const todayDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const difference = Math.round((dueDay - todayDay) / 86400000);
  const label = difference === 0 ? 'Today' : difference === 1 ? 'Tomorrow' : due.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  return { label, overdue: difference < 0 };
};

function notify(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

function updateCounts() {
  const active = tasks.filter((task) => !task.isCompleted).length;
  const completed = tasks.length - active;
  $('#task-total').textContent = tasks.length;
  $('#sidebar-count').textContent = active;
  $('#all-count').textContent = tasks.length;
  $('#active-count').textContent = active;
  $('#completed-count').textContent = completed;
  $('#section-subtitle').textContent = tasks.length ? `${active ? `${active} thing${active === 1 ? '' : 's'} left to do` : 'Everything is checked off'} · shared with your team` : 'A clear list is a kind place to start.';
}

function taskMarkup(task) {
  const due = friendlyDate(task.dueDate);
  const description = task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : '';
  const dueMarkup = due ? `<span class="due-chip ${due.overdue && !task.isCompleted ? 'overdue' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v3m10-3v3M4.5 9h15M5 5h14a1 1 0 0 1 1 1v13H4V6a1 1 0 0 1 1-1Z"/></svg>${escapeHtml(due.label)}</span>` : '';
  return `<article class="task-row ${task.isCompleted ? 'is-complete' : ''}" data-id="${escapeHtml(task.id)}">
    <button class="check-button" type="button" aria-label="${task.isCompleted ? 'Mark as to do' : 'Mark as completed'}" aria-pressed="${task.isCompleted}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3.2 3.2L13 4.8"/></svg></button>
    <div class="task-copy"><div class="task-title">${escapeHtml(task.title)}</div>${description}${dueMarkup ? `<div class="task-meta">${dueMarkup}</div>` : ''}</div>
    <div class="task-actions"><button class="task-action edit" type="button" aria-label="Edit ${escapeHtml(task.title)}" title="Edit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5 5 5M4 20l4.5-1 10.8-10.8a2.1 2.1 0 0 0-3-3L5.5 16 4 20Z"/></svg></button><button class="task-action delete" type="button" aria-label="Delete ${escapeHtml(task.title)}" title="Delete"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button></div>
  </article>`;
}

function render() {
  updateCounts();
  const visible = tasks.filter((task) => activeFilter === 'all' || (activeFilter === 'active' ? !task.isCompleted : task.isCompleted));
  list.innerHTML = visible.map(taskMarkup).join('');
  list.hidden = !visible.length;
  const empty = $('#empty-state');
  empty.hidden = visible.length > 0;
  $('#error-state').hidden = true;
  if (tasks.length === 0) {
    $('#empty-title').textContent = 'A fresh start.';
    $('#empty-copy').textContent = 'Add your first task above and give your day a little direction.';
  } else if (!visible.length) {
    $('#empty-title').textContent = activeFilter === 'active' ? 'You’re all caught up.' : 'Nothing here just yet.';
    $('#empty-copy').textContent = activeFilter === 'active' ? 'Enjoy the breathing room, or check out your completed tasks.' : 'Tasks will show up here when they’re done.';
  }
  list.setAttribute('aria-busy', 'false');
}

async function loadTasks() {
  list.setAttribute('aria-busy', 'true');
  list.hidden = false;
  $('#empty-state').hidden = true;
  $('#error-state').hidden = true;
  try {
    tasks = await api('/api/tasks');
    render();
    $('#connection-label').textContent = 'All changes in sync';
    $('.status-dot').classList.add('online');
  } catch (error) {
    list.innerHTML = '';
    list.hidden = true;
    $('#error-copy').textContent = error.message.includes('fetch') ? 'The API is unavailable. Start the server and make sure MongoDB is connected.' : error.message;
    $('#error-state').hidden = false;
    $('#connection-label').textContent = 'Connection unavailable';
    $('.status-dot').classList.remove('online');
  }
}

function toIsoDate(dateValue) {
  return dateValue ? new Date(`${dateValue}T23:59:00`).toISOString() : null;
}

createForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const title = $('#new-title').value.trim();
  if (!title) return;
  const submitButton = createForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  try {
    const created = await api('/api/tasks', { method: 'POST', body: JSON.stringify({ title, dueDate: toIsoDate($('#new-due-date').value) }) });
    tasks.unshift(created);
    createForm.reset();
    activeFilter = 'all';
    setFilterTab();
    render();
    $('#new-title').focus();
    notify('Task added to your shared list');
  } catch (error) { notify(error.message); }
  finally { submitButton.disabled = false; }
});

function setFilterTab() {
  document.querySelectorAll('.filter-tab').forEach((tab) => {
    const selected = tab.dataset.filter === activeFilter;
    tab.classList.toggle('selected', selected);
    tab.setAttribute('aria-selected', String(selected));
  });
}

document.querySelectorAll('.filter-tab').forEach((tab) => tab.addEventListener('click', () => {
  activeFilter = tab.dataset.filter;
  setFilterTab();
  render();
}));

list.addEventListener('click', async (event) => {
  const row = event.target.closest('.task-row');
  if (!row) return;
  const task = tasks.find((item) => item.id === row.dataset.id);
  if (!task) return;
  if (event.target.closest('.check-button')) {
    try {
      const updated = await api(`/api/tasks/${task.id}`, { method: 'PATCH', body: JSON.stringify({ isCompleted: !task.isCompleted }) });
      tasks = tasks.map((item) => item.id === updated.id ? updated : item);
      render();
    } catch (error) { notify(error.message); }
  } else if (event.target.closest('.edit')) {
    editingId = task.id;
    $('#edit-title').value = task.title;
    $('#edit-description').value = task.description || '';
    $('#edit-due-date').value = dateInputValue(task.dueDate);
    editDialog.showModal();
    $('#edit-title').focus();
  } else if (event.target.closest('.delete')) {
    if (!window.confirm(`Delete “${task.title}”?`)) return;
    try {
      await api(`/api/tasks/${task.id}`, { method: 'DELETE' });
      tasks = tasks.filter((item) => item.id !== task.id);
      render();
      notify('Task deleted');
    } catch (error) { notify(error.message); }
  }
});

$('#edit-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const saveButton = $('#edit-form').querySelector('button[type="submit"]');
  saveButton.disabled = true;
  try {
    const updated = await api(`/api/tasks/${editingId}`, { method: 'PATCH', body: JSON.stringify({ title: $('#edit-title').value.trim(), description: $('#edit-description').value.trim(), dueDate: toIsoDate($('#edit-due-date').value) }) });
    tasks = tasks.map((item) => item.id === updated.id ? updated : item);
    editDialog.close();
    render();
    notify('Task updated');
  } catch (error) { notify(error.message); }
  finally { saveButton.disabled = false; }
});

$('.close-dialog').addEventListener('click', () => editDialog.close());
$('.cancel-edit').addEventListener('click', () => editDialog.close());
$('#refresh-button').addEventListener('click', loadTasks);
$('#retry-button').addEventListener('click', loadTasks);
$('#today-label').textContent = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date());

loadTasks();
