document.addEventListener('DOMContentLoaded', () => {
    // ---- AUTHENTICATION SYSTEM ----
    const loginOverlay = document.getElementById('login-screen');
    const passwordInput = document.getElementById('password-input');
    const loginBtn = document.getElementById('login-btn');
    const loginError = document.getElementById('login-error');
    
    // Lock body initially
    document.body.classList.add('locked');

    function handleLogin() {
        const pass = passwordInput.value;
        if (pass === '20092007') { // Admin
            document.body.classList.remove('locked');
            document.body.classList.add('role-admin');
            loginOverlay.style.display = 'none';
            initPresentation();
            initAdminControls();
        } else if (pass === '123456789') { // Viewer
            document.body.classList.remove('locked');
            document.body.classList.add('role-viewer');
            loginOverlay.style.display = 'none';
            initPresentation();
        } else {
            loginError.style.display = 'block';
        }
    }

    loginBtn.addEventListener('click', handleLogin);
    passwordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleLogin();
    });

    // ---- PRESENTATION SYSTEM ----
    let slides, dots, totalSlides;
    let currentSlide = 0;
    let autoplayInterval = null;
    const AUTOPLAY_DELAY = 10000;

    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const indicatorsContainer = document.getElementById('indicators');
    const autoplayBtn = document.getElementById('autoplay-btn');

    function initPresentation() {
        // 1. Load from LocalStorage if it exists
        const savedSlides = localStorage.getItem('savedSlidesHTML');
        if (savedSlides) {
            document.querySelectorAll('.slide').forEach(s => s.remove());
            document.querySelector('.controls').insertAdjacentHTML('beforebegin', savedSlides);
        }

        slides = document.querySelectorAll('.slide');
        totalSlides = slides.length;
        
        // 2. Setup Indicators
        indicatorsContainer.innerHTML = '';
        slides.forEach((_, index) => {
            const dot = document.createElement('div');
            dot.classList.add('dot');
            if (index === 0) dot.classList.add('active');
            dot.addEventListener('click', () => goToSlide(index));
            indicatorsContainer.appendChild(dot);
        });
        dots = document.querySelectorAll('.dot');
        
        // 3. Reset state
        currentSlide = 0;
        updatePresentation();
        createParticles();

        // 4. Hide empty diagram slots for Viewers (if no photo or video was added)
        if (document.body.classList.contains('role-viewer')) {
            document.querySelectorAll('.diagram-slot').forEach(slot => {
                if (!slot.querySelector('img, iframe, video')) {
                    slot.style.display = 'none';
                }
            });
        }
    }

    function updatePresentation() {
        slides.forEach(slide => slide.classList.remove('active'));
        if (dots) dots.forEach(dot => dot.classList.remove('active'));
        
        if (slides[currentSlide]) slides[currentSlide].classList.add('active');
        if (dots && dots[currentSlide]) dots[currentSlide].classList.add('active');
    }

    function nextSlide() {
        currentSlide = (currentSlide + 1) % totalSlides;
        updatePresentation();
    }

    function prevSlide() {
        currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
        updatePresentation();
    }

    function goToSlide(index) {
        currentSlide = index;
        updatePresentation();
        resetAutoplayIfRunning();
    }

    // Controls bindings
    prevBtn.addEventListener('click', () => { prevSlide(); resetAutoplayIfRunning(); });
    nextBtn.addEventListener('click', () => { nextSlide(); resetAutoplayIfRunning(); });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === ' ') { nextSlide(); resetAutoplayIfRunning(); }
        else if (e.key === 'ArrowLeft') { prevSlide(); resetAutoplayIfRunning(); }
    });

    function toggleAutoplay() {
        if (autoplayInterval) {
            clearInterval(autoplayInterval);
            autoplayInterval = null;
            autoplayBtn.innerHTML = '<i class="fa-solid fa-play"></i> Play';
            autoplayBtn.style.color = 'var(--text-main)';
        } else {
            autoplayInterval = setInterval(nextSlide, AUTOPLAY_DELAY);
            autoplayBtn.innerHTML = '<i class="fa-solid fa-pause"></i> Pause';
            autoplayBtn.style.color = 'var(--primary-purple)';
        }
    }
    function resetAutoplayIfRunning() {
        if (autoplayInterval) {
            clearInterval(autoplayInterval);
            autoplayInterval = setInterval(nextSlide, AUTOPLAY_DELAY);
        }
    }
    autoplayBtn.addEventListener('click', toggleAutoplay);

    // Particle Gen
    function createParticles() {
        const particlesContainer = document.getElementById('particles');
        if (!particlesContainer) return;
        particlesContainer.innerHTML = '';
        const colors = ['#00f0ff', '#9d4edd', '#ff007f'];
        for (let i = 0; i < 40; i++) {
            const p = document.createElement('div');
            p.classList.add('particle');
            const size = Math.random() * 6 + 2;
            p.style.width = `${size}px`; p.style.height = `${size}px`;
            p.style.left = `${Math.random() * 100}vw`; p.style.top = `${Math.random() * 100}vh`;
            p.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            p.style.animationDuration = `${Math.random() * 15 + 10}s`;
            p.style.animationDelay = `${Math.random() * 5}s`;
            particlesContainer.appendChild(p);
        }
    }

    // Pinterest logic (if it exists on initial load)
    const videoBtn = document.getElementById('video-btn');
    const videoModal = document.getElementById('video-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    if (videoBtn && videoModal && closeModalBtn) {
        videoBtn.addEventListener('click', () => {
            videoModal.classList.add('active');
            if (autoplayInterval) { clearInterval(autoplayInterval); autoplayInterval = null; }
        });
        closeModalBtn.addEventListener('click', () => videoModal.classList.remove('active'));
    }

    // ---- ADMIN SYSTEM ----
    function initAdminControls() {
        // Show toolbar
        document.getElementById('admin-toolbar').style.display = 'flex';

        // Base text editable
        document.querySelectorAll('.slide-title, .main-title, .subtitle, .glass-panel, .diagram-slot').forEach(el => {
            el.setAttribute('contenteditable', 'true');
        });

        // Toggle Move Mode Logic
        let isMoveMode = false;
        let activeDragElement = null;
        let selectedBlock = null;
        let dragOffsetX = 0, dragOffsetY = 0;
        const toggleMoveBtn = document.getElementById('toggle-move-mode-btn');

        const moveTargets = '.slide-content h1, .slide-content h2, .slide-content h3, .slide-content p, .slide-content li, .slide-content .subtitle, .slide-content .diagram-slot, .slide-content .glass-panel, .slide-content .styled-list';

        function handleMouseDown(e) {
             e.stopPropagation();
             if (e.target.tagName === 'BUTTON') return;
             
             document.querySelectorAll('.selected-block').forEach(b => b.classList.remove('selected-block'));
             this.classList.add('selected-block');
             selectedBlock = this;
             
             activeDragElement = this;
             const rect = this.getBoundingClientRect();
             const parentWrap = this.closest('.slide-content');
             if (!parentWrap) return;
             let parentRect = parentWrap.getBoundingClientRect();

             // Tear it out of the layout and make it absolutely positioned
             if (this.style.position !== 'absolute') {
                 this.style.width = this.offsetWidth + 'px';
                 this.style.position = 'absolute';
                 this.style.margin = '0';
                 // Map physical coords to percentages
                 this.style.left = ((rect.left - parentRect.left) / parentRect.width * 100) + '%';
                 this.style.top = ((rect.top - parentRect.top) / parentRect.height * 100) + '%';
             }

             // Compute offset from cursor to top-left of the block
             const newRect = this.getBoundingClientRect();
             dragOffsetX = e.clientX - newRect.left;
             dragOffsetY = e.clientY - newRect.top;
             
             this.classList.add('dragging');
             document.addEventListener('mousemove', handleMouseMove);
             document.addEventListener('mouseup', handleMouseUp);
        }

        function handleMouseMove(e) {
             if (!activeDragElement) return;
             e.preventDefault();
             const parentWrap = activeDragElement.closest('.slide-content');
             if (!parentWrap) return;
             const parentRect = parentWrap.getBoundingClientRect();
             
             let leftPx = e.clientX - parentRect.left - dragOffsetX;
             let topPx = e.clientY - parentRect.top - dragOffsetY;
             
             let leftPercent = (leftPx / parentRect.width) * 100;
             let topPercent = (topPx / parentRect.height) * 100;
             
             activeDragElement.style.left = leftPercent + '%';
             activeDragElement.style.top = topPercent + '%';
        }

        function handleMouseUp(e) {
             if (activeDragElement) {
                 activeDragElement.classList.remove('dragging');
                 activeDragElement = null;
                 document.removeEventListener('mousemove', handleMouseMove);
                 document.removeEventListener('mouseup', handleMouseUp);
             }
        }

        toggleMoveBtn.addEventListener('click', () => {
             isMoveMode = !isMoveMode;
             if (isMoveMode) {
                 document.body.classList.add('move-mode-active');
                 toggleMoveBtn.innerHTML = '<i class="fa-solid fa-check"></i> Freeform Mode: ON';
                 toggleMoveBtn.style.background = 'rgba(0, 255, 0, 0.2)';
                 
                 document.querySelectorAll('[contenteditable]').forEach(el => el.removeAttribute('contenteditable'));
                 document.querySelectorAll(moveTargets).forEach(el => {
                     el.addEventListener('mousedown', handleMouseDown);
                 });
             } else {
                 document.body.classList.remove('move-mode-active');
                 toggleMoveBtn.innerHTML = '<i class="fa-solid fa-arrows-up-down-left-right"></i> Freeform Mode: OFF';
                 toggleMoveBtn.style.background = 'rgba(255, 165, 0, 0.2)';
                 
                 document.querySelectorAll(moveTargets).forEach(el => {
                     el.classList.remove('selected-block');
                     el.removeEventListener('mousedown', handleMouseDown);
                 });
                 selectedBlock = null;
                 
                 // Restore WYSIWYG capabilities
                 document.querySelectorAll('.slide-title, .main-title, .subtitle, .glass-panel, .diagram-slot').forEach(el => el.setAttribute('contenteditable', 'true'));
             }
        });

        document.addEventListener('keydown', (e) => {
             if (isMoveMode && (e.key === 'Delete' || e.key === 'Backspace') && selectedBlock) {
                 selectedBlock.remove();
                 selectedBlock = null;
             }
        });

        function forceExitMoveMode() { if (isMoveMode) toggleMoveBtn.click(); }

        document.getElementById('add-slide-btn').addEventListener('click', () => {
            forceExitMoveMode();
            const newSlide = document.createElement('section');
            newSlide.className = 'slide';
            newSlide.id = 'slide-' + (slides.length + 1);
            newSlide.innerHTML = `
                <div class="slide-background abstract-bg"></div>
                <div class="slide-content center-align">
                    <h2 class="slide-title" contenteditable="true">New Slide</h2>
                    <div class="glass-panel" style="max-width: 900px; width: 100%;">
                        <p contenteditable="true">Click here to edit your new content...</p>
                        <div class="diagram-slot">
                            <i class="fa-solid fa-image" style="margin-right: 10px;"></i> [Insert Media]
                        </div>
                    </div>
                </div>
            `;
            document.querySelector('.controls').insertAdjacentElement('beforebegin', newSlide);
            saveToLocalTemp(); 
            initPresentation(); 
            goToSlide(slides.length - 1); 
        });

        document.getElementById('delete-slide-btn').addEventListener('click', () => {
             forceExitMoveMode();
             if (slides.length <= 1) return alert('Cannot delete the last slide.');
             slides[currentSlide].remove();
             saveToLocalTemp();
             initPresentation();
        });

        document.getElementById('move-left-btn').addEventListener('click', () => {
            forceExitMoveMode();
            if (currentSlide === 0) return alert('Already the first slide.');
            const parent = slides[currentSlide].parentNode;
            parent.insertBefore(slides[currentSlide], slides[currentSlide - 1]);
            saveToLocalTemp();
            initPresentation();
            goToSlide(currentSlide - 1);
        });

        document.getElementById('move-right-btn').addEventListener('click', () => {
            forceExitMoveMode();
            if (currentSlide >= slides.length - 1) return alert('Already the last slide.');
            const parent = slides[currentSlide].parentNode;
            parent.insertBefore(slides[currentSlide + 1], slides[currentSlide]);
            saveToLocalTemp();
            initPresentation();
            goToSlide(currentSlide + 1);
        });

        document.getElementById('add-text-btn').addEventListener('click', () => {
            forceExitMoveMode();
            const panel = slides[currentSlide].querySelector('.glass-panel');
            if (!panel) return alert("No glass panel found on this slide to add text.");
            
            const newParagraph = document.createElement('p');
            newParagraph.setAttribute('contenteditable', 'true');
            newParagraph.style.fontSize = '1.2rem';
            newParagraph.style.lineHeight = '1.8';
            newParagraph.style.marginBottom = '1.5rem';
            newParagraph.innerText = "New paragraph content... (Hit Backspace when empty to delete completely)";
            
            newParagraph.addEventListener('keydown', function(e) {
                if (e.key === 'Backspace' && this.innerText.trim() === '') {
                    e.preventDefault();
                    this.remove();
                }
            });

            const slot = panel.querySelector('.diagram-slot');
            if (slot) panel.insertBefore(newParagraph, slot);
            else panel.appendChild(newParagraph);
        });

        function selectAndCompressLocalImage(callback) {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/*';
            input.onchange = e => {
                const file = e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = function(event) {
                    const img = new Image();
                    img.onload = function() {
                        let canvas = document.createElement('canvas');
                        let ctx = canvas.getContext('2d');
                        let maxW = 1200; let maxH = 1200;
                        let width = img.width; let height = img.height;
                        if (width > height && width > maxW) { height *= maxW / width; width = maxW; }
                        else if (height > maxH) { width *= maxH / height; height = maxH; }
                        canvas.width = width; canvas.height = height;
                        ctx.drawImage(img, 0, 0, width, height);
                        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.8);
                        callback(compressedBase64);
                    };
                    img.src = event.target.result;
                };
                reader.readAsDataURL(file);
            };
            input.click();
        }

        document.getElementById('change-bg-btn').addEventListener('click', () => {
             if (confirm("Click 'OK' to upload an image from your PC, or 'Cancel' to type a URL/Link.")) {
                  selectAndCompressLocalImage(base64 => {
                       const bgDiv = slides[currentSlide].querySelector('.slide-background');
                       if (bgDiv) bgDiv.style.backgroundImage = `url('${base64}')`;
                  });
             } else {
                  const url = prompt('Enter new image URL (e.g., assets/bg1.png or https://...):');
                  if (url) {
                       const bgDiv = slides[currentSlide].querySelector('.slide-background');
                       if (bgDiv) bgDiv.style.backgroundImage = `url('${url}')`;
                  }
             }
        });

        document.getElementById('add-media-btn').addEventListener('click', () => {
             const slot = slides[currentSlide].querySelector('.diagram-slot');
             if (!slot) return alert("No diagram slot (.diagram-slot) found on this slide.");

             if (confirm("Click 'OK' to upload an image from your PC, or 'Cancel' to embed a URL/Iframe.")) {
                  selectAndCompressLocalImage(base64 => {
                       slot.innerHTML = `<img src="${base64}" style="max-width:100%; max-height:400px; border-radius:8px;" />`;
                       slot.style.border = 'none';
                       slot.style.background = 'transparent';
                  });
             } else {
                  const mediaHtml = prompt('Enter Image URL or Iframe embed code:');
                  if (mediaHtml) {
                       if (mediaHtml.startsWith('http') || mediaHtml.startsWith('assets')) {
                           slot.innerHTML = `<img src="${mediaHtml}" style="max-width:100%; max-height:400px; border-radius:8px;" />`;
                           slot.style.border = 'none';
                           slot.style.background = 'transparent';
                       } else {
                           slot.innerHTML = mediaHtml; 
                           slot.style.border = 'none';
                           slot.style.background = 'transparent';
                       }
                  }
             }
        });

        document.getElementById('save-presentation-btn').addEventListener('click', () => {
             saveToLocalTemp();
             alert('Success! Content saved. Viewers will now see this exact version.');
        });

        document.getElementById('reset-presentation-btn').addEventListener('click', () => {
             if(confirm("Are you sure you want to RESET? This will visibly delete all your saved changes and restore the Original Code!")) {
                 localStorage.removeItem('savedSlidesHTML');
                 location.reload();
             }
        });
    }

    function saveToLocalTemp() {
        const currentSlides = document.querySelectorAll('.slide');
        
        // Strip active classes
        currentSlides.forEach(s => s.classList.remove('active'));
        if(currentSlides.length > 0) currentSlides[0].classList.add('active'); 
        
        // Strip contenteditable so viewers don't see it via localstorage
        currentSlides.forEach(slide => {
             slide.querySelectorAll('[contenteditable]').forEach(el => el.removeAttribute('contenteditable'));
        });

        let htmlToSave = '';
        currentSlides.forEach(s => htmlToSave += s.outerHTML);
        localStorage.setItem('savedSlidesHTML', htmlToSave);

        // Put contenteditable back for active admin
        if(document.body.classList.contains('role-admin')) {
             currentSlides.forEach(slide => {
                 slide.querySelectorAll('.slide-title, .main-title, .subtitle, .glass-panel, .diagram-slot').forEach(el => {
                     el.setAttribute('contenteditable', 'true');
                 });
             });
        }
    }
});
