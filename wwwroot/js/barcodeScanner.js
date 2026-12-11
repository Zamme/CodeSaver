window.codeSaverScanner = (() => {
    let stream;
    let detector;
    let videoElement;
    let dotNetReference;
    let zxingReader;
    let zxingControls;
    let scanning = false;
    let lastDetectedValue = "";
    let lastDetectedAt = 0;
    let zxingScriptPromise;

    const detectionCooldownMs = 1200;

    async function requestRearCameraStream(preferredDeviceId) {
        const constraints = [];

        if (preferredDeviceId) {
            constraints.push(
                { video: { deviceId: { exact: preferredDeviceId } }, audio: false },
                { video: { deviceId: { ideal: preferredDeviceId } }, audio: false }
            );
        }

        constraints.push(
            { video: { facingMode: { exact: "environment" } }, audio: false },
            { video: { facingMode: { ideal: "environment" } }, audio: false },
            { video: true, audio: false }
        );
        let lastError;

        for (const constraint of constraints) {
            try {
                return await navigator.mediaDevices.getUserMedia(constraint);
            } catch (error) {
                lastError = error;
            }
        }

        const detail = lastError instanceof Error ? ` ${lastError.message}` : "";
        throw new Error(`No s'ha pogut accedir a la càmera del dispositiu.${detail}`);
    }

    async function ensureZxingLoaded() {
        if (window.ZXing?.BrowserMultiFormatReader) {
            return;
        }

        if (!zxingScriptPromise) {
            zxingScriptPromise = new Promise((resolve, reject) => {
                const script = document.createElement("script");
                script.src = "https://unpkg.com/@zxing/library@0.21.3/umd/index.min.js";
                script.async = true;
                script.onload = () => resolve();
                script.onerror = () => reject(new Error("No s'ha pogut carregar el lector de codis per a la webcam."));
                document.head.appendChild(script);
            });
        }

        await zxingScriptPromise;

        if (!window.ZXing?.BrowserMultiFormatReader) {
            throw new Error("No s'ha pogut inicialitzar el lector de codis per a la webcam.");
        }
    }

    function pickBestVideoInputDevice(devices) {
        if (!Array.isArray(devices) || devices.length === 0) {
            return undefined;
        }

        const rearCamera = devices.find(device =>
            /back|rear|environment|trasera/i.test(device.label ?? "")
        );

        return rearCamera?.deviceId ?? devices[0].deviceId;
    }

    async function getVideoInputDevices(reader) {
        if (typeof reader.listVideoInputDevices === "function") {
            return await reader.listVideoInputDevices();
        }

        if (typeof reader.getVideoInputDevices === "function") {
            return await reader.getVideoInputDevices();
        }

        throw new Error("No s'han pogut llistar les càmeres/webcams disponibles.");
    }

    async function getVideoInputDevicesFromBrowser() {
        if (!navigator.mediaDevices?.enumerateDevices) {
            return [];
        }

        const devices = await navigator.mediaDevices.enumerateDevices();
        return devices.filter(device => device.kind === "videoinput");
    }

    async function requestAnyCameraStream(preferredDeviceId) {
        const constraints = [];

        if (preferredDeviceId) {
            constraints.push(
                { video: { deviceId: { exact: preferredDeviceId } }, audio: false },
                { video: { deviceId: { ideal: preferredDeviceId } }, audio: false }
            );
        }

        constraints.push({ video: true, audio: false });

        let lastError;
        for (const constraint of constraints) {
            try {
                return await navigator.mediaDevices.getUserMedia(constraint);
            } catch (error) {
                lastError = error;
            }
        }

        const detail = lastError instanceof Error ? ` ${lastError.message}` : "";
        throw new Error(`No s'ha pogut accedir a la càmera/webcam.${detail}`);
    }

    async function startWithZxing(preferredDeviceId) {
        await ensureZxingLoaded();

        zxingReader = new window.ZXing.BrowserMultiFormatReader();
        const permissionStream = await requestAnyCameraStream(preferredDeviceId);
        const permissionTrack = permissionStream.getVideoTracks()[0];
        const permissionDeviceId = permissionTrack?.getSettings?.().deviceId;

        const stopPermissionStream = () => {
            for (const track of permissionStream.getTracks()) {
                track.stop();
            }
        };

        let devices = await getVideoInputDevices(zxingReader);
        if (!Array.isArray(devices) || devices.length === 0) {
            devices = await getVideoInputDevicesFromBrowser();
        }

        const preferredDevice = devices.find(device => device.deviceId === preferredDeviceId);
        const deviceId = preferredDevice?.deviceId
            ?? permissionDeviceId
            ?? pickBestVideoInputDevice(devices);

        if (!deviceId) {
            stopPermissionStream();
            throw new Error("No s'ha detectat cap càmera/webcam disponible.");
        }

        await dotNetReference.invokeMethodAsync("OnScannerStatus", "Escanejant amb webcam...");
        try {
            zxingControls = await zxingReader.decodeFromVideoDevice(
                deviceId,
                videoElement,
                async (result, error) => {
                    if (result) {
                        const rawValue = result.getText()?.trim();
                        if (!rawValue) {
                            return;
                        }

                        const now = Date.now();
                        if (rawValue === lastDetectedValue && now - lastDetectedAt < detectionCooldownMs) {
                            return;
                        }

                        lastDetectedValue = rawValue;
                        lastDetectedAt = now;
                        await dotNetReference.invokeMethodAsync("OnBarcodesDetected", [rawValue]);
                        return;
                    }

                    if (error && window.ZXing?.NotFoundException && !(error instanceof window.ZXing.NotFoundException)) {
                        await dotNetReference.invokeMethodAsync("OnScannerStatus", "Escanejant amb webcam...");
                    }
                }
            );
        } finally {
            stopPermissionStream();
        }
    }

    async function scanLoop() {
        while (scanning) {
            if (videoElement.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
                try {
                    const barcodes = await detector.detect(videoElement);
                    const detectedValues = [];

                    for (const barcode of barcodes) {
                        const rawValue = barcode.rawValue?.trim();
                        if (!rawValue) {
                            continue;
                        }

                        const now = Date.now();
                        if (rawValue === lastDetectedValue && now - lastDetectedAt < detectionCooldownMs) {
                            continue;
                        }

                        lastDetectedValue = rawValue;
                        lastDetectedAt = now;
                        detectedValues.push(rawValue);
                    }

                    if (detectedValues.length > 0) {
                        await dotNetReference.invokeMethodAsync("OnBarcodesDetected", detectedValues);
                    }
                } catch (error) {
                    const detail = error instanceof Error ? error.message : "error desconegut";
                    await dotNetReference.invokeMethodAsync("OnScannerStatus", `Error en detectar codis: ${detail}`);
                }
            }

            await new Promise(resolve => setTimeout(resolve, 180));
        }
    }

    function normalizeDeviceLabel(label, index) {
        if (typeof label !== "string" || label.trim().length === 0) {
            return `Cámara ${index + 1}`;
        }

        return label.trim();
    }

    async function getVideoDevices() {
        if (!navigator.mediaDevices?.enumerateDevices) {
            return [];
        }

        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(device => device.kind === "videoinput");
        return videoDevices.map((device, index) => ({
            deviceId: device.deviceId,
            label: normalizeDeviceLabel(device.label, index)
        }));
    }

    async function start(videoId, reference, preferredDeviceId) {
        if (!navigator.mediaDevices?.getUserMedia) {
            throw new Error("Aquest navegador no admet l'accés a la càmera.");
        }

        if (scanning) {
            stop();
        }

        videoElement = document.getElementById(videoId);
        if (!(videoElement instanceof HTMLVideoElement)) {
            throw new Error("No s'ha trobat l'element de vídeo de l'escàner.");
        }

        dotNetReference = reference;
        scanning = true;

        if ("BarcodeDetector" in window) {
            stream = await requestRearCameraStream(preferredDeviceId);
            detector = new BarcodeDetector();
            videoElement.srcObject = stream;
            await videoElement.play();
            await dotNetReference.invokeMethodAsync("OnScannerStatus", "Escanejant...");
            scanLoop();
            return;
        }

        await startWithZxing(preferredDeviceId);
    }

    function stop() {
        scanning = false;

        if (zxingControls?.stop) {
            zxingControls.stop();
        }

        if (zxingReader?.reset) {
            zxingReader.reset();
        }

        if (videoElement instanceof HTMLVideoElement) {
            videoElement.pause();
            videoElement.srcObject = null;
        }

        if (stream) {
            for (const track of stream.getTracks()) {
                track.stop();
            }
        }

        stream = undefined;
        detector = undefined;
        videoElement = undefined;
        dotNetReference = undefined;
        zxingReader = undefined;
        zxingControls = undefined;
        lastDetectedValue = "";
        lastDetectedAt = 0;
    }

    return {
        getVideoDevices,
        start,
        stop
    };
})();
