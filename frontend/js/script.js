// ============ DARK MODE ============
function initDarkMode() {
  const toggle = document.getElementById('darkModeToggle');
  const htmlElement = document.documentElement;
  const savedTheme = localStorage.getItem('theme') || 'light';
  
  htmlElement.setAttribute('data-bs-theme', savedTheme);
  updateDarkModeIcon(savedTheme);

  toggle.addEventListener('click', () => {
    const currentTheme = htmlElement.getAttribute('data-bs-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    htmlElement.setAttribute('data-bs-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateDarkModeIcon(newTheme);
    showToast(`${newTheme.charAt(0).toUpperCase() + newTheme.slice(1)} mode enabled`, 'info');
  });
}

function updateDarkModeIcon(theme) {
  const toggle = document.getElementById('darkModeToggle');
  toggle.innerHTML = theme === 'light' ? '<i class="bi bi-moon-stars"></i>' : '<i class="bi bi-sun"></i>';
}

// ============ TOAST NOTIFICATIONS ============
function showToast(message, type = 'success') {
  const toastContainer = document.getElementById('toastContainer');
  const toastId = 'toast-' + Date.now();
  const theme = document.documentElement.getAttribute('data-bs-theme') || 'light';
  const headerClass = getToastHeaderClass(type, theme);
  const textClass = theme === 'dark' ? 'text-white' : 'text-dark';
  
  const toastHTML = `
    <div id="${toastId}" class="toast" role="alert" aria-live="assertive" aria-atomic="true">
      <div class="toast-header ${headerClass} ${textClass}">
        <i class="bi bi-${getIconForType(type)} me-2"></i>
        <strong class="me-auto">${type.charAt(0).toUpperCase() + type.slice(1)}</strong>
        <button type="button" class="btn-close ${theme === 'dark' ? 'btn-close-white' : ''}" data-bs-dismiss="toast"></button>
      </div>
      <div class="toast-body">
        ${message}
      </div>
    </div>
  `;
  
  toastContainer.insertAdjacentHTML('beforeend', toastHTML);
  const toastElement = document.getElementById(toastId);
  const toast = new bootstrap.Toast(toastElement);
  toast.show();
  
  toastElement.addEventListener('hidden.bs.toast', () => {
    toastElement.remove();
  });
}

function getIconForType(type) {
  const icons = {
    success: 'check-circle-fill',
    error: 'exclamation-circle-fill',
    warning: 'exclamation-triangle-fill',
    info: 'info-circle-fill'
  };
  return icons[type] || 'info-circle-fill';
}

function getToastHeaderClass(type, theme) {
  if (theme === 'dark') {
    const classes = {
      success: 'bg-success',
      error: 'bg-danger',
      warning: 'bg-warning',
      info: 'bg-info'
    };

    return classes[type] || 'bg-info';
  }

  const classes = {
    success: 'bg-white toast-theme-success',
    error: 'bg-white toast-theme-danger',
    warning: 'bg-white toast-theme-warning',
    info: 'bg-white toast-theme-info'
  };

  return classes[type] || 'bg-white toast-theme-info';
}

// ============ PAGE LOADING ============
function loadPage(page, link = null) {
  fetch(page)
    .then(response => {
      if (!response.ok) {
        throw new Error('Page not found');
      }
      return response.text();
    })
    .then(data => {
      const mainContent = document.getElementById('main-content');
      if (!mainContent) {
        throw new Error('Main content container not found');
      }

      mainContent.innerHTML = data;
      highlightActiveLink(link);

      if (page === 'create-task.html') {
        setupCreateTaskForm();
      }

      if (page === 'task-list.html') {
        renderTaskList();
        setupTaskFilters();
      }
    })
    .catch(error => {
      const mainContent = document.getElementById('main-content');
      if (mainContent) {
        mainContent.innerHTML = '<div class="alert alert-danger"><i class="bi bi-exclamation-circle"></i> Error loading page. Please try again.</div>';
      }
      showToast('Failed to load page', 'error');
    });
}

function highlightActiveLink(activeLink) {
  const links = document.querySelectorAll('.nav-link');
  links.forEach(el => el.classList.remove('active'));
  if (activeLink) {
    activeLink.classList.add('active');
  }
}

window.onload = () => {
  initDarkMode();
  initStaticTitleCounters();
  loadPage('home.html');
};

const taskFilterState = {
  search: '',
  status: 'all',
  priority: 'all'
};

let taskToEditOriginalDueDate = '';

// ============ CREATE TASK FORM ============
function setupCreateTaskForm() {
  const form = document.getElementById('create-task-form');
  if (!form) return;

  setupTitleCounter('title', 'titleCounter', 100);

  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    form.classList.add('was-validated');
    if (!form.checkValidity()) {
      showToast('Please fill in all required fields', 'warning');
      return;
    }

    const task = {
      title: document.getElementById('title').value.trim(),
      description: document.getElementById('description').value.trim(),
      dueDate: parseDueDateValue(document.getElementById('due-date').value),
      status: document.getElementById('status').value,
      priority: document.getElementById('priority').value,
      createdAt: new Date().toISOString()
    };

    try {
      await createTask(task);
      form.reset();
      form.classList.remove('was-validated');
      updateTitleCounter('title', 'titleCounter', 100);
      showToast(`Task "${task.title}" created successfully!`, 'success');

      setTimeout(() => {
        loadPage('task-list.html', document.querySelector('a[href*=task]'));
      }, 1500);
    } catch (error) {
      console.error('Error creating task:', error);
      showToast('Error creating task. Please try again.', 'error');
    }
  });
}

