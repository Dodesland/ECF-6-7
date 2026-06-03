/**
 * iFruit Phone & Eyefind Browser Logic — GTA V Style
 */

// --- STATE MANAGEMENT ---
const state = {
    token: localStorage.getItem('jwt_token') || null,
    currentUser: null,
    cars: [],
    historyStack: ['viewLockscreen'],
    currentView: 'viewLockscreen',
    searchQuery: '',
    trashMode: false
};

// --- API CONFIGURATION ---
const API_URL = window.location.origin;

// --- DOM ELEMENTS ---
const elements = {
    phoneScreen: document.getElementById('phoneScreen'),
    statusBarTime: document.getElementById('statusBarTime'),
    lockScreenTime: document.getElementById('lockScreenTime'),
    lockScreenDate: document.getElementById('lockScreenDate'),
    batteryPercent: document.getElementById('batteryPercent'),
    batteryLevel: document.getElementById('batteryLevel'),
    
    // Views
    viewLockscreen: document.getElementById('viewLockscreen'),
    viewAuth: document.getElementById('viewAuth'),
    viewEyefindHome: document.getElementById('viewEyefindHome'),
    viewCarPortal: document.getElementById('viewCarPortal'),
    viewCarForm: document.getElementById('viewCarForm'),
    
    // Lock / Auth
    btnShowAuth: document.getElementById('btnShowAuth'),
    btnAuthToLock: document.getElementById('btnAuthToLock'),
    authToast: document.getElementById('authToast'),
    tabLoginBtn: document.getElementById('tabLoginBtn'),
    tabRegisterBtn: document.getElementById('tabRegisterBtn'),
    loginForm: document.getElementById('loginForm'),
    registerForm: document.getElementById('registerForm'),
    
    // Eyefind / Portal
    lnkToCarPortal: document.getElementById('lnkToCarPortal'),
    btnCarPortalToEyefind: document.getElementById('btnCarPortalToEyefind'),
    btnLogOut: document.getElementById('btnLogOut'),
    carSearchInput: document.getElementById('carSearchInput'),
    btnSearchClear: document.getElementById('btnSearchClear'),
    btnAddCar: document.getElementById('btnAddCar'),
    carsContainer: document.getElementById('carsContainer'),
    carsList: document.getElementById('carsList'),
    portalLoader: document.getElementById('portalLoader'),
    
    // Trash elements
    btnShowTrash: document.getElementById('btnShowTrash'),
    trashBannerInfo: document.getElementById('trashBannerInfo'),
    btnExitTrash: document.getElementById('btnExitTrash'),
    
    // Form & Tabs
    formTitle: document.getElementById('formTitle'),
    formToast: document.getElementById('formToast'),
    carSubmitForm: document.getElementById('carSubmitForm'),
    formCarId: document.getElementById('formCarId'),
    carName: document.getElementById('carName'),
    carBrand: document.getElementById('carBrand'),
    carPrice: document.getElementById('carPrice'),
    carSpeed: document.getElementById('carSpeed'),
    carImage: document.getElementById('carImage'),
    btnFormCancel: document.getElementById('btnFormCancel'),
    btnFormToPortal: document.getElementById('btnFormToPortal'),
    
    tabFormCustom: document.getElementById('tabFormCustom'),
    tabFormCatalog: document.getElementById('tabFormCatalog'),
    catalogPresets: document.getElementById('catalogPresets'),
    presetsGrid: document.getElementById('presetsGrid'),
    
    // Phone Buttons
    phoneBackBtn: document.getElementById('phoneBackBtn'),
    phoneHomeBtn: document.getElementById('phoneHomeBtn'),
    phoneLockBtn: document.getElementById('phoneLockBtn'),
    desktopUserWidget: document.getElementById('desktopUserWidget')
};

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    // Start Clock
    initClock();
    
    // Start Battery Randomizer
    initBattery();
    
    // Check Auth State
    checkAuthentication();

    // Event Listeners
    setupEventListeners();
    
    // Load initial cars in background
    loadCars();
});

