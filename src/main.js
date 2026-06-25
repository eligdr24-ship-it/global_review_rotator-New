import './styles.css';

const reviewerPool = [
  { id: 1, name: 'Amara Okafor', region: 'EMEA', specialty: 'Enterprise', capacity: 82, status: 'Available' },
  { id: 2, name: 'Noah Chen', region: 'APAC', specialty: 'Security', capacity: 68, status: 'Available' },
  { id: 3, name: 'Sofia Martin', region: 'LATAM', specialty: 'Localization', capacity: 74, status: 'Available' },
  { id: 4, name: 'Ethan Brooks', region: 'NA', specialty: 'Compliance', capacity: 91, status: 'At capacity' },
  { id: 5, name: 'Priya Raman', region: 'APAC', specialty: 'Partner', capacity: 59, status: 'Available' },
];

const seedAssignments = [
  {
    id: 'GR-1048',
    market: 'Germany',
    reviewer: 'Amara Okafor',
    category: 'Enterprise onboarding',
    priority: 'High',
    status: 'In review',
    due: 'Today, 15:00',
  },
  {
    id: 'GR-1047',
    market: 'Singapore',
    reviewer: 'Noah Chen',
    category: 'Security escalation',
    priority: 'Critical',
    status: 'Needs action',
    due: 'Today, 17:30',
  },
  {
    id: 'GR-1046',
    market: 'Brazil',
    reviewer: 'Sofia Martin',
    category: 'Customer feedback',
    priority: 'Medium',
    status: 'Queued',
    due: 'Tomorrow',
  },
  {
    id: 'GR-1045',
    market: 'United States',
    reviewer: 'Ethan Brooks',
    category: 'Compliance review',
    priority: 'High',
    status: 'Approved',
    due: 'Fri, 10:00',
  },
];

const regions = [
  { name: 'North America', code: 'NA', active: 42, load: 76, trend: '+8%', health: 'Healthy' },
  { name: 'Europe, Middle East, Africa', code: 'EMEA', active: 38, load: 64, trend: '-3%', health: 'Healthy' },
  { name: 'Asia Pacific', code: 'APAC', active: 45, load: 88, trend: '+11%', health: 'Watch' },
  { name: 'Latin America', code: 'LATAM', active: 21, load: 53, trend: '+2%', health: 'Healthy' },
];

const storageKey = 'global-review-rotator-assignments';

const loadAssignments = () => {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved ? JSON.parse(saved) : seedAssignments;
  } catch {
    return seedAssignments;
  }
};

const state = {
  assignments: loadAssignments(),
  filter: 'All',
  query: '',
  loading: true,
  error: '',
  toast: '',
  navOpen: false,
};

const app = document.querySelector('#app');

const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;',
      })[character],
  );

const priorityClass = {
  Critical: 'danger',
  High: 'warning',
  Medium: 'neutral',
  Low: 'success',
};

const statusClass = {
  'Needs action': 'danger',
  'In review': 'warning',
  Queued: 'neutral',
  Approved: 'success',
};

const getPriorityTone = (priority) => priorityClass[priority] ?? 'neutral';
const getStatusTone = (status) => statusClass[status] ?? 'neutral';

const saveAssignments = () => {
  localStorage.setItem(storageKey, JSON.stringify(state.assignments));
};

const showToast = (message) => {
  state.toast = message;
  render();
  window.setTimeout(() => {
    state.toast = '';
    render();
  }, 2600);
};

const setError = (message) => {
  state.error = message;
  render();
};

const getFilteredAssignments = () => {
  return state.assignments.filter((assignment) => {
    const matchesFilter = state.filter === 'All' || assignment.status === state.filter;
    const searchBlob = `${assignment.id} ${assignment.market} ${assignment.reviewer} ${assignment.category}`.toLowerCase();
    return matchesFilter && searchBlob.includes(state.query.toLowerCase().trim());
  });
};

const nextAssignmentId = () => {
  const highest = state.assignments.reduce((max, item) => {
    const numeric = Number(item.id.replace('GR-', ''));
    return Number.isFinite(numeric) ? Math.max(max, numeric) : max;
  }, 1048);

  return `GR-${highest + 1}`;
};