function initStaticTitleCounters() {
  setupTitleCounter('edit-title', 'editTitleCounter', 100);
}

function setupTitleCounter(inputId, counterId, maxLength) {
  const input = document.getElementById(inputId);
  const counter = document.getElementById(counterId);

  if (!input || !counter) {
    return;
  }

  const syncCounter = () => updateTitleCounter(inputId, counterId, maxLength);

  syncCounter();
  input.addEventListener('input', syncCounter);

  const form = input.closest('form');
  if (form) {
    form.addEventListener('reset', () => {
      requestAnimationFrame(syncCounter);
    });
  }
}

function updateTitleCounter(inputId, counterId, maxLength) {
  const input = document.getElementById(inputId);
  const counter = document.getElementById(counterId);

  if (!input || !counter) {
    return;
  }

  const currentLength = input.value.length;
  const remaining = Math.max(0, maxLength - currentLength);
  counter.textContent = `${remaining} left`;

  counter.classList.toggle('text-warning', remaining <= 25 && remaining > 10);
  counter.classList.toggle('text-danger', remaining <= 10);
}

// ============ TASK LIST & RENDERING ============
async function getStoredTasks() {
  try {
    return await loadTaskList();
  } catch (error) {
    console.error('Error reading tasks from the API:', error);
    showToast('Unable to load tasks from the server', 'error');
    return null;
  }
}

async function renderTaskList() {
  const tasks = await getStoredTasks();
  if (tasks === null) {
    return;
  }

  if (tasks.length === 0) {
    clearTaskListView();
    return;
  }

  const filteredTasks = applyTaskFilters(tasks);

  if (filteredTasks.length === 0) {
    const accordion = document.getElementById('taskAccordion');
    const noTasksAlert = document.getElementById('noTasksAlert');
    const taskStats = document.getElementById('taskStats');
    const filterSummary = document.getElementById('filterSummary');

    if (accordion) accordion.innerHTML = '';
    if (noTasksAlert) {
      noTasksAlert.innerHTML = '<i class="bi bi-funnel"></i> No tasks match your filters. <button class="btn btn-link p-0 align-baseline" type="button" id="resetEmptyFiltersBtn">Clear filters</button>';
      noTasksAlert.classList.remove('d-none');
    }
    if (taskStats) taskStats.classList.add('d-none');
    if (filterSummary) filterSummary.textContent = 'No tasks match the current filters';

    const resetButton = document.getElementById('resetEmptyFiltersBtn');
    if (resetButton) {
      resetButton.onclick = clearTaskFilters;
    }
    return;
  }

  const noTasksAlert = document.getElementById('noTasksAlert');
  const taskStats = document.getElementById('taskStats');
  if (noTasksAlert) noTasksAlert.classList.add('d-none');
  if (taskStats) taskStats.classList.remove('d-none');

  const groupedTasks = groupTasksByStatus(filteredTasks);
  renderAccordion(groupedTasks, taskFilterState.status === 'all');

  updateTaskStats(filteredTasks);
  updateFilterSummary(tasks.length, filteredTasks.length);
}

