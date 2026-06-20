// --- Theme Toggle Logic ---
function initThemeToggle() {
    const themeToggle = document.getElementById('themeToggleGlobal') || document.getElementById('themeToggle');
    if(!themeToggle) return;
    
    const icon = themeToggle.querySelector('i');

    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        document.body.setAttribute('data-theme', savedTheme);
        updateThemeIcon(savedTheme, icon);
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        document.body.setAttribute('data-theme', 'light');
        updateThemeIcon('light', icon);
    }

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.body.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        document.body.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme, icon);
        
        // Re-init particles for correct colors if background canvas exists
        if(typeof initParticles === 'function') {
            initParticles(); 
        }
    });
}

function updateThemeIcon(theme, icon) {
    if(!icon) return;
    if (theme === 'light') {
        icon.className = 'fas fa-moon';
    } else {
        icon.className = 'fas fa-sun';
    }
}

// --- Custom Cursor Logic ---
function initCustomCursor() {
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');
    if(!cursorDot || !cursorOutline) return;

    window.addEventListener('mousemove', (e) => {
        const posX = e.clientX;
        const posY = e.clientY;

        cursorDot.style.left = `${posX}px`;
        cursorDot.style.top = `${posY}px`;
        
        cursorOutline.animate({
            left: `${posX}px`,
            top: `${posY}px`
        }, { duration: 500, fill: "forwards" });
    });

    // Attach hover effects for interactive elements dynamically
    function attachCursorHoverEvents() {
        const interactables = document.querySelectorAll('a, button, .cert-card, .modal-close, input, textarea, .tab-links, .tilt-card');
        interactables.forEach(el => {
            // Avoid adding multiple listeners
            if(el.dataset.cursorAttached) return;
            el.dataset.cursorAttached = "true";

            el.addEventListener('mouseenter', () => {
                cursorOutline.style.transform = 'translate(-50%, -50%) scale(1.8)';
                cursorOutline.style.backgroundColor = 'rgba(59, 130, 246, 0.15)';
                cursorOutline.style.borderColor = 'var(--accent-1)';
            });
            el.addEventListener('mouseleave', () => {
                cursorOutline.style.transform = 'translate(-50%, -50%) scale(1)';
                cursorOutline.style.backgroundColor = 'transparent';
                cursorOutline.style.borderColor = 'var(--accent-2)';
            });
        });
    }

    attachCursorHoverEvents();
    
    // Create an observer to attach cursor events to dynamically added elements
    const observer = new MutationObserver(attachCursorHoverEvents);
    observer.observe(document.body, { childList: true, subtree: true });
}

// --- Interactive Particle Background ---
let particlesArray;
let mouse = {
    x: null,
    y: null,
    radius: 0
};
let ctx;
let canvas;

class Particle {
    constructor(x, y, directionX, directionY, size, color) {
        this.x = x;
        this.y = y;
        this.directionX = directionX;
        this.directionY = directionY;
        this.size = size;
        this.color = color;
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color;
        ctx.fill();
    }
    update() {
        if (this.x > canvas.width || this.x < 0) this.directionX = -this.directionX;
        if (this.y > canvas.height || this.y < 0) this.directionY = -this.directionY;

        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx*dx + dy*dy);
        
        if (distance < mouse.radius + this.size){
            if (mouse.x < this.x && this.x < canvas.width - this.size * 10) this.x += 5;
            if (mouse.x > this.x && this.x > this.size * 10) this.x -= 5;
            if (mouse.y < this.y && this.y < canvas.height - this.size * 10) this.y += 5;
            if (mouse.y > this.y && this.y > this.size * 10) this.y -= 5;
        }
        
        this.x += this.directionX;
        this.y += this.directionY;
        this.draw();
    }
}

function initParticles() {
    canvas = document.getElementById('bg-canvas');
    if(!canvas) return;
    
    ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    mouse.radius = ((canvas.height/100) * (canvas.width/100));

    particlesArray = [];
    let numberOfParticles = (canvas.height * canvas.width) / 15000;
    const isLight = document.body.getAttribute('data-theme') === 'light';
    const particleColor = isLight ? 'rgba(37, 99, 235, 0.3)' : 'rgba(139, 92, 246, 0.3)';

    for (let i = 0; i < numberOfParticles; i++) {
        let size = (Math.random() * 2) + 1;
        let x = (Math.random() * ((innerWidth - size * 2) - (size * 2)) + size * 2);
        let y = (Math.random() * ((innerHeight - size * 2) - (size * 2)) + size * 2);
        let directionX = (Math.random() * 1.5) - 0.75;
        let directionY = (Math.random() * 1.5) - 0.75;

        particlesArray.push(new Particle(x, y, directionX, directionY, size, particleColor));
    }
}

function animateParticles() {
    if(!canvas) return;
    requestAnimationFrame(animateParticles);
    ctx.clearRect(0,0,innerWidth, innerHeight);

    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
    }
    connectParticles();
}

function connectParticles() {
    let opacityValue = 1;
    const isLight = document.body.getAttribute('data-theme') === 'light';
    const rgb = isLight ? '37, 99, 235' : '139, 92, 246';

    for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
            let distance = ((particlesArray[a].x - particlesArray[b].x) * (particlesArray[a].x - particlesArray[b].x))
            + ((particlesArray[a].y - particlesArray[b].y) * (particlesArray[a].y - particlesArray[b].y));
            
            if (distance < (canvas.width/8) * (canvas.height/8)) {
                opacityValue = 1 - (distance/15000);
                ctx.strokeStyle = `rgba(${rgb}, ${opacityValue * 0.4})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                ctx.stroke();
            }
        }
    }
}

// Global initialization
document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initCustomCursor();
    
    if(document.getElementById('bg-canvas')) {
        window.addEventListener('mousemove', function(event) {
            mouse.x = event.x;
            mouse.y = event.y;
        });

        window.addEventListener('mouseout', function() {
            mouse.x = undefined;
            mouse.y = undefined;
        });

        window.addEventListener('resize', () => {
            if(canvas) {
                canvas.width = innerWidth;
                canvas.height = innerHeight;
                mouse.radius = ((canvas.height/100) * (canvas.height/100));
                initParticles();
            }
        });

        initParticles();
        animateParticles();
    }
});