// --- AUDIO SYNTHESISER (WEB AUDIO API) ---
// Plays retro-realistic phone sounds without loading heavy files
function playPhoneSound(type) {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        const ctx = new AudioContext();
        
        switch (type) {
            case 'click': { // Phone key click
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(1200, ctx.currentTime);
                gain.gain.setValueAtTime(0.05, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start();
                osc.stop(ctx.currentTime + 0.05);
                break;
            }
            case 'success': { // Action success chime
                const now = ctx.currentTime;
                [600, 800, 1000].forEach((freq, idx) => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(freq, now + idx * 0.08);
                    gain.gain.setValueAtTime(0.08, now + idx * 0.08);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.12);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(now + idx * 0.08);
                    osc.stop(now + idx * 0.08 + 0.15);
                });
                break;
            }
            case 'error': { // Double buzz error sound
                const now = ctx.currentTime;
                [150, 150].forEach((freq, idx) => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(freq, now + idx * 0.15);
                    gain.gain.setValueAtTime(0.1, now + idx * 0.15);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.15 + 0.12);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(now + idx * 0.15);
                    osc.stop(now + idx * 0.15 + 0.14);
                });
                // Shake screen
                const wrapper = document.querySelector('.phone-wrapper');
                if (wrapper) {
                    wrapper.classList.add('shake');
                    setTimeout(() => wrapper.classList.remove('shake'), 450);
                }
                break;
            }
            case 'notification': { // Incoming notification sound
                const now = ctx.currentTime;
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(880, now);
                osc.frequency.exponentialRampToValueAtTime(1320, now + 0.15);
                gain.gain.setValueAtTime(0.07, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start();
                osc.stop(now + 0.3);
                break;
            }
        }
    } catch (e) {
        console.warn('Audio synthesis not supported or blocked by browser policy:', e);
    }
}

// --- CLOCK & BATTERY UTILITIES ---
function initClock() {
    const updateTime = () => {
        const now = new Date();
        let hours = now.getHours().toString().padStart(2, '0');
        let minutes = now.getMinutes().toString().padStart(2, '0');
        const timeStr = `${hours}:${minutes}`;
        
        if (elements.statusBarTime) elements.statusBarTime.textContent = timeStr;
        if (elements.lockScreenTime) elements.lockScreenTime.textContent = timeStr;
        
        // Date
        const options = { weekday: 'long', day: 'numeric', month: 'long' };
        const dateStr = now.toLocaleDateString('fr-FR', options);
        // Capitalize first letter
        const formattedDate = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
        if (elements.lockScreenDate) elements.lockScreenDate.textContent = formattedDate;
    };
    updateTime();
    setInterval(updateTime, 1000);
}

function initBattery() {
    let charge = 85;
    const updateBattery = () => {
        // Slowly fluctuate battery for realism
        if (Math.random() > 0.8) {
            charge = Math.max(5, charge - 1);
            if (elements.batteryPercent) elements.batteryPercent.textContent = `${charge}%`;
            if (elements.batteryLevel) elements.batteryLevel.style.width = `${charge}%`;
            
            // Turn battery red if low
            if (charge <= 20) {
                elements.batteryLevel.style.backgroundColor = 'var(--eyefind-red)';
            }
        }
    };
    setInterval(updateBattery, 10000);
}

// --- ROUTING / NAVIGATION ---
function navigateTo(viewId) {
    if (state.currentView === viewId) return;
    
    playPhoneSound('click');
    
    // Hide current
    const currentViewEl = document.getElementById(state.currentView);
    if (currentViewEl) currentViewEl.classList.remove('active');
    
    // Show new
    const newViewEl = document.getElementById(viewId);
    if (newViewEl) newViewEl.classList.add('active');
    
    // Update stack if not clicking back
    if (state.historyStack[state.historyStack.length - 1] !== viewId) {
        state.historyStack.push(viewId);
    }
    
    state.currentView = viewId;
    
    // Hide lock screen features if browsing
    if (viewId === 'viewLockscreen') {
        state.historyStack = ['viewLockscreen'];
    }
}

function navigateBack() {
    if (state.historyStack.length <= 1) return;
    
    playPhoneSound('click');
    
    // Pop current
    const currentViewId = state.historyStack.pop();
    const currentViewEl = document.getElementById(currentViewId);
    if (currentViewEl) currentViewEl.classList.remove('active');
    
    // Get target
    const targetViewId = state.historyStack[state.historyStack.length - 1];
    const targetViewEl = document.getElementById(targetViewId);
    if (targetViewEl) targetViewEl.classList.add('active');
    
    state.currentView = targetViewId;
}

