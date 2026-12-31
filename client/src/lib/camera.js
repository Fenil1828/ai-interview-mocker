const VIRTUAL_CAMERA_REGEX =
  /droidcam|iriun|obs\s*virtual|virtual\s*camera|snap\s*camera|manycam|epoccam|ivcam|camo|vdo\.ninja|splitcam|youcam|xsplit|e2esoft/i;

const LAPTOP_CAMERA_REGEX =
  /integrated|built-?in|internal|laptop|webcam|facetime|hd\s*(user\s*)?facing|usb\s*video|chicony|realtek|sonix|sunplus|azurewave|logitech/i;

const STORAGE_KEY = "preferredCameraDeviceId";

export function isVirtualCamera(label = "") {
  return VIRTUAL_CAMERA_REGEX.test(label);
}

export function getSavedCameraId() {
  try {
    return localStorage.getItem(STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

export function saveCameraId(deviceId) {
  try {
    if (deviceId) {
      localStorage.setItem(STORAGE_KEY, deviceId);
    }
  } catch {
    // ignore storage errors
  }
}

export function pickPreferredCamera(devices = []) {
  if (!devices.length) return null;

  const savedId = getSavedCameraId();
  if (savedId) {
    const saved = devices.find(
      (d) => d.deviceId === savedId && !isVirtualCamera(d.label)
    );
    if (saved) return saved;
  }

  const realCameras = devices.filter((d) => !isVirtualCamera(d.label));
  if (realCameras.length > 0) {
    const preferred = realCameras.find((d) => LAPTOP_CAMERA_REGEX.test(d.label));
    return preferred || realCameras[0];
  }

  return devices[0];
}

export async function listVideoCameras() {
  if (!navigator.mediaDevices?.enumerateDevices) return [];
  const allDevices = await navigator.mediaDevices.enumerateDevices();
  return allDevices.filter((d) => d.kind === "videoinput");
}

export function getCameraErrorMessage(err) {
  if (!window.isSecureContext) {
    return "Camera requires HTTPS or http://localhost:5173. Please open the app via http://localhost:5173/.";
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    return "Your browser does not support camera access (getUserMedia unavailable).";
  }

  const name = err?.name || "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return "Camera permission was denied. Click the camera/lock icon in your browser address bar, allow Camera access, and try again.";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return "No camera device was found on this computer. Please connect a webcam and try again.";
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return "Your camera is already being used by another app or tab (Zoom, Teams, Camera app, etc.). Close it and try again.";
  }
  if (name === "OverconstrainedError") {
    return "Camera settings are not supported by your device.";
  }
  return err?.message || "Unable to access camera. Check your browser and OS camera permissions.";
}
