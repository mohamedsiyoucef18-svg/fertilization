document.addEventListener('DOMContentLoaded', () => {
    const slides = document.querySelectorAll('.slide');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const indicatorsContainer = document.getElementById('indicators');
    const bgs = document.querySelectorAll('.bg-layer');
    const autoplayBtn = document.getElementById('autoplay-btn');
    
    let currentSlide = 0;
    let autoplayInterval = null;
    const AUTOPLAY_DELAY = 6000; // 6 seconds per slide

    // Icons
    const playIcon = '<path d="M8 5v14l11-7z"/>';
    const pauseIcon = '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>';

    // Initialize indicators
    slides.forEach((_, index) => {
        const dot = document.createElement('div');
        dot.classList.add('dot');
        if (index === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goToSlide(index));
        indicatorsContainer.appendChild(dot);
    });

    const dots = document.querySelectorAll('.dot');

    function updateSlides() {
        slides.forEach((slide, index) => {
            slide.classList.remove('active', 'left', 'right');
            dots[index].classList.remove('active');
            
            if (index === currentSlide) {
                slide.classList.add('active');
                dots[index].classList.add('active');
                
                // Update Background
                const targetBgId = slide.getAttribute('data-bg');
                bgs.forEach(bg => {
                    if (bg.id === targetBgId) {
                        bg.classList.add('active');
                    } else {
                        bg.classList.remove('active');
                    }
                });
            } else if (index < currentSlide) {
                slide.classList.add('left');
            } else {
                slide.classList.add('right');
            }
        });

        // Update buttons state
        prevBtn.disabled = currentSlide === 0;
        nextBtn.disabled = currentSlide === slides.length - 1;
    }

    function nextSlide() {
        if (currentSlide < slides.length - 1) {
            currentSlide++;
            updateSlides();
        } else if (autoplayInterval) {
            // Loop in autoplay
            currentSlide = 0;
            updateSlides();
        }
    }

    function prevSlide() {
        if (currentSlide > 0) {
            currentSlide--;
            updateSlides();
        }
    }

    function goToSlide(index) {
        currentSlide = index;
        updateSlides();
        pauseAutoplay();
    }

    // Autoplay logic
    function toggleAutoplay() {
        if (autoplayInterval) {
            pauseAutoplay();
        } else {
            startAutoplay();
        }
    }

    function startAutoplay() {
        const svg = autoplayBtn.querySelector('svg');
        svg.innerHTML = pauseIcon;
        autoplayBtn.style.color = "var(--accent)";
        autoplayBtn.style.borderColor = "var(--accent)";
        autoplayBtn.style.boxShadow = "0 0 10px var(--accent)";
        
        autoplayInterval = setInterval(nextSlide, AUTOPLAY_DELAY);
    }

    function pauseAutoplay() {
        if (autoplayInterval) {
            clearInterval(autoplayInterval);
            autoplayInterval = null;
            const svg = autoplayBtn.querySelector('svg');
            svg.innerHTML = playIcon;
            autoplayBtn.style.color = "var(--text-primary)";
            autoplayBtn.style.borderColor = "var(--glass-border)";
            autoplayBtn.style.boxShadow = "none";
        }
    }

    // Event Listeners
    nextBtn.addEventListener('click', () => {
        nextSlide();
        pauseAutoplay();
    });
    
    prevBtn.addEventListener('click', () => {
        prevSlide();
        pauseAutoplay();
    });

    autoplayBtn.addEventListener('click', toggleAutoplay);

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') {
            nextSlide();
            pauseAutoplay();
        } else if (e.key === 'ArrowLeft') {
            prevSlide();
            pauseAutoplay();
        }
    });

    // Touch Support for Mobile
    let touchStartX = 0;
    
    document.addEventListener('touchstart', e => {
        touchStartX = e.changedTouches[0].screenX;
    });

    document.addEventListener('touchend', e => {
        const touchEndX = e.changedTouches[0].screenX;
        // Swipe left -> Next
        if (touchStartX - touchEndX > 50) {
            nextSlide();
            pauseAutoplay();
        } 
        // Swipe right -> Prev
        else if (touchEndX - touchStartX > 50) {
            prevSlide();
            pauseAutoplay();
        }
    });

    // Initialize state
    updateSlides();
});