const renderMetricCards = () => {
  const active = state.assignments.filter((item) => item.status !== 'Approved').length;
  const urgent = state.assignments.filter((item) => ['Critical', 'High'].includes(item.priority)).length;
  const approved = state.assignments.filter((item) => item.status === 'Approved').length;
  const avgLoad = Math.round(reviewerPool.reduce((sum, reviewer) => sum + reviewer.capacity, 0) / reviewerPool.length);

  const metrics = [
    { label: 'Active reviews', value: active, detail: 'Across 18 markets', intent: 'primary' },
    { label: 'Urgent queue', value: urgent, detail: 'Critical and high priority', intent: 'danger' },
    { label: 'Approved this cycle', value: approved, detail: 'Ready for handoff', intent: 'success' },
    { label: 'Reviewer utilization', value: `${avgLoad}%`, detail: 'Balanced global capacity', intent: 'warning' },
  ];

  return metrics
    .map(
      (metric) => `
        <article class="metric-card ${metric.intent}">
          <span class="metric-label">${metric.label}</span>
          <strong>${metric.value}</strong>
          <p>${metric.detail}</p>
        </article>
      `,
    )
    .join('');
};

const renderRegionCards = () =>
  regions
    .map(
      (region) => `
        <article class="region-card">
          <div>
            <span class="eyebrow">${region.code}</span>
            <h3>${region.name}</h3>
          </div>
          <span class="status-pill ${region.health === 'Watch' ? 'warning' : 'success'}">${region.health}</span>
          <div class="progress-row">
            <span>${region.active} active</span>
            <span>${region.load}% load</span>
          </div>
          <div class="progress-track" aria-label="${region.name} workload ${region.load}%">
            <span style="width: ${region.load}%"></span>
          </div>
          <p class="muted">Change vs. last cycle: ${region.trend}</p>
        </article>
      `,
    )
    .join('');

const renderWorkloadChart = () => {
  const max = Math.max(...regions.map((region) => region.active));

  return `
    <svg class="chart" viewBox="0 0 640 270" role="img" aria-labelledby="chart-title chart-desc">
      <title id="chart-title">Regional active reviews</title>
      <desc id="chart-desc">A bar chart showing active reviews by global region.</desc>
      <line x1="48" y1="218" x2="600" y2="218" class="chart-axis" />
      ${regions
        .map((region, index) => {
          const barHeight = Math.round((region.active / max) * 150);
          const x = 82 + index * 130;
          const y = 218 - barHeight;
          return `
            <rect x="${x}" y="${y}" width="72" height="${barHeight}" rx="14" class="chart-bar" />
            <text x="${x + 36}" y="${y - 12}" class="chart-value" text-anchor="middle">${region.active}</text>
            <text x="${x + 36}" y="246" class="chart-label" text-anchor="middle">${region.code}</text>
          `;
        })
        .join('')}
    </svg>
  `;
};

const renderReviewerList = () =>
  reviewerPool
    .map(
      (reviewer) => `
        <li class="reviewer-item">
          <div class="avatar" aria-hidden="true">${reviewer.name
            .split(' ')
            .map((part) => part[0])
            .join('')}</div>
          <div>
            <strong>${reviewer.name}</strong>
            <span>${reviewer.region} - ${reviewer.specialty}</span>
          </div>
          <span class="status-pill ${reviewer.status === 'Available' ? 'success' : 'warning'}">${reviewer.status}</span>
        </li>
      `,
    )
    .join('');

const renderAssignmentRows = (items) =>
  items
    .map(
      (assignment) => `
        <tr>
          <td>
            <strong>${escapeHtml(assignment.id)}</strong>
            <span>${escapeHtml(assignment.market)}</span>
          </td>
          <td>${escapeHtml(assignment.reviewer)}</td>
          <td>${escapeHtml(assignment.category)}</td>
          <td><span class="status-pill ${getPriorityTone(assignment.priority)}">${escapeHtml(assignment.priority)}</span></td>
          <td><span class="status-pill ${getStatusTone(assignment.status)}">${escapeHtml(assignment.status)}</span></td>
          <td>${escapeHtml(assignment.due)}</td>
        </tr>
      `,
    )
    .join('');