function clearTaskListView() {
  const accordion = document.getElementById('taskAccordion');
  const noTasksAlert = document.getElementById('noTasksAlert');
  const taskStats = document.getElementById('taskStats');
  const filterSummary = document.getElementById('filterSummary');

  if (accordion) accordion.innerHTML = '';
  if (noTasksAlert) {
    noTasksAlert.innerHTML = '<i class="bi bi-inbox"></i> No tasks yet. <a href="#" onclick="loadPage(\'create-task.html\', this); return false;">Create one now</a>';
    noTasksAlert.classList.remove('d-none');
  }
  if (taskStats) taskStats.classList.add('d-none');
  if (filterSummary) filterSummary.textContent = 'Showing all tasks regardless of status';
}

function applyTaskFilters(tasks) {
  const searchTerm = taskFilterState.search.toLowerCase().trim();

  return tasks.filter(task => {
    const searchableText = [task.title, task.description, task.status, task.priority]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    const matchesSearch = !searchTerm || searchableText.includes(searchTerm);
    const matchesStatus = taskFilterState.status === 'all' || task.status === taskFilterState.status;
    const matchesPriority = taskFilterState.priority === 'all' || task.priority === taskFilterState.priority;

    return matchesSearch && matchesStatus && matchesPriority;
  });
}

function setupTaskFilters() {
  const searchInput = document.getElementById('taskSearch');
  const statusFilter = document.getElementById('statusFilter');
  const priorityFilter = document.getElementById('priorityFilter');
  const clearFiltersBtn = document.getElementById('clearFiltersBtn');
  const refreshTasksBtn = document.getElementById('refreshTasksBtn');

  if (!searchInput || !statusFilter || !priorityFilter || !clearFiltersBtn || !refreshTasksBtn) {
    return;
  }

  searchInput.value = taskFilterState.search;
  statusFilter.value = taskFilterState.status;
  priorityFilter.value = taskFilterState.priority;

  searchInput.oninput = () => {
    taskFilterState.search = searchInput.value;
    renderTaskList();
  };

  statusFilter.onchange = () => {
    taskFilterState.status = statusFilter.value;
    renderTaskList();
  };

  priorityFilter.onchange = () => {
    taskFilterState.priority = priorityFilter.value;
    renderTaskList();
  };

  clearFiltersBtn.onclick = clearTaskFilters;
  refreshTasksBtn.onclick = () => {
    renderTaskList();
    showToast('Task list refreshed', 'info');
  };
}

function clearTaskFilters() {
  taskFilterState.search = '';
  taskFilterState.status = 'all';
  taskFilterState.priority = 'all';
  renderTaskList();
  setupTaskFilters();
  showToast('Filters cleared', 'info');
}

function updateFilterSummary(totalCount, filteredCount) {
  const filterSummary = document.getElementById('filterSummary');
  if (!filterSummary) return;

  const hasActiveFilters = taskFilterState.search || taskFilterState.status !== 'all' || taskFilterState.priority !== 'all';

  if (hasActiveFilters) {
    filterSummary.textContent = `Showing ${filteredCount} of ${totalCount} task${totalCount === 1 ? '' : 's'} with active filters`;
    return;
  }

  filterSummary.textContent = `Showing all ${totalCount} task${totalCount === 1 ? '' : 's'} regardless of status`;
}

function groupTasksByStatus(tasks) {
  const grouped = {
    'Planned': [],
    'In Progress': [],
    'Completed': [],
    'Other': []
  };

  tasks.forEach(task => {
    const normalizedStatus = normalizeStatusValue(task.status);
    grouped[normalizedStatus].push({
      ...task,
      status: normalizedStatus === 'Other' ? task.status : normalizedStatus
    });
  });

  return grouped;
}

