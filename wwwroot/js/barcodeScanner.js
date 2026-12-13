window.codeSaverScanner = (() => {
    let dotNetReference;
    let scanning = false;
    let lastDetectedValues = new Map();
    let canvasElement;
    let canvasContext;
    let quaggaScriptPromise;

    const detectionCooldownMs = 1200;

    async function ensureQuaggaLoaded() {
        if (window.Quagga) {
            return;
        }

        if (!quaggaScriptPromise) {
            quaggaScriptPromise = new Promise((resolve, reject) => {
                const script = document.createElement("script");
                script.src = "https://cdn.jsdelivr.net/npm/quagga@0.12.1/dist/quagga.min.js";
                script.async = true;
                script.onload = () => resolve();
                script.onerror = () => reject(new Error("No s'ha pogut carregar el lector de codis."));
                document.head.appendChild(script);
            });
        }

        await quaggaScriptPromise;

        if (!window.Quagga) {
            throw new Error("No s'ha pogut inicialitzar el lector de codis.");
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

    function pickBestVideoInputDevice(devices) {
        if (!Array.isArray(devices) || devices.length === 0) {
            return undefined;
        }

        const rearCamera = devices.find(device =>
            /back|rear|environment|trasera/i.test(device.label ?? "")
        );

        return rearCamera?.deviceId ?? devices[0].deviceId;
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
            throw new Error("Aquest navegador no admet l'accés a la càmera.");
        }

        if (scanning) {
            stop();
        }

        // Para QuaggaJS usamos el contenedor, no el video element
        const container = document.getElementById("scanner-container");
        if (!container) {
            throw new Error("No s'ha trobat el contenidor de l'escàner.");
        }

        // Inicializar canvas para debugging
        canvasElement = document.getElementById("scanner-canvas");
        if (canvasElement instanceof HTMLCanvasElement) {
            canvasContext = canvasElement.getContext("2d");
            canvasElement.width = container.offsetWidth;
            canvasElement.height = container.offsetHeight;
        }

        dotNetReference = reference;
        scanning = true;

        await dotNetReference.invokeMethodAsync("OnScannerStatus", "Inicializant escàner...");

        try {
            await ensureQuaggaLoaded();

            const devices = await getVideoDevices();
            const preferredDevice = devices.find(device => device.deviceId === preferredDeviceId);
            const deviceId = preferredDevice?.deviceId ?? pickBestVideoInputDevice(devices);

            console.log("Inicializando Quagga con dispositivo:", deviceId);

            // Configurar Quagga para múltiples códigos
            Quagga.init({
                inputStream: {
                    type: "LiveStream",
                    target: container,
                    constraints: {
                        width: { min: 640 },
                        height: { min: 480 },
                        facingMode: "environment",
                        ...(deviceId && { deviceId: { ideal: deviceId } })
                    }
                },
                decoder: {
                    readers: [
                        "code_128_reader",
                        "ean_reader",
                        "ean_8_reader",
                        "upc_reader",
                        "code_39_reader",
                        "code_93_reader"
                    ]
                },
                locate: true,
                halfSample: true,
                multiple: true,
                debug: false
            }, (err) => {
                if (err) {
                    console.error("Error inicializando Quagga:", err);
                    drawDetectionBox(`Error: ${err.message || "Desconocido"}`, "#FF0000");
                    dotNetReference.invokeMethodAsync("OnScannerStatus", `Error: ${err.message || "Desconocido"}`);
                    scanning = false;
                    return;
                }

                console.log("Quagga inicializado, iniciando escaneo...");
                Quagga.start();

                // Detectar cambios en los resultados
                Quagga.onDetected((result) => {
                    if (!scanning || !result.codeResult) {
                        drawDetectionBox("No detecta códigos", "#FFFF00");
                        return;
                    }

                    const rawValue = result.codeResult.code?.trim();
                    if (!rawValue) {
                        drawDetectionBox("No detecta códigos", "#FFFF00");
                        return;
                    }

                    const now = Date.now();
                    const lastDetection = lastDetectedValues.get(rawValue) || 0;

                    if (now - lastDetection < detectionCooldownMs) {
                        drawDetectionBox("Código en cooldown", "#FFA500");
                        return;
                    }

                    lastDetectedValues.set(rawValue, now);
                    console.log("✓ Código detectado:", rawValue);
                    drawDetectionBox(`✓ Detectado: ${rawValue}`, "#00FF00");
                    dotNetReference.invokeMethodAsync("OnBarcodeDetected", rawValue);
                });

                drawDetectionBox("Escanejant amb webcam...", "#FFFF00");
                dotNetReference.invokeMethodAsync("OnScannerStatus", "Escanejant amb webcam...");
            });
        } catch (error) {
            const detail = error instanceof Error ? error.message : "error desconocido";
            console.error("Error:", detail);
            drawDetectionBox(`Error: ${detail}`, "#FF0000");
            await dotNetReference.invokeMethodAsync("OnScannerStatus", `Error: ${detail}`);
            scanning = false;
        }
    }

    function stop() {
        scanning = false;

        if (canvasContext) {
            canvasContext.clearRect(0, 0, canvasElement.width, canvasElement.height);
        }

        if (window.Quagga?.stop) {
            Quagga.stop();
        }

        lastDetectedValues.clear();
    }

    return {
        getVideoDevices,
        start,
        stop
    };
})();
