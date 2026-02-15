document.addEventListener('DOMContentLoaded', () => {
    updateTime();
    setInterval(updateTime, 1000);
});

function updateTime() {
    const now = new Date();
    
    // Desktop Format: 12:00 PM, 10/24/2025
    const timeString = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const dateString = now.toLocaleDateString();
    
    const desktopTime = document.getElementById('desktop-time');
    const desktopDate = document.getElementById('desktop-date');
    if (desktopTime) desktopTime.textContent = timeString;
    if (desktopDate) desktopDate.textContent = dateString;

    // Mobile Format: 12:00
    const mobileTime = document.getElementById('mobile-time');
    // 24h format for status bar usually
    const mobileTimeString = now.toLocaleTimeString([], { hour24: true, hour: 'numeric', minute: '2-digit' });
    if (mobileTime) mobileTime.textContent = mobileTimeString;
}

// Utility to create app content from templates
function getAppContent(appName) {
    const templateId = `tmpl-${appName}`;
    const template = document.getElementById(templateId);
    if (template) {
        return template.content.cloneNode(true);
    }
    return document.createTextNode(`App ${appName} not found.`);
}