// --- AUTHENTICATION ACTIONS ---
function checkAuthentication() {
    if (state.token) {
        try {
            // Safe decode JWT token payload locally
            const payloadBase64 = state.token.split('.')[1];
            const decodedPayload = JSON.parse(atob(payloadBase64));
            
            // Check expiry
            const isExpired = decodedPayload.exp && (decodedPayload.exp * 1000 < Date.now());
            if (isExpired) {
                console.warn("JWT Expired");
                logOut();
                return;
            }
            
            state.currentUser = decodedPayload;
            
            // Update UI widgets
            if (elements.btnAddCar) elements.btnAddCar.style.display = 'block';
            if (elements.btnLogOut) elements.btnLogOut.style.display = 'flex';
            if (elements.btnShowTrash) elements.btnShowTrash.style.display = 'flex';
            
            // Desktop Widget
            elements.desktopUserWidget.innerHTML = `
                <span class="status-indicator online"></span>
                <span class="status-text">Joueur : <strong>${state.currentUser.username}</strong></span>
            `;
            
            // Trigger logged-in layout transition (panel disappears, phone centers)
            document.querySelector('.web-layout').classList.add('logged-in');
            
            // Enable admin action indicators
            document.querySelectorAll('.car-admin-actions').forEach(el => {
                el.style.display = 'flex';
            });
            
        } catch (e) {
            console.error('Error decoding token', e);
            logOut();
        }
    } else {
        logOutUI();
    }
}

function logOut() {
    localStorage.removeItem('jwt_token');
    state.token = null;
    state.currentUser = null;
    state.trashMode = false;
    if (elements.trashBannerInfo) elements.trashBannerInfo.style.display = 'none';
    logOutUI();
    playPhoneSound('notification');
}

function logOutUI() {
    if (elements.btnAddCar) elements.btnAddCar.style.display = 'none';
    if (elements.btnLogOut) elements.btnLogOut.style.display = 'none';
    if (elements.btnShowTrash) elements.btnShowTrash.style.display = 'none';
    
    elements.desktopUserWidget.innerHTML = `
        <span class="status-indicator offline"></span>
        <span class="status-text">Déconnecté (Visiteur)</span>
    `;
    
    // Restore layout transition (panel slides back in)
    document.querySelector('.web-layout').classList.remove('logged-in');
    
    // Hide admin action indicators
    document.querySelectorAll('.car-admin-actions').forEach(el => {
        el.style.display = 'none';
    });
}

function showToast(element, message, type = 'error') {
    element.textContent = message;
    element.className = `phone-toast ${type}`;
    element.style.display = 'block';
    
    if (type === 'error') {
        playPhoneSound('error');
    } else {
        playPhoneSound('success');
    }
    
    setTimeout(() => {
        element.style.display = 'none';
    }, 4000);
}

