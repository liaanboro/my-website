document.addEventListener('DOMContentLoaded', () => {
    // --- Global State Management ---
    const state = {
        cartCount: parseInt(localStorage.getItem('fuse1_cartCount')) || 0,
        currentTrack: JSON.parse(localStorage.getItem('fuse1_currentTrack')) || null,
        volume: parseFloat(localStorage.getItem('fuse1_volume')) || 0.7
    };

    // --- DOM Elements (Safe Selection) ---
    const elements = {
        cartBadge: document.querySelector('.cart-badge'),
        mobileToggle: document.querySelector('.mobile-toggle'),
        navMenu: document.querySelector('.nav-menu'),
        navActions: document.querySelector('.nav-actions'),
        globalAudio: new Audio(),
        playButtons: document.querySelectorAll('.play-btn'),
        mainPlayBtn: document.querySelector('.play-pause-main'),
        progressBar: document.querySelector('.progress-bar-bg'),
        progressFill: document.querySelector('.progress-bar-fill'),
        currentTimeEl: document.querySelector('.time.current'),
        totalTimeEl: document.querySelector('.time.total'),
        volumeSlider: document.querySelector('.player-volume input'),
        playerTitle: document.getElementById('player-title'),
        playerArtist: document.getElementById('player-artist'),
        playerArt: document.getElementById('player-art'),
        addBtns: document.querySelectorAll('.btn-add')
    };

    // --- Initialization ---
    initApp();

    function initApp() {
        updateCartUI();
        initPlayer();
        initNavigation();
        initCartInteractions();
        initCartPage();
        initShopPage();
        initAccountPage();
    }

    // --- Account Page Logic ---
    function initAccountPage() {
        const authTabs = document.querySelectorAll('.auth-tab');
        const authForms = document.querySelectorAll('.auth-form');

        if (authTabs.length > 0) {
            authTabs.forEach(tab => {
                tab.addEventListener('click', () => {
                    // Remove active class from all
                    authTabs.forEach(t => t.classList.remove('active'));
                    authForms.forEach(f => f.classList.remove('active'));

                    // Add active to clicked
                    tab.classList.add('active');
                    const targetId = tab.getAttribute('data-tab');
                    document.getElementById(targetId).classList.add('active');
                });
            });
        }
    }

    // --- Shop Page Logic ---
    function initShopPage() {
        // Simple client-side filtering for demo purposes
        const filterCheckboxes = document.querySelectorAll('.filter-list input[type="checkbox"]');
        const products = document.querySelectorAll('.product-card');
        const searchInput = document.querySelector('.search-box input');
        const priceRange = document.querySelector('.price-range input');

        if (filterCheckboxes.length > 0) {
            // Filter Change Event
            const handleFilter = () => {
                const activeFilters = Array.from(filterCheckboxes)
                    .filter(cb => cb.checked)
                    .map(cb => cb.value.toLowerCase());

                const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';

                products.forEach(card => {
                    const genre = card.querySelector('.genre') ? card.querySelector('.genre').innerText.toLowerCase() : '';
                    const title = card.querySelector('h3').innerText.toLowerCase();

                    const matchesFilter = activeFilters.length === 0 || activeFilters.includes(genre);
                    const matchesSearch = title.includes(searchTerm);

                    if (matchesFilter && matchesSearch) {
                        card.style.display = 'block';
                        card.style.animation = 'fadeIn 0.5s ease';
                    } else {
                        card.style.display = 'none';
                    }
                });
            };

            filterCheckboxes.forEach(cb => cb.addEventListener('change', handleFilter));
            if (searchInput) searchInput.addEventListener('input', handleFilter);
            if (priceRange) priceRange.addEventListener('input', (e) => {
                // Just update label for demo
                const label = document.querySelector('.range-labels span:last-child');
                if (label) label.innerText = `$${e.target.value}`;
            });
        }
    }

    // --- Cart Page Specific Logic ---
    function initCartPage() {
        if (window.location.pathname.includes('cart.html')) {
            const cartContainer = document.querySelector('.cart-container');

            // Empty State Check
            if (state.cartCount === 0 && cartContainer) {
                showEmptyCart(cartContainer);
            }

            // Remove Buttons
            document.querySelectorAll('.cart-remove').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const item = e.target.closest('.cart-item');
                    item.style.opacity = '0';
                    setTimeout(() => {
                        item.remove();
                        state.cartCount = Math.max(0, state.cartCount - 1);
                        localStorage.setItem('fuse1_cartCount', state.cartCount);
                        updateCartUI();

                        // Check if empty after removal
                        if (state.cartCount === 0 && cartContainer) {
                            showEmptyCart(cartContainer);
                        }
                    }, 300);
                });
            });
        }
    }

    function showEmptyCart(container) {
        container.innerHTML = `
            <div style="text-align:center; padding: 4rem; width: 100%;">
                <i class="fa-solid fa-cart-shopping" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
                <h2>Your cart is empty</h2>
                <p style="color:var(--text-muted); margin-top:1rem;">Go add some sounds!</p>
                <a href="shop.html" class="btn btn-primary" style="margin-top:2rem; display:inline-block;">Browse Shop</a>
            </div>
        `;
    }

    // --- Navigation Logic ---
    function initNavigation() {
        // Active Link Highlighting
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        document.querySelectorAll('.nav-menu a').forEach(link => {
            const href = link.getAttribute('href');
            if (href === currentPage || (currentPage === '' && href === 'index.html')) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        // Mobile Menu
        if (elements.mobileToggle && elements.navMenu) {
            elements.mobileToggle.addEventListener('click', () => {
                elements.navMenu.classList.toggle('active');
                if (elements.navActions) elements.navActions.classList.toggle('active');

                // Animate icon (optional simple toggle)
                const icon = elements.mobileToggle.querySelector('i');
                if (elements.navMenu.classList.contains('active')) {
                    icon.classList.remove('fa-bars');
                    icon.classList.add('fa-times');
                } else {
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            });
        }
    }

    // --- Cart Logic ---
    function updateCartUI() {
        if (elements.cartBadge) {
            elements.cartBadge.innerText = state.cartCount;
            // Hide badge if 0
            elements.cartBadge.style.display = state.cartCount > 0 ? 'flex' : 'none';
        }
    }

    function initCartInteractions() {
        elements.addBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault(); // Prevent navigation if it's a link

                state.cartCount++;
                localStorage.setItem('fuse1_cartCount', state.cartCount);
                updateCartUI();

                // Button Feedback
                const originalText = btn.innerHTML;
                btn.innerHTML = '<i class="fas fa-check"></i> Added';
                btn.style.background = '#fff';
                btn.style.color = '#000';

                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.style.background = '';
                    btn.style.color = '';
                }, 1500);
            });
        });
    }

    // --- Audio Player Logic ---
    function initPlayer() {
        // Restore volume
        elements.globalAudio.volume = state.volume;
        if (elements.volumeSlider) {
            elements.volumeSlider.value = state.volume * 100;
        }

        // Restore Track (Paused)
        if (state.currentTrack) {
            loadTrack(state.currentTrack, false);
        }

        // Event Listeners
        if (elements.mainPlayBtn) {
            elements.mainPlayBtn.addEventListener('click', togglePlay);
        }

        if (elements.progressBar) {
            elements.progressBar.addEventListener('click', seek);
        }

        if (elements.volumeSlider) {
            elements.volumeSlider.addEventListener('input', updateVolume);
        }

        elements.globalAudio.addEventListener('timeupdate', updateProgress);
        elements.globalAudio.addEventListener('ended', () => {
            isPlaying = false;
            updatePlayIcons();
        });

        // Track Cards Play Buttons
        elements.playButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent card click if any
                const card = e.target.closest('.product-card') || e.target.closest('.track-item'); // Support different layouts
                if (!card) return;

                const title = card.querySelector('h3') ? card.querySelector('h3').innerText : 'Unknown Track';
                const artist = "FUSE1";
                const imgEl = card.querySelector('img');
                const artSrc = imgEl ? imgEl.src : 'assets/placeholder.jpg'; // Fallback

                // Get track URL from data attribute or alt text mapping (using alt for demo as before)
                // Ideally use data-track-url
                let trackKey = imgEl ? imgEl.alt : '';

                // Demo Tracks Map
                const tracks = {
                    'Eternity': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
                    'Inferno': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
                    'Zen': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
                    'Nebula': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
                    'Free Kicks': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
                    'Free FX': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
                    'Free Melodies': 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3'
                };

                const url = tracks[trackKey] || tracks['Eternity']; // Default fallback

                const trackData = { url, title, artist, artSrc };

                if (state.currentTrack && state.currentTrack.url === url) {
                    togglePlay();
                } else {
                    loadTrack(trackData, true);
                }
            });
        });
    }

    let isPlaying = false;

    function loadTrack(trackData, autoPlay = false) {
        state.currentTrack = trackData;
        localStorage.setItem('fuse1_currentTrack', JSON.stringify(trackData));

        elements.globalAudio.src = trackData.url;

        // Update UI
        if (elements.playerTitle) elements.playerTitle.innerText = trackData.title;
        if (elements.playerArtist) elements.playerArtist.innerText = trackData.artist;
        if (elements.playerArt) elements.playerArt.src = trackData.artSrc;

        if (autoPlay) {
            playTrack();
        } else {
            // Just update UI state
            isPlaying = false;
            updatePlayIcons();
        }
    }

    function playTrack() {
        elements.globalAudio.play().then(() => {
            isPlaying = true;
            updatePlayIcons();
        }).catch(err => console.log("Audio play failed (interaction needed):", err));
    }

    function pauseTrack() {
        elements.globalAudio.pause();
        isPlaying = false;
        updatePlayIcons();
    }

    function togglePlay() {
        if (isPlaying) {
            pauseTrack();
        } else {
            if (!state.currentTrack) {
                // Play default if nothing loaded
                const defaultTrack = {
                    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
                    title: 'Eternity',
                    artist: 'FUSE1',
                    artSrc: 'https://via.placeholder.com/50'
                };
                loadTrack(defaultTrack, true);
            } else {
                playTrack();
            }
        }
    }

    function updatePlayIcons() {
        if (!elements.mainPlayBtn) return;
        const icon = elements.mainPlayBtn.querySelector('i');
        if (isPlaying) {
            icon.classList.remove('fa-play');
            icon.classList.add('fa-pause');
        } else {
            icon.classList.remove('fa-pause');
            icon.classList.add('fa-play');
        }
    }

    function updateProgress() {
        if (!elements.progressFill || !elements.currentTimeEl) return;

        const { currentTime, duration } = elements.globalAudio;
        if (isNaN(duration)) return;

        const percent = (currentTime / duration) * 100;
        elements.progressFill.style.width = `${percent}%`;
        elements.currentTimeEl.innerText = formatTime(currentTime);
        elements.totalTimeEl.innerText = formatTime(duration);
    }

    function seek(e) {
        if (!elements.progressBar) return;
        const width = elements.progressBar.clientWidth;
        const clickX = e.offsetX;
        const duration = elements.globalAudio.duration;
        if (duration) {
            elements.globalAudio.currentTime = (clickX / width) * duration;
        }
    }

    function updateVolume(e) {
        const val = e.target.value / 100;
        elements.globalAudio.volume = val;
        state.volume = val;
        localStorage.setItem('fuse1_volume', val);
    }

    function formatTime(seconds) {
        const min = Math.floor(seconds / 60);
        const sec = Math.floor(seconds % 60);
        return `${min}:${sec < 10 ? '0' + sec : sec}`;
    }
});
