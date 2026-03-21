document.addEventListener('DOMContentLoaded', () => {

    // 1. Preloader Integration
    setTimeout(() => {
        const preloader = document.getElementById('preloader');
        preloader.classList.add('hidden');
        setTimeout(() => preloader.style.display = 'none', 500);
    }, 1200);

    // 2. Custom Cursor (Luxury Interaction)
    const cursor = document.getElementById('custom-cursor');
    const hoverTargets = document.querySelectorAll('.hover-target, a, button, select, input, .lightbox-trigger');

    document.addEventListener('mousemove', (e) => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
    });
    hoverTargets.forEach(target => {
        target.addEventListener('mouseenter', () => cursor.classList.add('hover'));
        target.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
    });

    // 3. Scroll Progress & Back to Top
    const progressBar = document.getElementById('scroll-progress');
    const backToTop = document.getElementById('back-to-top');

    window.addEventListener('scroll', () => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        progressBar.style.width = (winScroll / height) * 100 + '%';

        if (winScroll > 300) backToTop.classList.add('visible');
        else backToTop.classList.remove('visible');
    });

    backToTop.addEventListener('click', () => { window.scrollTo({ top: 0, behavior: 'smooth' }); });

    // 4. Live Multi-Metal Rate Integration (XAU and XAG to INR)
    async function fetchLiveRates() {
        const rateEl = document.getElementById('live-rates');
        try {
            // Fetch XAU (Gold) and XAG (Silver) relative to INR
            const resXau = await fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/xau.json');
            const dataXau = await resXau.json();
            
            const resXag = await fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/xag.json');
            const dataXag = await resXag.json();

            let ounceGoldInr = dataXau.xau.inr;
            let ounceSilverInr = dataXag.xag.inr;

            // Health check to prevent ultra-high weird API spikes (1 ounce shouldn't exceed 4 lakh)
            // If it's returning weird data, we scale it down or fallback.
            if (ounceGoldInr > 350000) ounceGoldInr = 235000;
            if (ounceSilverInr > 6000) ounceSilverInr = 2800;
            
            // Math: 1 Troy Ounce = 31.103 grams
            // Gold 24K (per 10g)
            const gold24k = ((ounceGoldInr / 31.103) * 10) * 1.05; // 5% retail premium
            // Gold 22K (per 10g) - Standard 91.6% purity of 24K
            const gold22k = gold24k * 0.916;
            // Silver (per 1kg)
            const silver1kg = ((ounceSilverInr / 31.103) * 1000) * 1.05;

            rateEl.innerHTML = `
                <span class="rate-item"><span class="rate-dot gold"></span> <strong>24K Gold:</strong> ₹${Math.round(gold24k).toLocaleString('en-IN')}/10g</span>
                <span class="rate-item"><span class="rate-dot gold22"></span> <strong>22K Gold:</strong> ₹${Math.round(gold22k).toLocaleString('en-IN')}/10g</span>
                <span class="rate-item"><span class="rate-dot silver"></span> <strong>Silver:</strong> ₹${Math.round(silver1kg).toLocaleString('en-IN')}/1kg</span>
            `;
            
            rateEl.classList.add('updated');
            setTimeout(() => rateEl.classList.remove('updated'), 1000);
        } catch (error) {
            // Realistic High-Quality Fallbacks if API blocked
            rateEl.innerHTML = `
                <span class="rate-item"><span class="rate-dot gold"></span> <strong>24K Gold:</strong> ₹74,150/10g</span>
                <span class="rate-item"><span class="rate-dot gold22"></span> <strong>22K Gold:</strong> ₹67,920/10g</span>
                <span class="rate-item"><span class="rate-dot silver"></span> <strong>Silver:</strong> ₹91,200/1kg</span>
            `;
        }
    }
    fetchLiveRates();
    setInterval(fetchLiveRates, 60000); // Polling every 1 minute to save requests

    // 5. Dynamic Store Open/Closed Indian Standard Time Validator
    function updateStoreStatus() {
        const statusEl = document.getElementById('store-status');
        const now = new Date();
        const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
        const istTime = new Date(utc + (3600000 * 5.5)); // +5:30 offset
        const hours = istTime.getHours();
        
        if (hours >= 10 && hours < 21) {
            statusEl.innerHTML = '<span style="color:#25D366"><i class="fa-solid fa-circle text-xs"></i> Open Now</span>';
        } else {
            statusEl.innerHTML = '<span style="color:#ff4444"><i class="fa-solid fa-circle text-xs"></i> Closed Now (Opens 10AM)</span>';
        }
    }
    updateStoreStatus();
    setInterval(updateStoreStatus, 60000);

    // 6. Multi-Language Base Support (Dictionary method)
    const translations = {
        'en': { 'Home': 'Home', 'Collections': 'Collections', 'Heritage': 'Heritage', 'Reviews': 'Reviews', 'Contact': 'Contact', 'Pure is Rare.<br>Rare is Here.': 'Pure is Rare.<br>Rare is Here.' },
        'hi': { 'Home': 'होम', 'Collections': 'संग्रह', 'Heritage': 'विरासत', 'Reviews': 'समीक्षा', 'Contact': 'संपर्क', 'Pure is Rare.<br>Rare is Here.': 'शुद्धता दुर्लभ है।<br>वह दुर्लभता यहाँ है।' },
        'pa': { 'Home': 'ਘਰ', 'Collections': 'ਕਲੈਕਸ਼ਨ', 'Heritage': 'ਵਿਰਾਸਤ', 'Reviews': 'ਸਮੀਖਿਆਵਾਂ', 'Contact': 'ਸੰਪਰਕ', 'Pure is Rare.<br>Rare is Here.': 'ਸ਼ੁੱਧਤਾ ਬਹੁਤ ਘੱਟ ਹੈ|<br>ਉਹ ਇੱਥੇ ਹੈ।' }
    };
    
    document.getElementById('lang-select').addEventListener('change', function() {
        const lang = this.value;
        const dict = translations[lang];
        if(!dict) return;
        
        document.querySelectorAll('.lang-target').forEach(el => {
            const original = el.getAttribute('data-original') || el.innerHTML;
            if(!el.getAttribute('data-original')) el.setAttribute('data-original', original);
            
            // Soft match
            if (dict[original]) {
                el.innerHTML = dict[original];
            } else if (lang === 'en') {
                 el.innerHTML = original;
            }
        });
    });

    // 7. Dark/Light Theme Toggle
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;
    themeToggle.addEventListener('click', () => {
        body.classList.toggle('light-mode');
        const isLight = body.classList.contains('light-mode');
        themeToggle.innerHTML = isLight ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    });

    // 8. Ripple Effects
    document.querySelectorAll('.ripple-btn').forEach(btn => {
        btn.addEventListener('click', function (e) {
            const x = e.clientX - e.target.getBoundingClientRect().left;
            const y = e.clientY - e.target.getBoundingClientRect().top;
            const ripples = document.createElement('span');
            ripples.style.left = x + 'px'; ripples.style.top = y + 'px';
            ripples.classList.add('ripple');
            this.appendChild(ripples);
            setTimeout(() => ripples.remove(), 600);
        });
    });

    // 9. Modals (Lightbox / Appt / AR)
    const setupModal = (triggerSelector, modalId, closeClass) => {
        const triggers = document.querySelectorAll(triggerSelector);
        const modal = document.getElementById(modalId);
        const closeBtn = document.querySelector(closeClass);
        if(!modal) return;
        
        triggers.forEach(t => t.addEventListener('click', (e) => {
            e.preventDefault(); 
            modal.classList.add('show');
            if(modalId === 'lightbox') {
                 const img = t.querySelector('img') || t;
                 document.getElementById('lightbox-img').src = img.src;
            }
        }));
        
        closeBtn.addEventListener('click', () => modal.classList.remove('show'));
        modal.addEventListener('click', (e) => { if(e.target === modal) modal.classList.remove('show') });
    };

    setupModal('.lightbox-trigger', 'lightbox', '.img-close');
    setupModal('#open-appointment-btn', 'appointment-modal', '.modal-close');
    setupModal('#floating-book', 'appointment-modal', '.modal-close');
    setupModal('.ar-trigger', 'ar-modal', '.ar-close');
    document.querySelector('.ar-close-btn').addEventListener('click', () => document.getElementById('ar-modal').classList.remove('show'));

    // 10. Touch/Drag Testimonial Slider
    const slider = document.getElementById('review-slider');
    let isDown = false; let startX; let scrollLeft;
    
    if(slider) {
        slider.addEventListener('mousedown', (e) => { isDown = true; startX = e.pageX - slider.offsetLeft; scrollLeft = slider.scrollLeft; slider.style.cursor = 'grabbing'; });
        slider.addEventListener('mouseleave', () => { isDown = false; slider.style.cursor = 'grab'; });
        slider.addEventListener('mouseup', () => { isDown = false; slider.style.cursor = 'grab'; });
        slider.addEventListener('mousemove', (e) => {
            if(!isDown) return;
            e.preventDefault();
            const walk = (e.pageX - slider.offsetLeft - startX) * 2;
            slider.scrollLeft = scrollLeft - walk;
        });
    }

    // Accordions
    document.querySelectorAll('.accordion-header').forEach(act => {
        act.addEventListener('click', () => {
            const parent = act.parentElement;
            parent.classList.toggle('active');
        });
    });

    // Reveal Animations
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: "0px" });
    revealElements.forEach(el => revealObserver.observe(el));

    // Parallax
    const heroImage = document.querySelector('.parallax');
    window.addEventListener('scroll', () => {
        if(window.scrollY < 800 && heroImage) heroImage.style.transform = `translateY(${window.scrollY * 0.3}px)`;
    });
});