function renderAccordion(groupedTasks, collapseAll = false) {
  const accordion = document.getElementById('taskAccordion');
  let accordionHTML = '';
  let itemIndex = 0;

  const statusConfig = {
    'Planned': { icon: 'clock', color: 'info', badge: 'secondary' },
    'In Progress': { icon: 'hourglass-split', color: 'warning', badge: 'warning' },
    'Completed': { icon: 'check-circle', color: 'success', badge: 'success' },
    'Other': { icon: 'question-circle', color: 'secondary', badge: 'secondary' }
  };

  for (const [status, tasks] of Object.entries(groupedTasks)) {
    if (tasks.length === 0) {
      continue;
    }

    const config = statusConfig[status];
    const count = tasks.length;
    const isOpen = collapseAll ? '' : itemIndex === 0 ? 'show' : '';
    const isExpanded = collapseAll ? 'false' : itemIndex === 0 ? 'true' : 'false';
    const collapseId = getStatusCollapseId(status);

    accordionHTML += `
      <div class="accordion-item">
        <h2 class="accordion-header">
          <button class="accordion-button ${isOpen ? '' : 'collapsed'}" type="button" data-bs-toggle="collapse" data-bs-target="#${collapseId}" aria-expanded="${isExpanded}" aria-controls="${collapseId}">
            <i class="bi bi-${config.icon} text-${config.color} me-2"></i>
            <strong>${status}</strong>
            <span class="badge bg-${config.badge} ms-2">${count}</span>
          </button>
        </h2>
        <div id="${collapseId}" class="accordion-collapse collapse ${isOpen}" data-bs-parent="#taskAccordion">
          <div class="accordion-body">
            <div class="row g-3">
              ${tasks.map(task => renderTaskCard(task)).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
    itemIndex++;
  }

  accordion.innerHTML = accordionHTML;
}

function getStatusCollapseId(status) {
  return `collapse-${status.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

function renderTaskCard(task) {
  const priorityConfig = {
    'Low': { color: 'success', icon: 'arrow-down' },
    'Medium': { color: 'warning', icon: 'dash' },
    'High': { color: 'danger', icon: 'arrow-up' }
  };

  const statusConfig = {
    'Planned': { color: 'secondary', icon: 'clock' },
    'In Progress': { color: 'warning', icon: 'hourglass-split' },
    'Completed': { color: 'success', icon: 'check-circle' }
  };

  const config = priorityConfig[task.priority] || priorityConfig['Low'];
  const taskStatusKey = normalizeStatusValue(task.status);
  const taskStatus = statusConfig[taskStatusKey] || statusConfig['Other'];
  const dueDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'Not set';

  return `
    <div class="col-md-6 col-lg-4">
      <div class="card h-100 shadow-sm border-${config.color}">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <h5 class="card-title">${escapeHtml(task.title)}</h5>
            <span class="badge bg-${config.color}">
              <i class="bi bi-${config.icon}"></i> ${task.priority}
            </span>
          </div>
          <div class="mb-2">
            <span class="badge bg-${taskStatus.color}">
              <i class="bi bi-${taskStatus.icon}"></i> ${escapeHtml(taskStatusKey === 'Other' ? task.status || 'Other' : taskStatusKey)}
            </span>
          </div>
          ${task.description ? `<p class="card-text small text-muted">${escapeHtml(task.description)}</p>` : ''}
          <div class="small">
            <p class="mb-1"><i class="bi bi-calendar-event"></i> <strong>Due:</strong> ${dueDate}</p>
            <p class="mb-3"><i class="bi bi-diagram-3"></i> <strong>Status:</strong> ${escapeHtml(taskStatusKey === 'Other' ? task.status || 'Other' : taskStatusKey)}</p>
          </div>
          <div class="d-flex gap-2">
            <button class="btn btn-sm btn-outline-primary flex-grow-1" onclick="editTask(${task.id})">
              <i class="bi bi-pencil"></i> Edit
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="confirmDelete(${task.id})">
              <i class="bi bi-trash"></i> Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function updateTaskStats(tasks) {
  const completed = tasks.filter(t => t.status === 'Completed').length;
  const inProgress = tasks.filter(t => t.status === 'In Progress').length;
  const highPriority = tasks.filter(t => t.priority === 'High').length;

  document.getElementById('totalTasksCount').textContent = tasks.length;
  document.getElementById('completedCount').textContent = completed;
  document.getElementById('inProgressCount').textContent = inProgress;
  document.getElementById('highPriorityCount').textContent = highPriority;
}

// ============ TASK OPERATIONS ============
let taskToDelete = null;
let taskToEdit = null;

function confirmDelete(taskId) {
  taskToDelete = taskId;
  const modal = new bootstrap.Modal(document.getElementById('deleteTaskModal'));
  modal.show();
}

async function deleteTask() {
  if (taskToDelete === null) return;

  const tasks = await getStoredTasks();
  const taskTitle = Array.isArray(tasks) ? tasks.find(t => t.id === taskToDelete)?.title || 'Task' : 'Task';

  try {
    await deleteTaskService(taskToDelete);
    bootstrap.Modal.getInstance(document.getElementById('deleteTaskModal')).hide();
    showToast(`"${taskTitle}" deleted successfully`, 'success');
    await renderTaskList();
  } catch (error) {
    console.error('Error deleting task:', error);
    showToast('Error deleting task. Please try again.', 'error');
  } finally {
    taskToDelete = null;
  }
}

async function editTask(taskId) {
  const task = await getTaskById(taskId);

  if (!task) {
    showToast('Task not found', 'error');
    return;
  }

  taskToEdit = taskId;
  taskToEditOriginalDueDate = task.dueDate || '';
  document.getElementById('edit-task-id').value = task.id;
  document.getElementById('edit-title').value = task.title || '';
  document.getElementById('edit-description').value = task.description || '';
  document.getElementById('edit-due-date').value = normalizeDateTimeInput(task.dueDate);
  const normalizedStatus = normalizeStatusValue(task.status);
  document.getElementById('edit-status').value = normalizedStatus !== 'Other' ? normalizedStatus : 'Planned';
  document.getElementById('edit-priority').value = normalizePriorityValue(task.priority) || 'Low';

  const modal = new bootstrap.Modal(document.getElementById('editTaskModal'));
  modal.show();
}

async function saveEditedTask() {
  const form = document.getElementById('edit-task-form');
  if (!form.checkValidity()) {
    form.classList.add('was-validated');
    showToast('Please complete the required fields', 'warning');
    return;
  }

  const taskId = Number(document.getElementById('edit-task-id').value);
  const updatedTask = {
    id: taskId,
    title: document.getElementById('edit-title').value.trim(),
    description: document.getElementById('edit-description').value.trim(),
    dueDate: parseDueDateValue(
      document.getElementById('edit-due-date').value,
      taskToEditOriginalDueDate
    ),
    status: document.getElementById('edit-status').value,
    priority: document.getElementById('edit-priority').value,
    updatedAt: new Date().toISOString()
  };

  try {
    await updateTasksList(taskId, updatedTask);
    taskToEdit = null;
    taskToEditOriginalDueDate = '';
    form.classList.remove('was-validated');
    bootstrap.Modal.getInstance(document.getElementById('editTaskModal')).hide();
    showToast('Task updated successfully', 'success');
    await renderTaskList();
  } catch (error) {
    console.error('Error updating task:', error);
    showToast('Error updating task. Please try again.', 'error');
  }
}

// ============ HOME PAGE ============
function showFeatureAlert() {
  const features = `
    <ul class="list-unstyled">
      <li><i class="bi bi-moon-stars"></i> <strong>Dark Mode:</strong> Easy on the eyes during night work</li>
      <li><i class="bi bi-bell"></i> <strong>Notifications:</strong> Toast notifications for all actions</li>
      <li><i class="bi bi-diagram-3"></i> <strong>Task Grouping:</strong> Organized by status with accordions</li>
      <li><i class="bi bi-graph-up"></i> <strong>Statistics:</strong> Quick overview of your tasks</li>
      <li><i class="bi bi-shield-check"></i> <strong>API-backed data:</strong> Tasks are managed through TaskManagerAPI</li>
    </ul>
  `;
  showToast(features, 'info');
}

// ============ UTILITIES ============
function normalizeDateTimeInput(value) {
  if (!value) {
    return '';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const timezoneOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 16);
}

function parseDueDateValue(value, fallbackValue = '') {
  const normalized = normalizeDateTimeInput(value);
  if (normalized) {
    return new Date(normalized).toISOString();
  }

  if (fallbackValue) {
    const fallbackDate = new Date(fallbackValue);
    if (!Number.isNaN(fallbackDate.getTime())) {
      return fallbackDate.toISOString();
    }
  }

  return new Date().toISOString();
}

function normalizeStatusValue(status) {
  const normalized = String(status || '').trim().toLowerCase();

  if (normalized === 'planned') {
    return 'Planned';
  }

  if (normalized === 'in progress' || normalized === 'inprogress' || normalized === 'in-progress') {
    return 'In Progress';
  }

  if (normalized === 'completed') {
    return 'Completed';
  }

  // accept common variants returned by older clients or manual inserts
  if (normalized === 'complete' || normalized === 'done') {
    return 'Completed';
  }

  return 'Other';
}

function normalizePriorityValue(priority) {
  const normalized = String(priority || '').trim().toLowerCase();
  if (normalized === 'low') return 'Low';
  if (normalized === 'medium') return 'Medium';
  if (normalized === 'high') return 'High';
  return 'Low';
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}