// --- EVENT LISTENERS SETUP ---
function setupEventListeners() {
    // Unlock Click
    elements.btnShowAuth.addEventListener('click', () => {
        if (state.token) {
            navigateTo('viewEyefindHome');
        } else {
            navigateTo('viewAuth');
        }
    });
    
    // Back from Auth
    elements.btnAuthToLock.addEventListener('click', () => {
        navigateTo('viewLockscreen');
    });
    
    // Auth Tabs Toggle
    elements.tabLoginBtn.addEventListener('click', () => {
        elements.tabLoginBtn.classList.add('active');
        elements.tabRegisterBtn.classList.remove('active');
        elements.loginForm.classList.add('active');
        elements.registerForm.classList.remove('active');
        playPhoneSound('click');
    });
    
    elements.tabRegisterBtn.addEventListener('click', () => {
        elements.tabRegisterBtn.classList.add('active');
        elements.tabLoginBtn.classList.remove('active');
        elements.registerForm.classList.add('active');
        elements.loginForm.classList.remove('active');
        playPhoneSound('click');
    });
    
    // Forms Submit
    elements.loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('loginUser').value.trim();
        const password = document.getElementById('loginPass').value;
        
        try {
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Échec de la connexion');
            }
            
            // Success
            localStorage.setItem('jwt_token', data.token);
            state.token = data.token;
            checkAuthentication();
            
            // Clean Form
            elements.loginForm.reset();
            
            // Redirect
            showToast(elements.authToast, 'Connexion réussie !', 'success');
            setTimeout(() => {
                navigateTo('viewEyefindHome');
            }, 1000);
            
        } catch (err) {
            showToast(elements.authToast, err.message);
        }
    });
    
    elements.registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('registerUser').value.trim();
        const password = document.getElementById('registerPass').value;
        
        try {
            const response = await fetch(`${API_URL}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || "Échec de l'inscription");
            }
            
            // Success
            showToast(elements.authToast, 'Compte joueur créé ! Connectez-vous.', 'success');
            
            // Auto switch to login tab
            elements.registerForm.reset();
            setTimeout(() => {
                elements.tabLoginBtn.click();
            }, 1500);
            
        } catch (err) {
            showToast(elements.authToast, err.message);
        }
    });

    // Portal Click Link
    elements.lnkToCarPortal.addEventListener('click', () => {
        navigateTo('viewCarPortal');
        loadCars();
    });
    
    // Back from Portal
    elements.btnCarPortalToEyefind.addEventListener('click', () => {
        navigateTo('viewEyefindHome');
    });
    
    // Log out inside portal
    elements.btnLogOut.addEventListener('click', () => {
        logOut();
        navigateTo('viewLockscreen');
    });
    
    // Search Filters
    elements.carSearchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value.toLowerCase().trim();
        if (state.searchQuery.length > 0) {
            elements.btnSearchClear.style.display = 'block';
        } else {
            elements.btnSearchClear.style.display = 'none';
        }
        renderCars();
    });
    
    elements.btnSearchClear.addEventListener('click', () => {
        elements.carSearchInput.value = '';
        state.searchQuery = '';
        elements.btnSearchClear.style.display = 'none';
        renderCars();
        playPhoneSound('click');
    });
    
    // Show trash bin in portal
    elements.btnShowTrash.addEventListener('click', () => {
        state.trashMode = true;
        elements.trashBannerInfo.style.display = 'flex';
        elements.btnAddCar.style.display = 'none';
        elements.btnShowTrash.style.display = 'none';
        loadCars();
        playPhoneSound('click');
    });
    
    // Exit trash bin in portal
    elements.btnExitTrash.addEventListener('click', () => {
        state.trashMode = false;
        elements.trashBannerInfo.style.display = 'none';
        elements.btnAddCar.style.display = 'block';
        elements.btnShowTrash.style.display = 'flex';
        loadCars();
        playPhoneSound('click');
    });

    // Form Tabs Switches
    elements.tabFormCustom.addEventListener('click', () => {
        elements.tabFormCustom.classList.add('active');
        elements.tabFormCatalog.classList.remove('active');
        elements.carSubmitForm.classList.add('active');
        elements.catalogPresets.classList.remove('active');
        playPhoneSound('click');
    });
    
    elements.tabFormCatalog.addEventListener('click', () => {
        elements.tabFormCatalog.classList.add('active');
        elements.tabFormCustom.classList.remove('active');
        elements.catalogPresets.classList.add('active');
        elements.carSubmitForm.classList.remove('active');
        renderPresets();
        playPhoneSound('click');
    });

    // Add Car redirection
    elements.btnAddCar.addEventListener('click', () => {
        if (!state.token) {
            navigateTo('viewAuth');
            return;
        }
        
        // Reset form
        elements.carSubmitForm.reset();
        elements.formCarId.value = '';
        elements.carImage.value = '';
        elements.formTitle.textContent = "Ajouter un véhicule";
        
        // Reset tabs
        elements.tabFormCustom.click();
        
        navigateTo('viewCarForm');
    });
    
    // Cancel Form
    elements.btnFormCancel.addEventListener('click', () => {
        navigateBack();
    });
    
    elements.btnFormToPortal.addEventListener('click', () => {
        navigateBack();
    });
    
    // Submit Car Form (Add / Edit)
    elements.carSubmitForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (!state.token) {
            showToast(elements.formToast, "Session expirée. Veuillez vous reconnecter.");
            return;
        }
        
        const carId = elements.formCarId.value;
        const carData = {
            name: elements.carName.value.trim(),
            brand: elements.carBrand.value.trim(),
            price: parseFloat(elements.carPrice.value),
            speed: parseFloat(elements.carSpeed.value),
            image_url: elements.carImage.value
        };
        
        const isEditing = carId !== '';
        const url = isEditing ? `${API_URL}/cars/${carId}` : `${API_URL}/cars`;
        const method = isEditing ? 'PUT' : 'POST';
        
        try {
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${state.token}`
                },
                body: JSON.stringify(carData)
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || "Erreur de traitement du véhicule");
            }
            
            // Reload & Redirect
            showToast(elements.formToast, isEditing ? 'Véhicule modifié !' : 'Véhicule ajouté !', 'success');
            
            await loadCars();
            
            setTimeout(() => {
                navigateTo('viewCarPortal');
            }, 1000);
            
        } catch (err) {
            showToast(elements.formToast, err.message);
        }
    });

    // Hardware Bottom Phone Buttons
    elements.phoneBackBtn.addEventListener('click', () => {
        navigateBack();
    });
    
    elements.phoneHomeBtn.addEventListener('click', () => {
        if (state.currentView !== 'viewLockscreen') {
            if (state.token) {
                navigateTo('viewEyefindHome');
            } else {
                navigateTo('viewLockscreen');
            }
        }
    });
    
    elements.phoneLockBtn.addEventListener('click', () => {
        navigateTo('viewLockscreen');
    });
}

