// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Respect reduced motion and pointer capabilities throughout the page.
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

    // Custom cursor
    const cursor = document.querySelector('.cursor');
    const cursorFollower = document.querySelector('.cursor-follower');
    
    let pointerFrame = null;
    let pointerX = 0;
    let pointerY = 0;

    function resetPointer() {
        if (pointerFrame !== null) window.cancelAnimationFrame(pointerFrame);
        pointerFrame = null;
        document.body.classList.remove('cursor-active');
    }

    function paintPointer() {
        pointerFrame = null;
        if (reducedMotion.matches || !finePointer.matches) return;
        // Compositor-friendly transforms; one write per animation frame.
        const position = `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`;
        cursor.style.transform = position;
        cursorFollower.style.transform = position;
        document.body.classList.add('cursor-active');
    }

    document.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse' || reducedMotion.matches || !finePointer.matches) return;
        pointerX = event.clientX;
        pointerY = event.clientY;
        if (pointerFrame === null) pointerFrame = window.requestAnimationFrame(paintPointer);
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', resetPointer);
    window.addEventListener('blur', resetPointer);
    reducedMotion.addEventListener('change', resetPointer);
    finePointer.addEventListener('change', resetPointer);

    document.addEventListener('mousedown', function() {
        if (reducedMotion.matches || !finePointer.matches) return;
        cursor.style.width = '15px';
        cursor.style.height = '15px';
        cursorFollower.style.width = '40px';
        cursorFollower.style.height = '40px';
    });
    
    document.addEventListener('mouseup', function() {
        if (reducedMotion.matches || !finePointer.matches) return;
        cursor.style.width = '10px';
        cursor.style.height = '10px';
        cursorFollower.style.width = '30px';
        cursorFollower.style.height = '30px';
    });
    
    // Links and buttons hover effect
    const links = document.querySelectorAll('a, button, .filter-btn, .social-link, .tag');
    
    links.forEach(link => {
        link.addEventListener('mouseenter', function() {
            if (reducedMotion.matches || !finePointer.matches) return;
            cursor.style.width = '0';
            cursor.style.height = '0';
            cursorFollower.style.width = '50px';
            cursorFollower.style.height = '50px';
            cursorFollower.style.borderWidth = '3px';
            cursorFollower.style.backgroundColor = 'rgba(37, 99, 235, 0.1)';
        });
        
        link.addEventListener('mouseleave', function() {
            if (reducedMotion.matches || !finePointer.matches) return;
            cursor.style.width = '10px';
            cursor.style.height = '10px';
            cursorFollower.style.width = '30px';
            cursorFollower.style.height = '30px';
            cursorFollower.style.borderWidth = '2px';
            cursorFollower.style.backgroundColor = 'transparent';
        });
    });
    
    // Sticky header
    const header = document.querySelector('header');
    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
    
    // Mobile navigation disclosure.
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const navItems = document.querySelectorAll('.nav-links a');
    const mobileNavigation = window.matchMedia('(max-width: 768px)');

    function setMenuOpen(open) {
        navLinks.classList.toggle('active', open);
        hamburger.classList.toggle('active', open);
        hamburger.setAttribute('aria-expanded', String(open));
    }

    hamburger.addEventListener('click', function() {
        setMenuOpen(hamburger.getAttribute('aria-expanded') !== 'true');
        // The controlled links follow the button in DOM order. Keep focus
        // on the disclosure button so the next Tab enters the opened menu.
    });

    navItems.forEach(item => {
        item.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape' && hamburger.getAttribute('aria-expanded') === 'true') {
            setMenuOpen(false);
            hamburger.focus();
        }
    });

    mobileNavigation.addEventListener('change', () => setMenuOpen(false));
    document.documentElement.classList.add('enhanced-navigation');

    // Active nav link on scroll: keep the visual and accessible location in sync.
    const sectionEntries = Array.from(navItems)
        .map(link => {
            const href = link.getAttribute('href');
            return { link, section: href?.startsWith('#') ? document.getElementById(href.slice(1)) : null };
        })
        .filter(entry => entry.section);

    let navigationFrame = null;
    function updateActiveNavigation() {
        navigationFrame = null;
        if (!sectionEntries.length) return;
        const offset = header.getBoundingClientRect().height + 16;
        let current = sectionEntries[0];
        for (const entry of sectionEntries) {
            if (entry.section.getBoundingClientRect().top <= offset) current = entry;
        }
        const root = document.documentElement;
        if (root.scrollHeight > window.innerHeight && window.scrollY + window.innerHeight >= root.scrollHeight - 2) {
            current = sectionEntries[sectionEntries.length - 1];
        }
        for (const entry of sectionEntries) {
            const active = entry === current;
            entry.link.classList.toggle('active', active);
            if (active) entry.link.setAttribute('aria-current', 'location');
            else entry.link.removeAttribute('aria-current');
        }
    }

    function scheduleNavigationUpdate() {
        if (navigationFrame !== null) return;
        navigationFrame = window.requestAnimationFrame(updateActiveNavigation);
    }

    window.addEventListener('scroll', scheduleNavigationUpdate, { passive: true });
    window.addEventListener('resize', scheduleNavigationUpdate);
    window.addEventListener('hashchange', scheduleNavigationUpdate);
    window.addEventListener('load', scheduleNavigationUpdate);
    updateActiveNavigation();

    // Theme preference: native toggle, system fallback, resilient persistence.
    const themeToggle = document.querySelector('.theme-toggle');
    const body = document.body;
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
    let explicitTheme = null;
    try {
        const saved = localStorage.getItem('theme');
        if (saved === 'dark' || saved === 'light') explicitTheme = saved;
    } catch {
        // Storage may be unavailable in private browsing or restricted contexts.
    }

    function renderTheme(dark) {
        body.classList.toggle('dark-theme', dark);
        themeToggle.setAttribute('aria-pressed', String(dark));
        themeToggle.innerHTML = dark
            ? '<span class="theme-symbol" aria-hidden="true">☀</span>'
            : '<span class="theme-symbol" aria-hidden="true">☾</span>';
    }

    renderTheme(explicitTheme ? explicitTheme === 'dark' : systemTheme.matches);
    themeToggle.addEventListener('click', () => {
        const dark = !body.classList.contains('dark-theme');
        explicitTheme = dark ? 'dark' : 'light';
        renderTheme(dark);
        try { localStorage.setItem('theme', explicitTheme); } catch {}
    });
    systemTheme.addEventListener('change', event => {
        if (!explicitTheme) renderTheme(event.matches);
    });
    document.documentElement.classList.add('enhanced-theme');

    // Back to top button
    const backToTop = document.querySelector('.back-to-top');
    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 500) {
            backToTop.classList.add('active');
        } else {
            backToTop.classList.remove('active');
        }
    });
    
    backToTop.addEventListener('click', function() {
        document.getElementById('page-title').focus({ preventScroll: true });
        window.scrollTo({
            top: 0,
            behavior: reducedMotion.matches ? 'instant' : 'smooth'
        });
    });
    
    // Scroll reveal animations
    const revealElements = document.querySelectorAll('.reveal-left, .reveal-right, .reveal-up');
    
    function revealOnScroll() {
        if (reducedMotion.matches) {
            revealElements.forEach(element => element.classList.add('active'));
            return;
        }
        revealElements.forEach(element => {
            const elementTop = element.getBoundingClientRect().top;
            const windowHeight = window.innerHeight;
            
            if (elementTop < windowHeight - 100) {
                element.classList.add('active');
            }
        });
    }
    
    document.documentElement.classList.toggle('motion-enabled', !reducedMotion.matches);
    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll(); // Initial check
    
    // Project filtering: category and text search with an accessible live count.
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');
    const projectResults = document.getElementById('project-results');
    const projectSearch = document.getElementById('project-search');
    const projectSearchControl = document.getElementById('project-search-control');
    const projectTechnology = document.getElementById('project-technology');
    const projectOrder = document.getElementById('project-order');
    const projectClear = document.getElementById('project-clear');
    const projectGrid = document.querySelector('.projects-grid');
    let selectedFilter = 'all';

    function normalizeSearch(text) {
        return String(text || '').normalize('NFKD')
            .replace(/\p{M}/gu, '').toLowerCase().trim();
    }

    const searchEntries = Array.from(projectCards).map((card, index) => {
        const technologies = Array.from(card.querySelectorAll('.project-tech span'), element => element.textContent.trim()).filter(Boolean);
        return {
            card,
            index,
            name: card.querySelector('.project-info h3')?.textContent.trim() || '',
            categories: (card.dataset.category || '').split(/\s+/).filter(Boolean),
            technologies: technologies.map(normalizeSearch),
            technologyLabels: technologies,
            text: normalizeSearch(Array.from(card.querySelectorAll('.project-info h3, .project-info > p, .project-tech span'))
                .map(element => element.textContent).join(' '))
        };
    });

    // Derive exact technology values from published project tags, not guessed capabilities.
    const technologyLabels = new Map();
    for (const entry of searchEntries) {
        for (const label of entry.technologyLabels) {
            const value = normalizeSearch(label);
            if (!technologyLabels.has(value)) technologyLabels.set(value, label);
        }
    }
    const nameOrder = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
    for (const [value, label] of [...technologyLabels].sort((a, b) => nameOrder.compare(a[1], b[1]))) {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = label;
        projectTechnology.append(option);
    }

    function sortProjects() {
        const direction = projectOrder.value === 'name-asc' ? 1 : projectOrder.value === 'name-desc' ? -1 : 0;
        const ordered = [...searchEntries].sort((a, b) =>
            direction * nameOrder.compare(a.name, b.name) || a.index - b.index);
        ordered.forEach(entry => projectGrid.append(entry.card));
    }

    function applyProjectFilter(filter) {
        selectedFilter = filter;
        const terms = normalizeSearch(projectSearch.value).split(/\s+/).filter(Boolean);
        let shown = 0;
        filterButtons.forEach(button => {
            const selected = button.dataset.filter === filter;
            button.classList.toggle('active', selected);
            button.setAttribute('aria-pressed', String(selected));
        });
        searchEntries.forEach(({card, categories, text, technologies}) => {
            const categoryMatches = filter === 'all' || categories.includes(filter);
            const queryMatches = terms.every(term => text.includes(term));
            const technologyMatches = !projectTechnology.value || technologies.includes(projectTechnology.value);
            const visible = categoryMatches && queryMatches && technologyMatches;
            card.hidden = !visible;
            if (visible) shown++;
        });
        projectResults.textContent = shown === 0
            ? (terms.length || projectTechnology.value ? 'No projects match your search.' : 'No projects match this category.')
            : shown + (shown === 1 ? ' project shown' : ' projects shown');
    }

    filterButtons.forEach(button => {
        button.addEventListener('click', () => applyProjectFilter(button.dataset.filter));
    });
    projectSearch.addEventListener('input', () => applyProjectFilter(selectedFilter));
    projectTechnology.addEventListener('change', () => applyProjectFilter(selectedFilter));
    projectOrder.addEventListener('change', sortProjects);
    function resetProjectFilters() {
        projectSearch.value = '';
        projectTechnology.value = '';
        projectOrder.value = 'default';
        sortProjects();
        applyProjectFilter('all');
    }
    projectClear.addEventListener('click', resetProjectFilters);
    projectSearchControl.hidden = false;
    applyProjectFilter('all');
    document.documentElement.classList.add('enhanced-filters');

    // Skills evidence: match exact project tags, with explicit spelling aliases.
    function projectsForSkill(tags, entries) {
        const keys = tags.split('|').map(normalizeSearch);
        return entries.filter(entry => entry.technologies.some(tag => keys.includes(tag)));
    }

    for (const skill of document.querySelectorAll('[data-skill-tags]')) {
        const matches = projectsForSkill(skill.dataset.skillTags, searchEntries);
        if (!matches.length) continue;
        const details = document.createElement('details');
        details.className = 'skill-evidence';
        const summary = document.createElement('summary');
        summary.textContent = matches.length + (matches.length === 1 ? ' listed project' : ' listed projects');
        const list = document.createElement('ul');
        matches.forEach(entry => {
            const item = document.createElement('li');
            const link = document.createElement('a');
            link.href = '#' + entry.card.id;
            link.textContent = entry.name;
            item.append(link);
            list.append(item);
        });
        details.append(summary, list);
        skill.append(details);
    }

    // Share a stable project link without including arbitrary query parameters.
    function revealLinkedProject() {
        const id = location.hash.slice(1);
        const card = document.getElementById(id);
        if (!card || !card.classList.contains('project-card')) return;
        if (card.hidden) {
            resetProjectFilters();
        }
        card.classList.add('active');
        card.focus({ preventScroll: true });
        card.scrollIntoView({ behavior: 'instant', block: 'start' });
    }

    for (const link of document.querySelectorAll('.project-permalink')) {
        const card = link.closest('.project-card');
        const status = card.querySelector('.project-share-status');
        if (!navigator.clipboard?.writeText) continue;
        link.textContent = 'Copy link';
        link.setAttribute('aria-label', 'Copy link to ' + card.querySelector('h3').textContent);
        link.addEventListener('click', async event => {
            // Keep native open-in-new-tab behavior for modifier keys.
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            const destination = new URL(location.pathname, location.origin);
            destination.hash = card.id;
            try {
                await navigator.clipboard.writeText(destination.href);
                status.textContent = 'Project link copied.';
            } catch {
                location.hash = card.id;
                status.textContent = 'Could not copy. The project link is in the address bar.';
            }
        });
    }
    window.addEventListener('hashchange', revealLinkedProject);
    revealLinkedProject();

    // Project details reuse the published card descriptions, images, tags and links.
    const projectDialog = document.getElementById('project-detail');
    if (projectDialog && typeof projectDialog.showModal === 'function') {
        const detailTitle = document.getElementById('project-detail-title');
        const detailImage = document.getElementById('project-detail-image');
        const detailDescription = document.getElementById('project-detail-description');
        const detailTechnologies = document.getElementById('project-detail-technologies');
        const detailLinks = document.getElementById('project-detail-links');
        const relatedSection = document.getElementById('project-related');
        const relatedList = document.getElementById('project-related-list');
        let dialogOpener = null;

        function textElement(tag, text) {
            const element = document.createElement(tag);
            element.textContent = text;
            return element;
        }

        function relatedEntries(entry) {
            return searchEntries
                .filter(other => other !== entry)
                .map(other => ({
                    entry: other,
                    score: 2 * new Set(other.technologies.filter(tag => entry.technologies.includes(tag))).size
                        + other.categories.filter(category => entry.categories.includes(category)).length
                }))
                .filter(result => result.score > 0)
                .sort((a, b) => b.score - a.score || a.entry.index - b.entry.index)
                .slice(0, 3)
                .map(result => result.entry);
        }

        function displayProject(entry, opener) {
            const card = entry.card;
            if (!projectDialog.open) dialogOpener = opener;
            detailTitle.textContent = entry.name;
            detailDescription.textContent = card.querySelector('.project-info > p')?.textContent.trim() || '';
            const image = card.querySelector('.project-img img');
            if (image?.getAttribute('src')) {
                detailImage.src = image.getAttribute('src');
                detailImage.alt = image.alt;
                detailImage.hidden = false;
            } else {
                detailImage.removeAttribute('src');
                detailImage.hidden = true;
            }

            detailTechnologies.replaceChildren(...entry.technologyLabels.map(label => textElement('li', label)));
            detailLinks.replaceChildren();
            for (const original of card.querySelectorAll('.project-links a[href]')) {
                const url = new URL(original.href, window.location.href);
                if (!['https:', 'http:'].includes(url.protocol)) continue;
                const link = textElement('a', original.textContent.trim());
                link.href = url.href;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                detailLinks.append(link);
            }
            if (!detailLinks.children.length) {
                detailLinks.append(textElement('p', 'No public demo or source link is listed for this project.'));
            }

            const related = relatedEntries(entry);
            relatedList.replaceChildren();
            relatedSection.hidden = related.length === 0;
            for (const other of related) {
                const item = document.createElement('li');
                const link = textElement('button', other.name);
                link.type = 'button';
                link.addEventListener('click', () => displayProject(other, dialogOpener));
                item.append(link);
                relatedList.append(item);
            }
            if (!projectDialog.open) projectDialog.showModal();
            detailTitle.focus({ preventScroll: true });
            projectDialog.scrollTop = 0;
        }

        searchEntries.forEach(entry => {
            const control = textElement('button', 'View details');
            control.className = 'project-detail-open';
            control.type = 'button';
            control.setAttribute('aria-label', 'View details for ' + entry.name);
            control.setAttribute('aria-haspopup', 'dialog');
            control.addEventListener('click', () => displayProject(entry, control));
            entry.card.querySelector('.project-info').append(control);
        });

        document.getElementById('project-detail-close').addEventListener('click', () => projectDialog.close());
        projectDialog.addEventListener('close', () => {
            detailImage.removeAttribute('src');
            if (dialogOpener?.isConnected) dialogOpener.focus();
            dialogOpener = null;
        });
    }

    // Animated stats are optional; their final values always remain available.
    const statNumbers = document.querySelectorAll('.stat-number');
    const statTimers = new Map();

    function finishStatNumbers() {
        statNumbers.forEach(stat => {
            clearInterval(statTimers.get(stat));
            statTimers.delete(stat);
            stat.textContent = stat.dataset.count;
        });
    }

    function animateStatNumbers() {
        if (reducedMotion.matches) {
            finishStatNumbers();
            return;
        }
        statNumbers.forEach(stat => {
            const target = Number(stat.dataset.count);
            if (!Number.isFinite(target) || target <= 0) return;
            let frame = 0;
            const frames = 100;
            const timer = setInterval(() => {
                frame++;
                stat.textContent = Math.round(target * frame / frames);
                if (frame >= frames || reducedMotion.matches) {
                    stat.textContent = target;
                    clearInterval(timer);
                    statTimers.delete(stat);
                }
            }, 20);
            statTimers.set(stat, timer);
        });
    }

    // Intersection Observer for animations
    const aboutSection = document.querySelector('.about');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                if (entry.target === aboutSection) {
                    animateStatNumbers();
                }
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    observer.observe(aboutSection);

    function applyMotionPreference() {
        document.documentElement.classList.toggle('motion-enabled', !reducedMotion.matches);
        if (!reducedMotion.matches) return;
        revealOnScroll();
        finishStatNumbers();
        // Stop the decorative particle renderer if it was already initialized.
        const particleInstances = Array.isArray(window.pJSDom) ? [...window.pJSDom] : [];
        particleInstances.forEach(instance => {
            const particle = instance?.pJS;
            if (particle?.canvas?.el?.parentElement?.id === 'particles-js') {
                particle.fn?.vendors?.destroypJS?.();
            }
        });
    }
    reducedMotion.addEventListener('change', applyMotionPreference);
    applyMotionPreference();
    
    // WhatsApp contact handoff: validate meaningful input before opening a draft.
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        const limits = { name: 100, email: 254, phone: 40, subject: 120, message: 1200 };
        const fields = Object.fromEntries(Object.keys(limits).map(id => [id, document.getElementById(id)]));
        const optionalFields = new Set(['email', 'phone']);
        const status = document.getElementById('contact-draft-status');
        const count = document.getElementById('message-count');
        const copyButton = contactForm.querySelector('button[value="copy"]');
        if (!navigator.clipboard?.writeText) copyButton.hidden = true;

        function updateMessageCount() {
            count.textContent = fields.message.value.length + ' / ' + limits.message + ' characters';
        }

        function validateContactField(id) {
            const field = fields[id];
            const trimmed = field.value.trim();
            if (!trimmed && !optionalFields.has(id)) {
                field.setCustomValidity('Please enter a value, not just spaces.');
            } else if (trimmed.length > limits[id]) {
                field.setCustomValidity('Please shorten this field to ' + limits[id] + ' characters.');
            } else {
                field.setCustomValidity('');
            }
        }
        for (const id of Object.keys(fields)) {
            fields[id].addEventListener('input', () => {
                validateContactField(id);
                status.textContent = '';
                if (id === 'message') updateMessageCount();
            });
        }
        updateMessageCount();
        contactForm.addEventListener('submit', async function(event) {
            event.preventDefault();
            for (const id of Object.keys(fields)) validateContactField(id);
            if (!contactForm.reportValidity()) return;

            const read = id => fields[id].value.trim();
            const message = [
                'Contact inquiry',
                'Name: ' + read('name'),
                ...(read('email') ? ['Email: ' + read('email')] : []),
                ...(read('phone') ? ['Phone: ' + read('phone')] : []),
                'Subject: ' + read('subject'),
                '',
                read('message')
            ].join('\n');
            const channel = event.submitter?.value || 'whatsapp';
            if (channel === 'copy') {
                try {
                    await navigator.clipboard.writeText(message);
                    status.textContent = 'Inquiry copied. Nothing has been sent.';
                } catch {
                    status.textContent = 'Unable to copy. You can still open a WhatsApp or email draft.';
                }
                return;
            }
            if (channel === 'email') {
                const subject = read('subject').replace(/[\r\n]+/g, ' ');
                const address = 'abo.al.ghozlan.mohammad@gmail.com';
                const body = message.replace(/\r?\n/g, '\r\n');
                window.location.assign('mailto:' + address + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body));
                return;
            }
            const destination = new URL('https://wa.me/96181985614');
            destination.searchParams.set('text', message);
            // The visitor reviews the draft in WhatsApp; opening is not sending.
            window.location.assign(destination.toString());
        });
        document.documentElement.classList.add('enhanced-contact');
    }

    // Initialize particles.js
    if (!reducedMotion.matches && document.getElementById('particles-js')) {
        // Check if particlesJS is defined
        if (typeof particlesJS !== 'undefined') {
            particlesJS('particles-js', {
                particles: {
                    number: {
                        value: 80,
                        density: {
                            enable: true,
                            value_area: 800
                        }
                    },
                    color: {
                        value: '#2563eb'
                    },
                    shape: {
                        type: 'circle',
                        stroke: {
                            width: 0,
                            color: '#000000'
                        },
                        polygon: {
                            nb_sides: 5
                        }
                    },
                    opacity: {
                        value: 0.5,
                        random: false,
                        anim: {
                            enable: false,
                            speed: 1,
                            opacity_min: 0.1,
                            sync: false
                        }
                    },
                    size: {
                        value: 3,
                        random: true,
                        anim: {
                            enable: false,
                            speed: 40,
                            size_min: 0.1,
                            sync: false
                        }
                    },
                    line_linked: {
                        enable: true,
                        distance: 150,
                        color: '#2563eb',
                        opacity: 0.4,
                        width: 1
                    },
                    move: {
                        enable: true,
                        speed: 3,
                        direction: 'none',
                        random: false,
                        straight: false,
                        out_mode: 'out',
                        bounce: false,
                        attract: {
                            enable: false,
                            rotateX: 600,
                            rotateY: 1200
                        }
                    }
                },
                interactivity: {
                    detect_on: 'canvas',
                    events: {
                        onhover: {
                            enable: true,
                            mode: 'grab'
                        },
                        onclick: {
                            enable: true,
                            mode: 'push'
                        },
                        resize: true
                    },
                    modes: {
                        grab: {
                            distance: 140,
                            line_linked: {
                                opacity: 1
                            }
                        },
                        bubble: {
                            distance: 400,
                            size: 40,
                            duration: 2,
                            opacity: 8,
                            speed: 3
                        },
                        repulse: {
                            distance: 200,
                            duration: 0.4
                        },
                        push: {
                            particles_nb: 4
                        },
                        remove: {
                            particles_nb: 2
                        }
                    }
                },
                retina_detect: true
            });
        } else {
            console.error('particlesJS is not defined. Make sure the particles.js library is included.');
        }
    }
});