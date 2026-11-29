/* ==========================================================
   Zifaan Portfolio - script.js
   - Loads projects and settings from projects.json
   - Category + client filters (work together)
   - Full view gallery
   - Scroll reveal, skill bars, hero photo parallax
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
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Page elements
  var grid = document.getElementById('project-grid');
  var emptyMessage = document.getElementById('empty-message');
  var categoryBar = document.getElementById('category-filters');
  var clientGroup = document.getElementById('client-filter-group');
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
  var modalStory = document.getElementById('modal-story');
  var modalChallenge = document.getElementById('modal-challenge');
  var modalApproach = document.getElementById('modal-approach');
  var modalDeliverables = document.getElementById('modal-deliverables');
  var blockChallenge = document.getElementById('block-challenge');
  var blockApproach = document.getElementById('block-approach');
  var blockDeliverables = document.getElementById('block-deliverables');
  var backTop = document.getElementById('modal-back');
  var backBottom = document.getElementById('modal-back-bottom');

  // Footer year
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ==========================================================
     Scroll reveal
     ========================================================== */
  var revealObserver = null;

  if ('IntersectionObserver' in window && !reduceMotion) {
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        var el = entry.target;
        el.classList.add('is-visible');
        if (el.classList.contains('skill')) { countUp(el); }
        revealObserver.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  }

  function observeReveal(el) {
    if (revealObserver) {
      revealObserver.observe(el);
    } else {
      el.classList.add('is-visible');
      if (el.classList.contains('skill')) { countUp(el); }
    }
  }

  // Small stagger for skill cards
  document.querySelectorAll('.tools-grid .skill').forEach(function (el, i) {
    el.style.setProperty('--delay', ((i % 2) * 90) + 'ms');
  });

  document.querySelectorAll('.reveal').forEach(observeReveal);

  /* ---------- Skill percentage counter ---------- */
  function countUp(skill) {
    var label = skill.querySelector('.skill-value');
    if (!label) { return; }
    var target = parseInt(label.getAttribute('data-level'), 10) || 0;

    if (reduceMotion || !window.requestAnimationFrame) {
      label.textContent = target + '%';
      return;
    }

    var duration = 1400;
    var start = null;
    var delay = 150;

    function step(time) {
      if (start === null) { start = time + delay; }
      var progress = Math.min(Math.max((time - start) / duration, 0), 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      label.textContent = Math.round(target * eased) + '%';
      if (progress < 1) { requestAnimationFrame(step); }
    }
    requestAnimationFrame(step);
  }

  /* ==========================================================
     Hero photo parallax
     ========================================================== */
  var heroPhoto = document.getElementById('hero-photo');
  var heroImg = heroPhoto ? heroPhoto.querySelector('img') : null;
  var ticking = false;

  function updateParallax() {
    ticking = false;
    if (!heroImg) { return; }
    var rect = heroPhoto.getBoundingClientRect();
    var viewH = window.innerHeight;
    if (rect.bottom < 0 || rect.top > viewH) { return; }

    // Distance of the photo center from the screen center
    var offset = (rect.top + rect.height / 2) - viewH / 2;
    var move = Math.max(-36, Math.min(36, offset * -0.08));
    heroImg.style.transform = 'translate3d(0,' + move.toFixed(1) + 'px,0) scale(1.12)';
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateParallax);
    }
  }

  if (heroImg && !reduceMotion) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    updateParallax();
  }

  /* ==========================================================
     Load projects.json
     ========================================================== */
  function loadProjects() {
    fetch('projects.json')
      .then(function (response) {
        if (!response.ok) { throw new Error('Could not load projects.json'); }
        return response.json();
      })
      .then(function (data) {
        var settings = Array.isArray(data) ? {} : data;
        state.projects = Array.isArray(data) ? data : (data.projects || []);
        setupClientFilter(settings);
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

  /* ---------- Client filter (settings from projects.json) ---------- */
  function setupClientFilter(settings) {
    // "showClientFilter": false hides the whole row
    if (settings.showClientFilter === false) {
      clientGroup.hidden = true;
      return;
    }

    var clients = [];

    if (Array.isArray(settings.filterClients) && settings.filterClients.length > 0) {
      // Only the clients listed in "filterClients", in that order
      clients = settings.filterClients.slice();
    } else {
      // No list given: use every client found in the projects
      var seen = {};
      state.projects.forEach(function (project) {
        if (project.client && !seen[project.client]) {
          seen[project.client] = true;
          clients.push(project.client);
        }
      });
      clients.sort(function (a, b) { return a.localeCompare(b); });
    }

    clients.forEach(function (name) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'pill';
      button.setAttribute('data-client', name);
      button.setAttribute('aria-pressed', 'false');
      button.textContent = name;
      clientBar.appendChild(button);
    });

    clientGroup.hidden = false;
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
      var card = createCard(project, index);
      grid.appendChild(card);
      observeReveal(card);
    });
  }

  function createCard(project, index) {
    var card = document.createElement('button');
    card.type = 'button';
    card.className = 'card reveal';
    card.style.setProperty('--delay', ((index % 3) * 90) + 'ms');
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

  /* ==========================================================
     Full view gallery
     ========================================================== */
  function openModal(project) {
    lastFocused = document.activeElement;

    modalCategory.textContent = project.category || '';
    modalTitle.textContent = project.title || '';
    modalClient.textContent = project.client || '';
    modalRole.textContent = project.role || '';
    modalYear.textContent = project.year || '';
    modalDesc.textContent = project.description || '';
    modalDesc.hidden = !project.description;

    fillStory(project);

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
      requestAnimationFrame(function () {
        modal.classList.add('is-open');
        backTop.focus();
      });
    });
  }

  /* ---------- Challenge, Approach, Deliverables ---------- */
  function toList(value) {
    if (Array.isArray(value)) { return value; }
    if (typeof value === 'string') { return value.split(/\n|,/); }
    return [];
  }

  function fillStory(project) {
    var challenge = (project.challenge || '').trim();
    var approach = (project.approach || '').trim();
    var deliverables = toList(project.deliverables)
      .map(function (item) { return String(item).trim(); })
      .filter(Boolean);

    modalChallenge.textContent = challenge;
    blockChallenge.hidden = !challenge;

    modalApproach.textContent = approach;
    blockApproach.hidden = !approach;

    modalDeliverables.innerHTML = '';
    deliverables.forEach(function (item) {
      var li = document.createElement('li');
      li.textContent = item;
      modalDeliverables.appendChild(li);
    });
    blockDeliverables.hidden = deliverables.length === 0;

    // Hide the whole story area when a project has none of these
    modalStory.hidden = !challenge && !approach && deliverables.length === 0;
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
    }, 300);
  }

  backTop.addEventListener('click', closeModal);
  backBottom.addEventListener('click', closeModal);

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') { closeModal(); }
  });

  /* ---------- Start ---------- */
  loadProjects();
})();