// --- CARS DATA FETCHING & RENDERING ---
async function loadCars() {
    if (elements.portalLoader) elements.portalLoader.style.display = 'flex';
    if (elements.carsList) elements.carsList.style.display = 'none';
    
    try {
        const url = state.trashMode ? `${API_URL}/cars/trash` : `${API_URL}/cars`;
        const headers = {};
        if (state.trashMode && state.token) {
            headers['Authorization'] = `Bearer ${state.token}`;
        }
        
        const response = await fetch(url, { headers });
        if (!response.ok) throw new Error("Impossible de charger les voitures");
        
        const carsData = await response.json();
        
        // Fetch votes for each car parallel
        const fetchVotesPromises = carsData.map(async (car) => {
            try {
                const voteRes = await fetch(`${API_URL}/cars/${car.id}/votes`);
                if (voteRes.ok) {
                    const voteData = await voteRes.json();
                    return { ...car, votes: voteData.votes || 0 };
                }
            } catch (e) {
                console.warn(`Failed fetching votes for car ${car.id}`, e);
            }
            return { ...car, votes: 0 };
        });
        
        state.cars = await Promise.all(fetchVotesPromises);
        renderCars();
        
    } catch (e) {
        console.error(e);
        if (elements.carsList) {
            elements.carsList.innerHTML = `
                <div class="cars-empty-state">
                    <p style="color: var(--eyefind-red)">Erreur de chargement des voitures.</p>
                </div>
            `;
            elements.carsList.style.display = 'block';
        }
    } finally {
        if (elements.portalLoader) elements.portalLoader.style.display = 'none';
        if (elements.carsList) elements.carsList.style.display = 'block';
    }
}