const renderAssignmentCards = (items) =>
  items
    .map(
      (assignment) => `
        <article class="assignment-card">
          <div class="assignment-card__header">
            <div>
              <span class="eyebrow">${escapeHtml(assignment.id)}</span>
              <h3>${escapeHtml(assignment.market)}</h3>
            </div>
            <span class="status-pill ${getStatusTone(assignment.status)}">${escapeHtml(assignment.status)}</span>
          </div>
          <dl>
            <div>
              <dt>Reviewer</dt>
              <dd>${escapeHtml(assignment.reviewer)}</dd>
            </div>
            <div>
              <dt>Category</dt>
              <dd>${escapeHtml(assignment.category)}</dd>
            </div>
            <div>
              <dt>Priority</dt>
              <dd><span class="status-pill ${getPriorityTone(assignment.priority)}">${escapeHtml(assignment.priority)}</span></dd>
            </div>
            <div>
              <dt>Due</dt>
              <dd>${escapeHtml(assignment.due)}</dd>
            </div>
          </dl>
        </article>
      `,
    )
    .join('');

const renderEmptyState = () => `
  <div class="empty-state">
    <div class="empty-state__icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" role="presentation">
        <path d="M5 7.5A2.5 2.5 0 0 1 7.5 5h9A2.5 2.5 0 0 1 19 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 16.5v-9Z" />
        <path d="m8.5 12 2.2 2.2 4.8-5" />
      </svg>
    </div>
    <h3>No matching reviews</h3>
    <p>Try clearing the search or selecting a different status filter.</p>
    <button class="button secondary" data-action="clear-filters">Clear filters</button>
  </div>
`;

const renderLoading = () => `
  <main class="dashboard-loading" aria-label="Loading dashboard">
    ${Array.from({ length: 6 })
      .map(() => '<div class="skeleton-card"></div>')
      .join('')}
  </main>
`;

const renderModal = () => `
  <div class="modal-backdrop" role="presentation" hidden>
    <section
      class="modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assignment-modal-title"
      tabindex="-1"
    >
      <div class="modal__header">
        <div>
          <span class="eyebrow">New assignment</span>
          <h2 id="assignment-modal-title">Add review to rotation</h2>
        </div>
        <button class="icon-button" data-action="close-modal" aria-label="Close modal">
          <svg viewBox="0 0 24 24" role="presentation">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      <form id="assignment-form" class="modal-form">
        <label>
          Market
          <input name="market" type="text" placeholder="Canada" required />
        </label>
        <label>
          Reviewer
          <select name="reviewer" required>
            ${reviewerPool.map((reviewer) => `<option value="${reviewer.name}">${reviewer.name}</option>`).join('')}
          </select>
        </label>
        <label>
          Category
          <input name="category" type="text" placeholder="Enterprise onboarding" required />
        </label>
        <div class="form-grid">
          <label>
            Priority
            <select name="priority" required>
              <option>Critical</option>
              <option>High</option>
              <option selected>Medium</option>
              <option>Low</option>
            </select>
          </label>
          <label>
            Due
            <input name="due" type="text" placeholder="Tomorrow, 11:00" required />
          </label>
        </div>
        <div class="modal-actions">
          <button class="button secondary" type="button" data-action="close-modal">Cancel</button>
          <button class="button primary" type="submit">Create assignment</button>
        </div>
      </form>
    </section>
  </div>
`;

