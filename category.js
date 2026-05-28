// Data for categories
const categoryData = {
    'hoodies': [
        "https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=600",
        "https://images.unsplash.com/photo-1618354691229-88d47f285158?q=80&w=600",
        "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=600",
        "https://images.unsplash.com/photo-1559400612-429bbdb59842?q=80&w=600",
        "https://images.unsplash.com/photo-1509942774463-acf339cf87d5?q=80&w=600",
        "https://images.unsplash.com/photo-1608231387042-66d1773070a5?q=80&w=600", // using pants as filler
        "https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=600",
        "https://images.unsplash.com/photo-1618354691229-88d47f285158?q=80&w=600",
        "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=600",
        "https://images.unsplash.com/photo-1559400612-429bbdb59842?q=80&w=600",
        "https://images.unsplash.com/photo-1509942774463-acf339cf87d5?q=80&w=600"
    ],
    't-shirts': [
        "https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=600",
        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=600",
        "https://images.unsplash.com/photo-1581655353564-df123a1eb820?q=80&w=600",
        "https://images.unsplash.com/photo-1562157873-818bc0726f68?q=80&w=600",
        "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=600",
        "https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=600",
        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=600",
        "https://images.unsplash.com/photo-1581655353564-df123a1eb820?q=80&w=600",
        "https://images.unsplash.com/photo-1562157873-818bc0726f68?q=80&w=600",
        "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=600"
    ],
    'pants': [
        "https://images.unsplash.com/photo-1542272604-787c3835535d?q=80&w=600",
        "https://images.unsplash.com/photo-1608231387042-66d1773070a5?q=80&w=600",
        "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=600",
        "https://images.unsplash.com/photo-1584865288642-42078afe6942?q=80&w=600",
        "https://images.unsplash.com/photo-1555680202-c86f0e12f086?q=80&w=600",
        "https://images.unsplash.com/photo-1542272604-787c3835535d?q=80&w=600",
        "https://images.unsplash.com/photo-1608231387042-66d1773070a5?q=80&w=600",
        "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=600",
        "https://images.unsplash.com/photo-1584865288642-42078afe6942?q=80&w=600",
        "https://images.unsplash.com/photo-1555680202-c86f0e12f086?q=80&w=600"
    ],
    'footwear': [
        "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=600",
        "https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=600",
        "https://images.unsplash.com/photo-1608231387042-66d1773070a5?q=80&w=600", // placeholder
        "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?q=80&w=600",
        "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?q=80&w=600",
        "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=600",
        "https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=600",
        "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?q=80&w=600",
        "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?q=80&w=600",
        "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=600"
    ]
};

document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('type') || 'all';
    
    const titleEl = document.getElementById('category-title');
    const gridEl = document.getElementById('category-grid');
    
    if(titleEl && gridEl) {
        titleEl.textContent = category.replace('-', ' ');
        
        let images = categoryData[category];
        if(!images) {
            // fallback
            images = categoryData['hoodies'];
        }

        // Generate 10+ items
        let html = '';
        images.forEach((img, i) => {
            const price = Math.floor(Math.random() * 150) + 50;
            html += `
                <div class="product-card">
                    <div class="product-image-container">
                        <img src="${img}&auto=format&fit=crop" class="product-image" alt="${category} item">
                        <div class="product-overlay">
                            <button class="add-to-cart">Add to Cart</button>
                        </div>
                    </div>
                    <div class="product-info">
                        <h3 class="product-name" style="text-transform: capitalize;">Premium ${category.replace('-', ' ')} ${i+1}</h3>
                        <p class="product-price">$${price}.00</p>
                    </div>
                </div>
            `;
        });
        
        gridEl.innerHTML = html;
    }
});