// Generates high quality stylized vector graphics for supercar cards so it is beautiful
function getCarSVG(brand, name) {
    const combined = `${brand} ${name}`.toLowerCase();
    
    // Choose a color theme based on name
    let primaryColor = 'var(--gta-orange)';
    let secondaryColor = 'hsl(207, 90%, 43%)';
    
    if (combined.includes('grotti') || combined.includes('cheetah') || combined.includes('turismo')) {
        primaryColor = 'hsl(355, 84%, 48%)'; // Ferrari Red
        secondaryColor = 'hsl(0, 0%, 15%)';
    } else if (combined.includes('pegassi') || combined.includes('zentorno') || combined.includes('infernus')) {
        primaryColor = 'hsl(100, 75%, 45%)'; // Lambo Green
        secondaryColor = 'hsl(40, 100%, 50%)';
    } else if (combined.includes('karin') || combined.includes('sultan')) {
        primaryColor = 'hsl(200, 80%, 50%)'; // Subaru Blue
        secondaryColor = 'hsl(48, 100%, 50%)';
    } else if (combined.includes('vapid') || combined.includes('bullet')) {
        primaryColor = 'hsl(215, 90%, 50%)'; // Ford Blue
        secondaryColor = 'hsl(0, 0%, 95%)';
    }
    
    return `
    <svg viewBox="0 0 200 100" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="roadGrad" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stop-color="hsl(0,0%,8%)"/>
                <stop offset="100%" stop-color="hsl(0,0%,20%)"/>
            </linearGradient>
            <linearGradient id="carGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="${primaryColor}"/>
                <stop offset="100%" stop-color="${secondaryColor}"/>
            </linearGradient>
            <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
        </defs>
        
        <!-- Background grid/racing lines -->
        <rect width="200" height="100" fill="url(#roadGrad)" />
        <line x1="0" y1="75" x2="200" y2="75" stroke="hsla(0,0%,100%,0.08)" stroke-width="2" />
        <line x1="0" y1="85" x2="200" y2="85" stroke="hsla(0,0%,100%,0.04)" stroke-dasharray="5 5" />
        
        <!-- Ground Underglow Neon -->
        <ellipse cx="100" cy="74" rx="55" ry="4" fill="${primaryColor}" opacity="0.6" filter="url(#neonGlow)" />
        
        <!-- Stylized Supercar Silhouette -->
        <path d="M 35 72 
                 L 45 72
                 C 50 68, 55 68, 62 65
                 C 72 61, 85 52, 100 52 
                 C 115 52, 125 58, 142 61
                 C 152 63, 160 67, 165 72
                 L 170 72
                 C 174 72, 175 75, 172 75
                 L 165 75
                 C 165 71, 155 71, 152 75
                 L 85 75
                 C 85 71, 75 71, 72 75
                 L 35 75
                 C 31 75, 31 72, 35 72 Z" 
              fill="url(#carGrad)" />
              
        <!-- Windshield/Windows shadow -->
        <path d="M 85 54 
                 C 90 54, 98 54, 105 54
                 C 115 54, 122 57, 128 61
                 L 80 61 
                 C 80 57, 82 54, 85 54 Z" 
              fill="hsla(0,0%,0%,0.65)" />
              
        <!-- Neon glowing headlight/taillight -->
        <circle cx="36" cy="72.5" r="1.5" fill="white" filter="url(#neonGlow)" />
        <path d="M 166 71.5 L 168 71.5" stroke="red" stroke-width="1.5" filter="url(#neonGlow)" />
        
        <!-- Wheels -->
        <circle cx="78.5" cy="75" r="7.5" fill="hsl(0,0%,12%)" stroke="hsla(0,0%,100%,0.2)" stroke-width="1.5" />
        <circle cx="78.5" cy="75" r="4" fill="hsl(0,0%,35%)" />
        <circle cx="158.5" cy="75" r="7.5" fill="hsl(0,0%,12%)" stroke="hsla(0,0%,100%,0.2)" stroke-width="1.5" />
        <circle cx="158.5" cy="75" r="4" fill="hsl(0,0%,35%)" />
    </svg>
    `;
}

function renderCars() {
    if (!elements.carsList) return;
    
    // Filter
    const filteredCars = state.cars.filter(car => {
        return car.name.toLowerCase().includes(state.searchQuery) ||
               car.brand.toLowerCase().includes(state.searchQuery);
    });
    
    if (filteredCars.length === 0) {
        elements.carsList.innerHTML = `
            <div class="cars-empty-state">
                <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="8" y1="12" x2="16" y2="12"></line>
                </svg>
                <p>Aucun bolide trouvé pour "${state.searchQuery}".</p>
            </div>
        `;
        return;
    }
    
    elements.carsList.innerHTML = filteredCars.map(car => {
        // Format price to GTA Style currency ($1,250,000)
        const formattedPrice = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0
        }).format(car.price);
        
        // Show administrative buttons only if player is authenticated
        let adminControls = '';
        if (state.token) {
            if (state.trashMode) {
                adminControls = `
                    <div class="car-admin-actions">
                        <div class="admin-mini-btn restore" onclick="restoreCar(${car.id}, event)" title="Restaurer">
                            ♻️
                        </div>
                    </div>
                `;
            } else {
                adminControls = `
                    <div class="car-admin-actions">
                        <div class="admin-mini-btn edit" onclick="editCar(${car.id}, event)" title="Modifier">
                            ✏️
                        </div>
                        <div class="admin-mini-btn delete" onclick="deleteCar(${car.id}, event)" title="Supprimer">
                            🗑️
                        </div>
                    </div>
                `;
            }
        }
        
        const imageTag = car.image_url ? 
            `<img src="${car.image_url}" class="car-image" alt="${car.name}">` : 
            getCarSVG(car.brand, car.name);
            
        const voteRow = state.trashMode ? `
            <div class="car-vote-row">
                <div class="vote-counter" style="opacity: 0.6;">
                    <span class="vote-star">⭐</span>
                    <span class="vote-count-text">
                        <span class="vote-count-num">${car.votes}</span> votes
                    </span>
                </div>
                <span style="font-size: 0.65rem; color: var(--eyefind-red); font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">Supprimée</span>
            </div>
        ` : `
            <div class="car-vote-row">
                <div class="vote-counter">
                    <span class="vote-star">⭐</span>
                    <span class="vote-count-text">
                        <span class="vote-count-num" id="vote-count-${car.id}">${car.votes}</span> votes
                    </span>
                </div>
                <button class="vote-action-btn" onclick="voteForCar(${car.id}, event)">
                    VOTER
                </button>
            </div>
        `;
        
        return `
            <div class="car-card" id="car-card-${car.id}">
                <div class="car-art-container">
                    <span class="car-badge">${car.brand}</span>
                    ${imageTag}
                    ${adminControls}
                </div>
                <div class="car-details">
                    <div class="car-main-info">
                        <div class="car-name-brand">
                            <span class="car-name">${car.name}</span>
                            <span class="car-brand">${car.brand}</span>
                        </div>
                        <div class="car-price">${formattedPrice}</div>
                    </div>
                    
                    <div class="car-stats">
                        <div class="stat-item">
                            <span>Vitesse :</span>
                            <span class="stat-val speed">${car.speed} km/h</span>
                        </div>
                        <div class="stat-item">
                            <span>Classe :</span>
                            <span class="stat-val">Super</span>
                        </div>
                    </div>
                    
                    ${voteRow}
                </div>
            </div>
        `;
    }).join('');
}

