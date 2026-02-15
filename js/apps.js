const AppLogic = {
    gallery: (container) => {
        // No specific logic needed for simple gallery grid
    },
    camera: (container) => {
        const video = container.querySelector('video');
        const errorMsg = container.querySelector('#camera-error');
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            navigator.mediaDevices.getUserMedia({ video: true })
                .then(stream => {
                    video.srcObject = stream;
                })
                .catch(err => {
                    console.error("Camera access error:", err);
                    if (errorMsg) errorMsg.style.display = 'block';
                });
        } else {
            if (errorMsg) errorMsg.style.display = 'block';
        }

        // Cleanup function returned
        return () => {
            if (video.srcObject) {
                const tracks = video.srcObject.getTracks();
                tracks.forEach(track => track.stop());
            }
        };
    },
    youtube: (container) => {
        // Iframe handles itself
    },
    phone: (container) => {
        const input = container.querySelector('#phone-input');
        // Attach global functions for keypad since onclick is inline
        // (Or better, attach listeners here to stay clean, but inline is easier for "clean single file" requirement)
        // Let's use window functions for simplicity as they are called from inline HTML
        window.dial = (num) => {
            if (input) input.value += num;
        };
        window.makeCall = () => {
            if (input && input.value) {
                alert(`Calling ${input.value}...`);
            }
        };
    }
};

window.initApp = (appName, container) => {
    if (AppLogic[appName]) {
        return AppLogic[appName](container);
    }
};
