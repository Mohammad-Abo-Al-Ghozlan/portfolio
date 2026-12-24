// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Respect reduced motion and pointer capabilities throughout the page.
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

    // Custom cursor
    const cursor = document.querySelector('.cursor');
    const cursorFollower = document.querySelector('.cursor-follower');
    
    document.addEventListener('mousemove', function(e) {
        if (reducedMotion.matches || !finePointer.matches) return;
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
        
        setTimeout(function() {
            if (reducedMotion.matches || !finePointer.matches) return;
            cursorFollower.style.left = e.clientX + 'px';
            cursorFollower.style.top = e.clientY + 'px';
        }, 100);
    });
    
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

    // Active nav link on scroll
    const sections = document.querySelectorAll('section');
    
    window.addEventListener('scroll', function() {
        let current = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            
            if (pageYOffset >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });
        
        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href').substring(1) === current) {
                item.classList.add('active');
            }
        });
    });
    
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
            ? '<i class="fas fa-sun" aria-hidden="true"></i>'
            : '<i class="fas fa-moon" aria-hidden="true"></i>';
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
    
    // Project filtering: exact category tokens, accessible pressed state and live count.
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');
    const projectResults = document.getElementById('project-results');

    function applyProjectFilter(filter) {
        let shown = 0;
        filterButtons.forEach(button => {
            const selected = button.dataset.filter === filter;
            button.classList.toggle('active', selected);
            button.setAttribute('aria-pressed', String(selected));
        });
        projectCards.forEach(card => {
            const categories = (card.dataset.category || '').split(/\s+/).filter(Boolean);
            const visible = filter === 'all' || categories.includes(filter);
            card.hidden = !visible;
            if (visible) shown++;
        });
        projectResults.textContent = shown === 0
            ? 'No projects match this category.'
            : shown + (shown === 1 ? ' project shown' : ' projects shown');
    }

    filterButtons.forEach(button => {
        button.addEventListener('click', () => applyProjectFilter(button.dataset.filter));
    });
    applyProjectFilter('all');

    // Animate skill bars
    const skillBars = document.querySelectorAll('.skill-progress-bar');
    
    function animateSkillBars() {
        skillBars.forEach(bar => {
            const progress = bar.getAttribute('data-progress') + '%';
            bar.style.width = progress;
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
    const skillSection = document.querySelector('.skills');
    const aboutSection = document.querySelector('.about');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                if (entry.target === skillSection) {
                    animateSkillBars();
                } else if (entry.target === aboutSection) {
                    animateStatNumbers();
                }
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    observer.observe(skillSection);
    observer.observe(aboutSection);

    function applyMotionPreference() {
        document.documentElement.classList.toggle('motion-enabled', !reducedMotion.matches);
        if (!reducedMotion.matches) return;
        revealOnScroll();
        animateSkillBars();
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
    
    // WhatsApp contact handoff: a single, truthful submission path.
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(event) {
            event.preventDefault();
            if (!contactForm.reportValidity()) return;

            const read = id => document.getElementById(id).value.trim();
            const message = [
                'Contact inquiry',
                'Name: ' + read('name'),
                'Email: ' + read('email'),
                'Phone: ' + read('phone'),
                'Subject: ' + read('subject'),
                '',
                read('message')
            ].join('\n');
            const destination = new URL('https://wa.me/96181985614');
            destination.searchParams.set('text', message);
            // The visitor reviews the draft in WhatsApp; opening is not sending.
            window.location.assign(destination.toString());
        });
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