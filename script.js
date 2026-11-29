/* ==========================================================
   Zifaan Portfolio - script.js
   Loads projects from projects.json, handles the two filters
   (category + client) and the full view gallery.
   ========================================================== */

(function () {
  'use strict';

  var ALL_CATEGORIES = 'All';
  var ALL_CLIENTS = 'All Clients';

  var state = {
    projects: [],
    category: ALL_CATEGORIES,
    client: ALL_CLIENTS
  };

  var lastFocused = null;

  // Page elements
  var grid = document.getElementById('project-grid');
  var emptyMessage = document.getElementById('empty-message');
  var categoryBar = document.getElementById('category-filters');
  var clientBar = document.getElementById('client-filters');

  var modal = document.getElementById('project-modal');
  var modalScroll = modal.querySelector('.modal-scroll');
  var modalCategory = document.getElementById('modal-category');
  var modalTitle = document.getElementById('modal-title');
  var modalClient = document.getElementById('modal-client');
  var modalRole = document.getElementById('modal-role');
  var modalYear = document.getElementById('modal-year');
  var modalDesc = document.getElementById('modal-desc');
  var modalGallery = document.getElementById('modal-gallery');
  var backTop = document.getElementById('modal-back');
  var backBottom = document.getElementById('modal-back-bottom');

  // Footer year
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Load projects.json ---------- */
  function loadProjects() {
    fetch('projects.json')
      .then(function (response) {
        if (!response.ok) { throw new Error('Could not load projects.json'); }
        return response.json();
      })
      .then(function (data) {
        state.projects = Array.isArray(data) ? data : (data.projects || []);
        buildClientPills();
        renderGrid();
      })
      .catch(function (error) {
        console.error(error);
        showMessage('Projects could not be loaded. Please check that projects.json is next to index.html and open the site through a web server (not by double-clicking the file).');
      });
  }

  function showMessage(text) {
    grid.innerHTML = '';
    emptyMessage.textContent = text;
    emptyMessage.hidden = false;
  }

  /* ---------- Client pills (built from the JSON) ---------- */
  function buildClientPills() {
    var seen = {};
    var clients = [];

    state.projects.forEach(function (project) {
      if (project.client && !seen[project.client]) {
        seen[project.client] = true;
        clients.push(project.client);
      }
    });

    clients.sort(function (a, b) { return a.localeCompare(b); });

    clients.forEach(function (name) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'pill';
      button.setAttribute('data-client', name);
      button.setAttribute('aria-pressed', 'false');
      button.textContent = name;
      clientBar.appendChild(button);
    });
  }

  /* ---------- Filtering (both filters work together) ---------- */
  function getVisibleProjects() {
    return state.projects.filter(function (project) {
      var categoryOk = state.category === ALL_CATEGORIES || project.category === state.category;
      var clientOk = state.client === ALL_CLIENTS || project.client === state.client;
      return categoryOk && clientOk;
    });
  }

  function setActive(bar, attribute, value) {
    var buttons = bar.querySelectorAll('button');
    buttons.forEach(function (button) {
      var isActive = button.getAttribute(attribute) === value;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  categoryBar.addEventListener('click', function (event) {
    var button = event.target.closest('button[data-category]');
    if (!button) { return; }
    state.category = button.getAttribute('data-category');
    setActive(categoryBar, 'data-category', state.category);
    renderGrid();
  });

  clientBar.addEventListener('click', function (event) {
    var button = event.target.closest('button[data-client]');
    if (!button) { return; }
    state.client = button.getAttribute('data-client');
    setActive(clientBar, 'data-client', state.client);
    renderGrid();
  });

  /* ---------- Grid ---------- */
  function renderGrid() {
    var visible = getVisibleProjects();

    grid.innerHTML = '';
    emptyMessage.hidden = visible.length > 0;
    if (visible.length === 0) {
      emptyMessage.textContent = 'No projects match these filters yet. Try another combination.';
    }

    visible.forEach(function (project, index) {
      grid.appendChild(createCard(project, index));
    });
  }

  function createCard(project, index) {
    var card = document.createElement('button');
    card.type = 'button';
    card.className = 'card';
    card.style.animationDelay = (index * 60) + 'ms';
    card.setAttribute('aria-label', 'Open project: ' + project.title);

    var thumb = document.createElement('div');
    thumb.className = 'card-thumb';
    var img = document.createElement('img');
    img.src = project.thumbnail;
    img.alt = project.title + ' thumbnail';
    img.loading = 'lazy';
    thumb.appendChild(img);

    var body = document.createElement('div');
    body.className = 'card-body';

    var tag = document.createElement('span');
    tag.className = 'card-tag';
    tag.textContent = project.category;

    var title = document.createElement('h3');
    title.className = 'card-title';
    title.textContent = project.title;

    var client = document.createElement('p');
    client.className = 'card-client';
    client.textContent = project.client;

    body.appendChild(tag);
    body.appendChild(title);
    body.appendChild(client);

    card.appendChild(thumb);
    card.appendChild(body);

    card.addEventListener('click', function () { openModal(project); });

    return card;
  }

  /* ---------- Full view gallery ---------- */
  function openModal(project) {
    lastFocused = document.activeElement;

    modalCategory.textContent = project.category || '';
    modalTitle.textContent = project.title || '';
    modalClient.textContent = project.client || '';
    modalRole.textContent = project.role || '';
    modalYear.textContent = project.year || '';
    modalDesc.textContent = project.description || '';

    modalGallery.innerHTML = '';
    (project.images || []).forEach(function (src, i) {
      var image = document.createElement('img');
      image.src = src;
      image.alt = project.title + ' image ' + (i + 1);
      image.loading = 'lazy';
      modalGallery.appendChild(image);
    });

    modal.hidden = false;
    modalScroll.scrollTop = 0;
    document.body.classList.add('no-scroll');

    // Let the browser draw first so the fade works
    requestAnimationFrame(function () {
      modal.classList.add('is-open');
      backTop.focus();
    });
  }

  function closeModal() {
    if (modal.hidden) { return; }
    modal.classList.remove('is-open');
    document.body.classList.remove('no-scroll');

    setTimeout(function () {
      modal.hidden = true;
      modalGallery.innerHTML = '';
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }, 250);
  }

  backTop.addEventListener('click', closeModal);
  backBottom.addEventListener('click', closeModal);

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') { closeModal(); }
  });

  /* ---------- Start ---------- */
  loadProjects();
})();