// --- CORE ACTIONS: VOTE / EDIT / DELETE ---

window.voteForCar = async function(carId, event) {
    if (event) event.stopPropagation();
    
    if (!state.token) {
        // Play error sound and shake phone
        playPhoneSound('error');
        navigateTo('viewAuth');
        showToast(elements.authToast, "Veuillez d'abord vous connecter pour voter.");
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/cars/${carId}/vote`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${state.token}`
            }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Impossible de voter');
        }
        
        // Success
        playPhoneSound('success');
        
        // Update local count directly
        const countEl = document.getElementById(`vote-count-${carId}`);
        if (countEl) {
            const currentVotes = parseInt(countEl.textContent) || 0;
            countEl.textContent = currentVotes + 1;
            
            // Add a little punch animation to count
            countEl.style.transform = 'scale(1.4)';
            countEl.style.color = 'var(--price-green)';
            setTimeout(() => {
                countEl.style.transform = 'scale(1)';
                countEl.style.color = 'var(--gta-orange)';
            }, 500);
        }
        
        // Update overall state
        const carIndex = state.cars.findIndex(c => c.id === carId);
        if (carIndex !== -1) {
            state.cars[carIndex].votes += 1;
        }
        
    } catch (err) {
        // If they already voted, count will not increase and we notify them
        const wrapper = document.querySelector('.phone-wrapper');
        if (wrapper) {
            wrapper.classList.add('shake');
            setTimeout(() => wrapper.classList.remove('shake'), 450);
        }
        playPhoneSound('error');
        // In-phone notification instead of alert()
        showFloatingToast(err.message);
    }
};

window.editCar = function(carId, event) {
    if (event) event.stopPropagation();
    
    const car = state.cars.find(c => c.id === carId);
    if (!car) return;
    
    // Fill Form
    elements.formCarId.value = car.id;
    elements.carName.value = car.name;
    elements.carBrand.value = car.brand;
    elements.carPrice.value = car.price;
    elements.carSpeed.value = car.speed;
    elements.carImage.value = car.image_url || '';
    elements.formTitle.textContent = "Modifier le Véhicule";
    
    // Reset tabs
    elements.tabFormCustom.click();
    
    navigateTo('viewCarForm');
};

window.deleteCar = async function(carId, event) {
    if (event) event.stopPropagation();
    
    const car = state.cars.find(c => c.id === carId);
    if (!car) return;
    
    const confirmDelete = confirm(`Voulez-vous vraiment supprimer la ${car.brand} ${car.name} ?`);
    if (!confirmDelete) return;
    
    try {
        const response = await fetch(`${API_URL}/cars/${carId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${state.token}`
            }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Impossible de supprimer le véhicule');
        }
        
        // Success
        playPhoneSound('success');
        
        // Animate card removal
        const card = document.getElementById(`car-card-${carId}`);
        if (card) {
            card.style.transform = 'scale(0.8)';
            card.style.opacity = '0';
            setTimeout(() => {
                loadCars(); // reload and redraw
            }, 300);
        } else {
            loadCars();
        }
        
    } catch (err) {
        playPhoneSound('error');
        showFloatingToast(err.message);
    }
};

