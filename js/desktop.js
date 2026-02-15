const windowsArea = document.getElementById('windows-area');
const taskbarIcons = document.querySelector('.taskbar-icons');
let zIndexCounter = 100;
let activeWindows = {}; // map of id -> { windowEl, taskbarEl, cleanupFunc }

// Start Menu Logic
function toggleStartMenu() {
    const menu = document.getElementById('start-menu');
    menu.classList.toggle('active');
}

// Close Start Menu on outside click
document.addEventListener('click', (e) => {
    const startBtn = document.querySelector('.start-button');
    const menu = document.getElementById('start-menu');
    if (!startBtn.contains(e.target) && !menu.contains(e.target) && menu.classList.contains('active')) {
        menu.classList.remove('active');
    }
});


// Window Functions
window.openApp = (appName) => {
    // If already open, focus it
    if (activeWindows[appName]) {
        bringToFront(activeWindows[appName].windowEl);
        if (activeWindows[appName].windowEl.style.display === 'none') {
            activeWindows[appName].windowEl.style.display = 'flex';
        }
        return;
    }

    // Create Window
    const win = document.createElement('div');
    win.className = 'window';
    win.id = `win-${appName}`;
    win.style.zIndex = ++zIndexCounter;

    // Header
    const header = document.createElement('div');
    header.className = 'window-header';
    header.innerHTML = `
        <div class="window-title">
            <span class="material-symbols-rounded" style="font-size:16px">${getIcon(appName)}</span>
            ${capitalize(appName)}
        </div>
        <div class="window-controls">
            <div class="win-btn" onclick="minimizeApp('${appName}')">─</div>
            <div class="win-btn" onclick="toggleMaximizeApp('${appName}')">□</div>
            <div class="win-btn close" onclick="closeApp('${appName}')">✕</div>
        </div>
    `;

    // Drag Logic
    let isDragging = false;
    let startX, startY, initialLeft, initialTop;

    header.addEventListener('mousedown', dragStart);

    function dragStart(e) {
        if (e.target === header || header.contains(e.target)) {
            e.preventDefault();
            isDragging = true;
            // Get current transform or position
            // We use style.left/top for initial positioning, but transform for dragging? 
            // Better to stick to one. Let's use left/top for simplicity or transform.
            // The previous code used transform. Let's stick to transform but read it correctly.
            // Actually, mixing flex centering (if any) and transform is tricky.
            // Let's use absolute positioning (left/top) which is easier for "desktop" layouts.

            // Get current values (or default 50px)
            const style = window.getComputedStyle(win);
            initialLeft = parseFloat(style.left);
            initialTop = parseFloat(style.top);
            startX = e.clientX;
            startY = e.clientY;

            document.addEventListener('mousemove', drag);
            document.addEventListener('mouseup', dragEnd);
            bringToFront(win);
        }
    }

    function drag(e) {
        if (isDragging) {
            e.preventDefault();
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            win.style.left = `${initialLeft + dx}px`;
            win.style.top = `${initialTop + dy}px`;
            win.style.transform = 'none'; // reset transform if any
        }
    }

    function dragEnd() {
        isDragging = false;
        document.removeEventListener('mousemove', drag);
        document.removeEventListener('mouseup', dragEnd);
    }

    // Content
    const content = document.createElement('div');
    content.className = 'window-content';

    // Use template or load app logic
    if (document.getElementById(`tmpl-${appName}`)) {
        const template = document.getElementById(`tmpl-${appName}`);
        const clone = template.content.cloneNode(true);
        content.appendChild(clone);
    } else {
        content.innerHTML = `<div style="padding:20px">App content for ${appName}</div>`;
    }

    win.appendChild(header);
    win.appendChild(content);
    windowsArea.appendChild(win);

    // Initialize App content specific logic (e.g. iterate camera)
    // We defer slightly to ensure DOM is ready
    setTimeout(() => {
        const cleanup = window.initApp ? window.initApp(appName, content) : null;
        activeWindows[appName].cleanupFunc = cleanup;
    }, 0);

    // Check if taskbar icon already exists (pinned or active)
    let taskbarIcon = document.getElementById(`tb-${appName}`);
    let isPinned = taskbarIcon !== null;

    if (!isPinned) {
        // Create new only if not pinned
        taskbarIcon = document.createElement('div');
        taskbarIcon.className = 'taskbar-icon';
        taskbarIcon.id = `tb-${appName}`;
        taskbarIcon.onclick = () => toggleAppWindow(appName);
        taskbarIcon.innerHTML = `<span class="material-symbols-rounded">${getIcon(appName)}</span>`;
        taskbarIcons.appendChild(taskbarIcon);
    } else {
        // Ensure onclick is set if not already (for HTML pinned items)
        // We set it in HTML but good to be safe or standardized
        taskbarIcon.onclick = () => toggleAppWindow(appName);
    }

    // explicit active state
    taskbarIcon.classList.add('active');

    activeWindows[appName] = {
        windowEl: win,
        taskbarEl: taskbarIcon,
        cleanupFunc: null,
        isPinned: isPinned,
        isMaximized: false,
        preMaxStyle: {}
    };

    // Focus by default
    bringToFront(win);
};

