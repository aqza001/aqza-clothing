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
let cartItems = JSON.parse(localStorage.getItem('aqzaCartItems')) || [];

function updateCartUI() {
    const cartCountEl = document.getElementById('nav-cart-count');
    if (cartCountEl) {
        cartCountEl.textContent = cartItems.length;
    } else {
        const navLinks = document.querySelectorAll('.nav-actions .icon-link');
        navLinks.forEach(link => {
            if(link.textContent.includes('Cart') || (link.href && link.href.includes('cart.html'))) {
                link.innerHTML = `Cart (<span id="nav-cart-count">${cartItems.length}</span>)`;
                link.href = "cart.html";
            }
        });
    }
}

updateCartUI();

document.addEventListener('click', (e) => {
    if(e.target && e.target.classList.contains('add-to-cart')) {
        const card = e.target.closest('.product-card');
        if (card) {
            const name = card.querySelector('.product-name').textContent;
            const price = card.querySelector('.product-price').textContent;
            const image = card.querySelector('.product-image').src;
            
            cartItems.push({ name, price, image });
            localStorage.setItem('aqzaCartItems', JSON.stringify(cartItems));
            updateCartUI();
            
            const originalText = e.target.textContent;
            e.target.textContent = 'Added!';
            e.target.style.background = '#888';
            setTimeout(() => {
                e.target.textContent = originalText;
                e.target.style.background = '';
            }, 1000);
        }
    }
});

// Newsletter & Thank You Modal Logic
document.addEventListener('DOMContentLoaded', () => {
    // Inject Modal HTML into body
    const modalHTML = `
        <div id="thank-you-modal" style="display:none; position:fixed; top:0; left:0; width:100%; height:100vh; background:rgba(5,5,5,0.9); backdrop-filter:blur(10px); z-index:2000; justify-content:center; align-items:center;">
            <div style="background:#111; border:1px solid rgba(255,255,255,0.1); padding:4rem; border-radius:12px; text-align:center; max-width:500px;">
                <h2 style="font-size:2.5rem; margin-bottom:1rem; color:white;">Thank You!</h2>
                <p style="color:#aaa; font-size:1.1rem; margin-bottom:2rem;">You've successfully joined the AQZA club. Welcome to the future of streetwear.</p>
                <button id="close-modal-btn" style="background:white; color:black; border:none; padding:1rem 3rem; font-weight:600; text-transform:uppercase; letter-spacing:0.1em; cursor:pointer; font-family:inherit;">Continue</button>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    const modal = document.getElementById('thank-you-modal');
    document.getElementById('close-modal-btn').addEventListener('click', () => {
        modal.style.display = 'none';
    });

    const forms = document.querySelectorAll('.newsletter-form');
    forms.forEach(form => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const input = form.querySelector('input[type="email"]');
            const email = input.value;
            
            try {
                const response = await fetch('/api/subscribe', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email })
                });
                
                const data = await response.json();
                if (data.success) {
                    window.location.href = "thankyou.html";
                } else {
                    alert(data.error || 'Subscription failed');
                }
            } catch (err) {
                alert('An error occurred. Please try again.');
            }
        });
    });
});