window.restoreCar = async function(carId, event) {
    if (event) event.stopPropagation();
    
    const car = state.cars.find(c => c.id === carId);
    if (!car) return;
    
    try {
        const response = await fetch(`${API_URL}/cars/${carId}/restore`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${state.token}`
            }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Impossible de restaurer le véhicule');
        }
        
        // Success
        playPhoneSound('success');
        showFloatingToast("Véhicule restauré !", "success");
        
        // Animate card removal
        const card = document.getElementById(`car-card-${carId}`);
        if (card) {
            card.style.transform = 'scale(0.8)';
            card.style.opacity = '0';
            setTimeout(() => {
                loadCars();
            }, 300);
        } else {
            loadCars();
        }
        
    } catch (err) {
        playPhoneSound('error');
        showFloatingToast(err.message);
    }
};

// GTA Online Preset Catalog data
const GTA_ONLINE_PRESETS = [
    { name: 'Krieger', brand: 'Benefactor', price: 2875000, speed: 342, image_url: '/images/cars/krieger.webp' },
    { name: 'Emerus', brand: 'Progen', price: 2750000, speed: 341, image_url: '/images/cars/emerus.webp' },
    { name: 'Itali RSX', brand: 'Grotti', price: 3465000, speed: 346, image_url: '/images/cars/itali_rsx.webp' },
    { name: 'Deluxo', brand: 'Imponte', price: 4721500, speed: 200, image_url: '/images/cars/deluxo.webp' },
    { name: 'Toreador', brand: 'Pegassi', price: 4250000, speed: 217, image_url: '/images/cars/toreador.webp' }
];

function renderPresets() {
    if (!elements.presetsGrid) return;
    
    elements.presetsGrid.innerHTML = GTA_ONLINE_PRESETS.map((preset, index) => {
        return `
            <div class="preset-card" onclick="importPreset(${index})">
                <img src="${preset.image_url}" class="preset-img" alt="${preset.name}">
                <div class="preset-info">
                    <span class="preset-name">${preset.name}</span>
                    <span class="preset-brand">${preset.brand} • ${preset.speed} km/h</span>
                </div>
                <div class="preset-actions">
                    <button class="preset-import-btn" type="button">+ Importer</button>
                </div>
            </div>
        `;
    }).join('');
}

window.importPreset = async function(index) {
    if (!state.token) {
        showToast(elements.formToast, "Session expirée. Veuillez vous reconnecter.");
        return;
    }
    
    const preset = GTA_ONLINE_PRESETS[index];
    if (!preset) return;
    
    try {
        const response = await fetch(`${API_URL}/cars`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${state.token}`
            },
            body: JSON.stringify(preset)
        });
        
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || "Erreur lors de l'importation");
        }
        
        playPhoneSound('success');
        showFloatingToast(`${preset.name} importée avec succès !`, "success");
        
        await loadCars();
        
        setTimeout(() => {
            navigateTo('viewCarPortal');
        }, 1000);
        
    } catch (err) {
        showToast(elements.formToast, err.message);
    }
};

// --- FLOATING IN-PHONE TOAST (replaces alert()) ---
function showFloatingToast(message, type = 'error') {
    // Remove any existing floating toast
    const existing = document.getElementById('floatingPhoneToast');
    if (existing) existing.remove();
    
    const toast = document.createElement('div');
    toast.id = 'floatingPhoneToast';
    toast.style.cssText = `
        position: absolute;
        top: 35px;
        left: 50%;
        transform: translateX(-50%) translateY(-10px);
        background: hsla(355, 84%, 30%, 0.95);
        border: 1px solid var(--eyefind-red);
        color: hsl(355, 100%, 85%);
        font-size: 0.72rem;
        font-weight: 600;
        padding: 10px 16px;
        border-radius: 10px;
        z-index: 200;
        text-align: center;
        max-width: 80%;
        white-space: normal;
        backdrop-filter: blur(8px);
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.25s ease, transform 0.25s ease;
        font-family: var(--font-ui);
    `;
    if (type === 'success') {
        toast.style.background = 'hsla(142, 72%, 20%, 0.95)';
        toast.style.borderColor = 'var(--price-green)';
        toast.style.color = 'hsl(142, 100%, 80%)';
    }
    toast.textContent = message;
    
    // Mount inside phone screen so it stays within the frame
    const phoneScreen = document.getElementById('phoneScreen');
    if (phoneScreen) phoneScreen.appendChild(toast);
    
    // Animate in
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateX(-50%) translateY(0)';
        });
    });
    
    // Auto remove
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(-10px)';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}