// Helper for toggling
window.toggleAppWindow = (appName) => {
    const app = activeWindows[appName];
    if (!app) {
        // App is pinned but not open? Open it.
        openApp(appName);
        return;
    }

    const win = app.windowEl;
    if (win.style.display === 'none') {
        win.style.display = 'flex';
        bringToFront(win);
    } else {
        // Check if active (topmost)
        if (zIndexCounter == win.style.zIndex) {
            win.style.display = 'none'; // Toggle minimize
        } else {
            bringToFront(win);
        }
    }
}


window.closeApp = (appName) => {
    if (activeWindows[appName]) {
        // Cleanup logic (e.g. stop camera)
        if (activeWindows[appName].cleanupFunc) {
            activeWindows[appName].cleanupFunc();
        }

        const win = activeWindows[appName].windowEl;
        const taskbarIcon = activeWindows[appName].taskbarEl;
        const isPinned = activeWindows[appName].isPinned;

        windowsArea.removeChild(win);

        if (isPinned) {
            taskbarIcon.classList.remove('active');
            // onclick fallback to openApp is handled in HTML for pinned items usually, 
            // but we overwrote it with toggleAppWindow. 
            // toggleAppWindow handles "not open" case.
        } else {
            if (taskbarIcon && taskbarIcon.parentNode) {
                taskbarIcon.parentNode.removeChild(taskbarIcon);
            }
        }

        delete activeWindows[appName];
    }
};

window.minimizeApp = (appName) => {
    if (activeWindows[appName]) {
        activeWindows[appName].windowEl.style.display = 'none';
    }
};

window.toggleMaximizeApp = (appName) => {
    const app = activeWindows[appName];
    if (!app) return;

    const win = app.windowEl;

    if (app.isMaximized) {
        // Restore
        win.style.top = app.preMaxStyle.top;
        win.style.left = app.preMaxStyle.left;
        win.style.width = app.preMaxStyle.width;
        win.style.height = app.preMaxStyle.height;
        win.style.transform = app.preMaxStyle.transform;
        win.style.borderRadius = '8px';
        app.isMaximized = false;
    } else {
        // Maximize
        const style = window.getComputedStyle(win);
        app.preMaxStyle = {
            top: win.style.top || style.top,
            left: win.style.left || style.left,
            width: win.style.width || style.width,
            height: win.style.height || style.height,
            transform: win.style.transform // Should be none if dragged recently
        };

        win.style.top = '0';
        win.style.left = '0';
        win.style.width = '100%';
        win.style.height = '100%'; // Parent is windows-area which is correct size
        win.style.transform = 'none';
        win.style.borderRadius = '0';
        app.isMaximized = true;
        bringToFront(win);
    }
};

window.minMaxAll = () => {
    // Show desktop or restore? Simple toggle for now
    // Minimizes all windows
    Object.values(activeWindows).forEach(app => {
        app.windowEl.style.display = 'none';
    });
};

function bringToFront(el) {
    el.style.zIndex = ++zIndexCounter;
}

function getIcon(name) {
    const icons = {
        'computer': 'computer', 'recycle': 'recycling',
        'gallery': 'photo_library', 'youtube': 'play_circle',
        'camera': 'camera_alt', 'settings': 'settings',
        'calculator': 'calculate', 'browser': 'public',
        'phone': 'call'
    };
    return icons[name] || 'apps';
}

function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
}
