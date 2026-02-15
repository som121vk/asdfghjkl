const mobileHome = document.getElementById('mobile-home');
const mobileAppView = document.getElementById('mobile-app-view');
const appContentContainer = document.getElementById('mobile-app-content');
const appTitle = document.getElementById('mobile-app-title');

let activeAppCleanup = null;

window.openMobileApp = (appName) => {
    // 1. Set Title
    appTitle.textContent = appName.charAt(0).toUpperCase() + appName.slice(1);

    // 2. Load Content from Template
    appContentContainer.innerHTML = '';
    const template = document.getElementById(`tmpl-${appName}`);
    if (template) {
        appContentContainer.appendChild(template.content.cloneNode(true));

        // 3. Init Logic (Camera, etc)
        // Wait for DOM
        setTimeout(() => {
            if (activeAppCleanup) activeAppCleanup(); // Cleanup previous if any (shouldn't happen but safe)
            if (window.initApp) {
                activeAppCleanup = window.initApp(appName, appContentContainer);
            }
        }, 50);

    } else {
        appContentContainer.innerHTML = `<div style="padding:20px; color:white;">App content for ${appName}</div>`;
    }

    // 4. Transition
    mobileHome.classList.remove('active');
    mobileAppView.classList.add('active');
};

window.closeMobileApp = () => {
    // Cleanup
    if (activeAppCleanup) {
        activeAppCleanup();
        activeAppCleanup = null;
    }

    // Transition Back
    mobileAppView.classList.remove('active');
    setTimeout(() => {
        mobileHome.classList.add('active');
        appContentContainer.innerHTML = ''; // Clear DOM to stop videos etc
    }, 300); // Wait for transition
};

window.goHome = () => {
    if (mobileAppView.classList.contains('active')) {
        closeMobileApp();
    }
};

// Simple swipe detection for closing app
let touchStartY = 0;
let touchEndY = 0;

document.addEventListener('touchstart', e => {
    touchStartY = e.changedTouches[0].screenY;
}, { passive: true });

document.addEventListener('touchend', e => {
    touchEndY = e.changedTouches[0].screenY;
    handleSwipe();
}, { passive: true });

function handleSwipe() {
    if (touchEndY < touchStartY - 50) {
        // Swipe Up
    }
    if (touchEndY > touchStartY + 100) {
        // Swipe Down (to close app?)
        // Only if we are in app view
        if (mobileAppView.classList.contains('active')) {
            // closeMobileApp(); // Optional: Swipe down to close
        }
    }
}
