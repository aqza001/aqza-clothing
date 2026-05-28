// Navbar Scroll Effect
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.add('scrolled');
        // Actually, we want it transparent at top:
        if (window.scrollY === 0) {
            navbar.classList.remove('scrolled');
        }
    }
});

// Initial check
if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
}

// Reveal elements on scroll
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('reveal-text');
            // Adding a small delay for child elements if they exist
            Array.from(entry.target.children).forEach((child, index) => {
                if(child.classList.contains('product-card') || child.classList.contains('section-title') || child.classList.contains('section-text')) {
                    child.style.animationDelay = `${index * 0.1}s`;
                    child.classList.add('reveal-text');
                }
            });
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe product grid and about section
document.querySelectorAll('.product-grid, .about-content, .about-image').forEach(el => {
    // Add initial opacity 0 to prevent flashing before JS loads if we want, but for now we just observe.
    // Instead of hiding everything, let's just observe and trigger a class.
    // el.style.opacity = '0'; 
    observer.observe(el);
});

// Simple mobile menu toggle alert for now
const mobileBtn = document.querySelector('.mobile-menu-btn');
if(mobileBtn) {
    mobileBtn.addEventListener('click', () => {
        alert('Mobile menu functionality would open here.');
    });
}

// Search Modal Logic
const searchTrigger = document.getElementById('search-trigger');
const searchModal = document.getElementById('search-modal');
const closeSearch = document.getElementById('close-search');

if(searchTrigger && searchModal && closeSearch) {
    searchTrigger.addEventListener('click', (e) => {
        e.preventDefault();
        searchModal.classList.add('active');
        setTimeout(() => document.querySelector('.search-input').focus(), 100);
    });

    closeSearch.addEventListener('click', () => {
        searchModal.classList.remove('active');
    });

    // Close on escape key or clicking outside
    window.addEventListener('keydown', (e) => {
        if(e.key === 'Escape' && searchModal.classList.contains('active')) {
            searchModal.classList.remove('active');
        }
    });
}

// Cart Logic
let cartCount = parseInt(localStorage.getItem('aqzaCartCount')) || 0;

function updateCartUI() {
    // Find all cart links and update text
    const navLinks = document.querySelectorAll('.nav-actions .icon-link');
    navLinks.forEach(link => {
        if(link.textContent.includes('Cart')) {
            link.textContent = `Cart (${cartCount})`;
        }
    });
}

// Initial UI update
updateCartUI();

// Event delegation for "Add to Cart" buttons
document.addEventListener('click', (e) => {
    if(e.target && e.target.classList.contains('add-to-cart')) {
        cartCount++;
        localStorage.setItem('aqzaCartCount', cartCount);
        updateCartUI();
        
        // Optional: Provide visual feedback
        const originalText = e.target.textContent;
        e.target.textContent = 'Added!';
        e.target.style.background = '#888';
        setTimeout(() => {
            e.target.textContent = originalText;
            e.target.style.background = '';
        }, 1000);
    }
});
