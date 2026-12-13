window.codeSaverScanner = (() => {
    let stream;
    let detector;
    let videoElement;
    let canvasElement;
    let canvasContext;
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
        throw new Error(`No se pudo acceder a la cámara del dispositivo.${detail}`);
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
                script.onerror = () => reject(new Error("No se pudo cargar el lector de códigos para webcam."));
                document.head.appendChild(script);
            });
        }

        await zxingScriptPromise;

        if (!window.ZXing?.BrowserMultiFormatReader) {
            throw new Error("No se pudo inicializar el lector de códigos para webcam.");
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

        throw new Error("No se pudo listar cámaras/webcams disponibles.");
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
        throw new Error(`No se pudo acceder a la cámara/webcam.${detail}`);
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
            throw new Error("No se detectó ninguna cámara/webcam disponible.");
        }

        await dotNetReference.invokeMethodAsync("OnScannerStatus", "Escaneando con webcam...");
        try {
            zxingControls = await zxingReader.decodeFromVideoDevice(
                deviceId,
                videoElement,
                async (result, error) => {
                    // Actualizar tamaño del canvas
                    if (canvasElement && videoElement) {
                        canvasElement.width = videoElement.offsetWidth;
                        canvasElement.height = videoElement.offsetHeight;
                    }

                    if (result) {
                        const rawValue = result.getText()?.trim();
                        if (!rawValue) {
                            return;
                        }

                        const now = Date.now();
                        if (rawValue === lastDetectedValue && now - lastDetectedAt < detectionCooldownMs) {
                            drawDetectionBox("Código en cooldown", "#FFA500");
                            return;
                        }

                        lastDetectedValue = rawValue;
                        lastDetectedAt = now;
                        drawDetectionBox(`✓ Detectado: ${rawValue}`, "#00FF00");
                        await dotNetReference.invokeMethodAsync("OnBarcodeDetected", rawValue);
                        return;
                    }

                    // Si falla la detección normal, intentar con dos regiones (arriba y abajo)
                    if (error?.message?.includes("No MultiFormat Readers")) {
                        drawDetectionBox("Detectando múltiples códigos...", "#FFFF00");
                        await tryDetectInTwoStrips();
                        return;
                    }

                    // Mostrar estado de no detección
                    if (error) {
                        if (window.ZXing?.NotFoundException && error instanceof window.ZXing.NotFoundException) {
                            drawDetectionBox("No detecta códigos", "#FFFF00");
                        } else if (!error?.message?.includes("not found")) {
                            drawDetectionBox(`Error: ${error.message || "Desconocido"}`, "#FF0000");
                        }
                    } else {
                        drawDetectionBox("No detecta códigos", "#FFFF00");
                    }

                    if (error && window.ZXing?.NotFoundException && !(error instanceof window.ZXing.NotFoundException)) {
                        await dotNetReference.invokeMethodAsync("OnScannerStatus", "Escaneando con webcam...");
                    }
                }
            );
        } finally {
            stopPermissionStream();
        }
    }

    async function tryDetectInTwoStrips() {
        // Fallback: si detecta múltiples códigos, intenta procesar dos franjas
        if (!videoElement || !zxingReader || videoElement.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
            drawDetectionBox("Esperando video...", "#FFA500");
            return;
        }

        try {
            const stripCanvas = document.createElement('canvas');
            stripCanvas.width = videoElement.videoWidth;
            stripCanvas.height = videoElement.videoHeight / 2;

            const ctx = stripCanvas.getContext('2d');

            // Procesar franja superior
            try {
                ctx.drawImage(
                    videoElement,
                    0, 0, videoElement.videoWidth, videoElement.videoHeight / 2,
                    0, 0, stripCanvas.width, stripCanvas.height
                );

                const result = await zxingReader.decodeFromCanvas(stripCanvas);
                if (result) {
                    const rawValue = result.getText?.()?.trim();
                    if (rawValue && rawValue !== lastDetectedValue) {
                        console.log("✓ Código detectado en franja superior:", rawValue);
                        lastDetectedValue = rawValue;
                        lastDetectedAt = Date.now();
                        drawDetectionBox(`✓ Detectado (arriba): ${rawValue}`, "#00FF00");
                        await dotNetReference.invokeMethodAsync("OnBarcodeDetected", rawValue);
                        return;
                    }
                }
            } catch (e) {
                // Silenciar error si no detecta
            }

            // Procesar franja inferior
            try {
                ctx.drawImage(
                    videoElement,
                    0, videoElement.videoHeight / 2, videoElement.videoWidth, videoElement.videoHeight / 2,
                    0, 0, stripCanvas.width, stripCanvas.height
                );

                const result = await zxingReader.decodeFromCanvas(stripCanvas);
                if (result) {
                    const rawValue = result.getText?.()?.trim();
                    if (rawValue && rawValue !== lastDetectedValue) {
                        console.log("✓ Código detectado en franja inferior:", rawValue);
                        lastDetectedValue = rawValue;
                        lastDetectedAt = Date.now();
                        drawDetectionBox(`✓ Detectado (abajo): ${rawValue}`, "#00FF00");
                        await dotNetReference.invokeMethodAsync("OnBarcodeDetected", rawValue);
                        return;
                    }
                }
            } catch (e) {
                // Silenciar error si no detecta
            }

            // Si no detectó en ninguna franja
            drawDetectionBox("No detecta códigos en franjas", "#FFFF00");
        } catch (error) {
            console.debug("Error en detección de franjas:", error);
        }
    }

    async function scanLoop() {
        while (scanning) {
            if (videoElement.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
                try {
                    const barcodes = await detector.detect(videoElement);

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
                        await dotNetReference.invokeMethodAsync("OnBarcodeDetected", rawValue);
                    }
                } catch (error) {
                    const detail = error instanceof Error ? error.message : "error desconocido";
                    await dotNetReference.invokeMethodAsync("OnScannerStatus", `Error al detectar códigos: ${detail}`);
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

    function drawDetectionBox(message, color = "#00FF00") {
        if (!canvasElement || !canvasContext) {
            return;
        }

        // Limpiar canvas
        canvasContext.clearRect(0, 0, canvasElement.width, canvasElement.height);

        // Dibujar mensaje de debugging
        canvasContext.fillStyle = color;
        canvasContext.font = "16px Arial";
        canvasContext.fillText(message, 10, 30);

        // Dibujar borde de alerta si no detecta
        if (message.includes("No detecta")) {
            canvasContext.strokeStyle = "#FF0000";
            canvasContext.lineWidth = 3;
            canvasContext.strokeRect(0, 0, canvasElement.width, canvasElement.height);
        }
    }

    async function start(videoId, reference, preferredDeviceId) {
        if (!navigator.mediaDevices?.getUserMedia) {
            throw new Error("Este navegador no soporta acceso a cámara.");
        }

        if (scanning) {
            stop();
        }

        videoElement = document.getElementById(videoId);
        if (!(videoElement instanceof HTMLVideoElement)) {
            throw new Error("No se encontró el elemento de video del escáner.");
        }

        // Inicializar canvas para debugging
        canvasElement = document.getElementById("scanner-canvas");
        if (canvasElement instanceof HTMLCanvasElement) {
            canvasContext = canvasElement.getContext("2d");
            canvasElement.width = videoElement.offsetWidth;
            canvasElement.height = videoElement.offsetHeight;
        }

        dotNetReference = reference;
        scanning = true;

        if ("BarcodeDetector" in window) {
            stream = await requestRearCameraStream(preferredDeviceId);
            detector = new BarcodeDetector();
            videoElement.srcObject = stream;
            await videoElement.play();
            await dotNetReference.invokeMethodAsync("OnScannerStatus", "Escaneando...");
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

        if (canvasContext) {
            canvasContext.clearRect(0, 0, canvasElement.width, canvasElement.height);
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
        canvasElement = undefined;
        canvasContext = undefined;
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