const renderDashboard = () => {
  const filtered = getFilteredAssignments();
  const filters = ['All', 'Needs action', 'In review', 'Queued', 'Approved'];

  return `
    <div class="layout ${state.navOpen ? 'nav-open' : ''}">
      <aside class="sidebar" aria-label="Primary navigation">
        <div class="brand">
          <span class="brand-mark" aria-hidden="true">GR</span>
          <div>
            <strong>Global Review</strong>
            <span>Rotator</span>
          </div>
        </div>
        <nav class="nav-list" aria-label="Dashboard sections">
          <a class="active" href="#overview">Overview</a>
          <a href="#rotation">Rotation queue</a>
          <a href="#regions">Regions</a>
          <a href="#reviewers">Reviewers</a>
          <a href="#settings">Settings</a>
        </nav>
        <div class="sidebar-card">
          <span class="eyebrow">Cycle health</span>
          <strong>94% on track</strong>
          <p>Automated balancing is keeping review coverage within target.</p>
        </div>
      </aside>

      <div class="mobile-overlay" data-action="toggle-nav" aria-hidden="true"></div>

      <div class="content-shell">
        <header class="topbar">
          <button class="icon-button menu-button" data-action="toggle-nav" aria-label="Open navigation" aria-expanded="${
            state.navOpen
          }">
            <svg viewBox="0 0 24 24" role="presentation">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
          <div>
            <span class="eyebrow">Operations dashboard</span>
            <h1>Review rotation control center</h1>
          </div>
          <div class="topbar-actions">
            <button class="button secondary" data-action="export">Export CSV</button>
            <button class="button primary" data-action="open-modal">New assignment</button>
          </div>
        </header>

        <main id="main-content" class="dashboard" tabindex="-1">
          ${
            state.error
              ? `<div class="alert error" role="alert">
                  <strong>Unable to refresh dashboard.</strong>
                  <span>${escapeHtml(state.error)}</span>
                  <button class="button secondary compact" data-action="retry">Retry</button>
                </div>`
              : ''
          }
          ${state.toast ? `<div class="toast" role="status">${escapeHtml(state.toast)}</div>` : ''}

          <section id="overview" class="hero-section">
            <div class="hero-copy">
              <span class="eyebrow">Global workload</span>
              <h2>Keep every regional review moving with balanced ownership.</h2>
              <p>
                Prioritize urgent markets, watch reviewer capacity, and create a clear handoff path for each global review cycle.
              </p>
              <div class="hero-actions">
                <button class="button primary" data-action="open-modal">Assign review</button>
                <button class="button secondary" data-action="simulate-error">Test error state</button>
              </div>
            </div>
            <div class="map-card" aria-label="Global coverage overview">
              ${regions
                .map(
                  (region) => `
                    <div class="map-node">
                      <span>${region.code}</span>
                      <strong>${region.active}</strong>
                    </div>
                  `,
                )
                .join('')}
            </div>
          </section>

          <section class="metrics-grid" aria-label="Dashboard metrics">
            ${renderMetricCards()}
          </section>

          <section id="regions" class="panel-grid">
            <article class="panel panel-wide">
              <div class="section-heading">
                <div>
                  <span class="eyebrow">Regional distribution</span>
                  <h2>Active reviews by market group</h2>
                </div>
                <span class="status-pill neutral">Live sample data</span>
              </div>
              ${renderWorkloadChart()}
            </article>

            <article id="reviewers" class="panel">
              <div class="section-heading">
                <div>
                  <span class="eyebrow">Reviewer bench</span>
                  <h2>Available capacity</h2>
                </div>
              </div>
              <ul class="reviewer-list">
                ${renderReviewerList()}
              </ul>
            </article>
          </section>

          <section class="region-grid" aria-label="Regional workload cards">
            ${renderRegionCards()}
          </section>

          <section id="rotation" class="panel">
            <div class="section-heading stacked-on-mobile">
              <div>
                <span class="eyebrow">Rotation queue</span>
                <h2>Current assignments</h2>
              </div>
              <div class="table-tools">
                <label class="search-field">
                  <span class="sr-only">Search assignments</span>
                  <input id="assignment-search" type="search" placeholder="Search market, reviewer, or ID" value="${
                    escapeHtml(state.query)
                  }" />
                </label>
                <div class="segmented-control" role="tablist" aria-label="Assignment status filter">
                  ${filters
                    .map(
                      (filter) => `
                        <button
                          class="${state.filter === filter ? 'active' : ''}"
                          data-filter="${filter}"
                          role="tab"
                          aria-selected="${state.filter === filter}"
                        >
                          ${filter}
                        </button>
                      `,
                    )
                    .join('')}
                </div>
              </div>
            </div>

            ${
              filtered.length
                ? `
                  <div class="table-wrap">
                    <table class="assignment-table">
                      <caption>Current global review assignments</caption>
                      <thead>
                        <tr>
                          <th scope="col">Review</th>
                          <th scope="col">Reviewer</th>
                          <th scope="col">Category</th>
                          <th scope="col">Priority</th>
                          <th scope="col">Status</th>
                          <th scope="col">Due</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${renderAssignmentRows(filtered)}
                      </tbody>
                    </table>
                  </div>
                  <div class="assignment-card-list">
                    ${renderAssignmentCards(filtered)}
                  </div>
                `
                : renderEmptyState()
            }
          </section>
        </main>
      </div>
    </div>
    ${renderModal()}
  `;
};

