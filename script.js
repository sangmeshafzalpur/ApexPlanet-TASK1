// Tab Switching Logic
function openTab(tabName) {
    var tabLinks = document.getElementsByClassName("tab-links");
    var tabContents = document.getElementsByClassName("tab-contents");

    // Remove active classes
    for (let link of tabLinks) {
        link.classList.remove("active-link");
    }
    for (let content of tabContents) {
        content.classList.remove("active-tab");
    }

    // Add active class to clicked tab
    event.currentTarget.classList.add("active-link");
    document.getElementById(tabName).classList.add("active-tab");
}

// Mobile Menu Logic
function openMenu() {
    document.getElementById("sidemenu").classList.add("show");
}

function closeMenu() {
    document.getElementById("sidemenu").classList.remove("show");
}

// Google Sheet Form Submission
const scriptURL = 'https://script.google.com/macros/s/AKfycbxFNti6hwF_FeCBjMKJ-5n_QHR_bWzzXTSGAXs92NzOp3uI8VQXAupTkK8tUSTCHGbAgQ/exec'
const form = document.forms['submit-to-google-sheet']

if(form) {
    form.addEventListener('submit', e => {
        e.preventDefault();
        const btn = form.querySelector('button');
        btn.innerHTML = 'Sending...';
        
        fetch(scriptURL, { method: 'POST', body: new FormData(form) })
            .then(response => {
                alert('Message sent successfully!');
                form.reset();
                btn.innerHTML = 'Submit';
            })
            .catch(error => {
                console.error('Error!', error.message);
                btn.innerHTML = 'Submit';
            });
    });
}

// Scroll Reveal Animation
function reveal() {
    var reveals = document.querySelectorAll(".reveal");
    for (var j = 0; j < reveals.length; j++) {
        var windowHeight = window.innerHeight;
        var elementTop = reveals[j].getBoundingClientRect().top;
        var elementVisible = 100;

        if (elementTop < windowHeight - elementVisible) {
            reveals[j].classList.add("active");
        }
    }
}

window.addEventListener("scroll", reveal);

// 3D Card Tilt Effect for Portfolio Projects
document.addEventListener('mousemove', function(e) {
    const cards = document.querySelectorAll('.tilt-card');
    cards.forEach(card => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Only apply if mouse is over the card
        if(x > 0 && x < rect.width && y > 0 && y < rect.height) {
            const xRotate = ((y / rect.height) - 0.5) * 20; // max 10 deg
            const yRotate = ((x / rect.width) - 0.5) * -20;
            
            card.style.transform = `perspective(1000px) rotateX(${xRotate}deg) rotateY(${yRotate}deg) scale3d(1.05, 1.05, 1.05)`;
            card.style.zIndex = 10;
            card.style.boxShadow = '0 20px 50px var(--glow)';
        } else {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
            card.style.zIndex = 1;
            card.style.boxShadow = '0 10px 15px rgba(0, 0, 0, 0.2)';
        }
    });
});

// Initialize Particles and Trigger Initial Reveal
document.addEventListener('DOMContentLoaded', () => {
    reveal(); // Trigger once on load
});