const exportCsv = () => {
  const headers = ['ID', 'Market', 'Reviewer', 'Category', 'Priority', 'Status', 'Due'];
  const rows = state.assignments.map((item) => [
    item.id,
    item.market,
    item.reviewer,
    item.category,
    item.priority,
    item.status,
    item.due,
  ]);
  const csv = [headers, ...rows].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'global-review-assignments.csv';
  link.click();
  URL.revokeObjectURL(url);
  showToast('CSV export prepared.');
};

const openModal = () => {
  const backdrop = document.querySelector('.modal-backdrop');
  const modal = document.querySelector('.modal');
  if (!backdrop || !modal) return;

  backdrop.hidden = false;
  document.body.classList.add('modal-open');
  modal.focus();
};

const closeModal = () => {
  const backdrop = document.querySelector('.modal-backdrop');
  const form = document.querySelector('#assignment-form');
  if (!backdrop || !form) return;

  backdrop.hidden = true;
  document.body.classList.remove('modal-open');
  form.reset();
};

const handleFormSubmit = (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const assignment = {
    id: nextAssignmentId(),
    market: formData.get('market').trim(),
    reviewer: formData.get('reviewer'),
    category: formData.get('category').trim(),
    priority: formData.get('priority'),
    status: 'Queued',
    due: formData.get('due').trim(),
  };

  state.assignments = [assignment, ...state.assignments];
  saveAssignments();
  closeModal();
  showToast(`${assignment.market} was added to the rotation queue.`);
};

const bindEvents = () => {
  document.querySelectorAll('[data-action]').forEach((element) => {
    element.addEventListener('click', (event) => {
      const action = event.currentTarget.dataset.action;

      if (action === 'toggle-nav') {
        state.navOpen = !state.navOpen;
        render();
      }

      if (action === 'open-modal') openModal();
      if (action === 'close-modal') closeModal();
      if (action === 'export') exportCsv();
      if (action === 'clear-filters') {
        state.query = '';
        state.filter = 'All';
        render();
      }
      if (action === 'retry') {
        state.error = '';
        showToast('Dashboard refreshed successfully.');
      }
      if (action === 'simulate-error') {
        setError('The sample data service did not respond. Existing dashboard data remains available.');
      }
    });
  });

  document.querySelectorAll('[data-filter]').forEach((button) => {
    button.addEventListener('click', (event) => {
      state.filter = event.currentTarget.dataset.filter;
      render();
    });
  });

  const searchInput = document.querySelector('#assignment-search');
  searchInput?.addEventListener('input', (event) => {
    state.query = event.target.value;
    render();
  });

  document.querySelector('#assignment-form')?.addEventListener('submit', handleFormSubmit);
};

const render = () => {
  const activeElement = document.activeElement;
  const shouldRestoreSearch = activeElement?.id === 'assignment-search';
  const searchCursor = shouldRestoreSearch ? activeElement.selectionStart : null;

  app.innerHTML = state.loading ? renderLoading() : renderDashboard();
  if (!state.loading) {
    bindEvents();

    if (shouldRestoreSearch) {
      const searchInput = document.querySelector('#assignment-search');
      searchInput?.focus();
      searchInput?.setSelectionRange(searchCursor, searchCursor);
    }
  }
};

render();

document.addEventListener('keydown', (event) => {
  const backdrop = document.querySelector('.modal-backdrop');

  if (event.key === 'Escape' && backdrop && !backdrop.hidden) {
    closeModal();
  }
});

window.setTimeout(() => {
  state.loading = false;
  render();
}, 550);
