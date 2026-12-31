import React, { useEffect, useState } from "react";
import Webcam from "react-webcam";
import { toast } from "sonner";
import {
  getCameraErrorMessage,
  isVirtualCamera,
  listVideoCameras,
  pickPreferredCamera,
  saveCameraId,
} from "@/lib/camera";

function CameraView({
  style,
  className = "",
  onError,
  onReady,
}) {
  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState("");
  const [initialized, setInitialized] = useState(false);
  const [camError, setCamError] = useState("");
  const [autoSwitched, setAutoSwitched] = useState(false);

  const loadDevices = async (currentStream = null) => {
    try {
      const videoDevices = await listVideoCameras();
      setDevices(videoDevices);

      const hasLabels = videoDevices.some((d) => Boolean(d.label));
      if (!hasLabels) return;

      const activeTrack = currentStream?.getVideoTracks?.()[0];
      const activeSettingsId = activeTrack?.getSettings?.()?.deviceId;
      const activeLabel = activeTrack?.label || "";

      // If no camera is chosen yet, or the active camera is a virtual one (like DroidCam),
      // auto-select the real laptop webcam.
      if (
        !selectedDeviceId ||
        (!autoSwitched && isVirtualCamera(activeLabel))
      ) {
        const preferred = pickPreferredCamera(videoDevices);
        if (preferred?.deviceId) {
          if (
            preferred.deviceId !== activeSettingsId &&
            isVirtualCamera(activeLabel)
          ) {
            setAutoSwitched(true);
            toast.success(
              `Switched from ${activeLabel || "virtual camera"} to ${
                preferred.label || "laptop camera"
              }`
            );
          }
          setSelectedDeviceId(preferred.deviceId);
          saveCameraId(preferred.deviceId);
        }
      }
    } catch (err) {
      console.error("Failed to enumerate cameras:", err);
    }
  };

  useEffect(() => {
    let mounted = true;
    listVideoCameras()
      .then((videoDevices) => {
        if (!mounted) return;
        setDevices(videoDevices);
        const hasLabels = videoDevices.some((d) => Boolean(d.label));
        if (hasLabels) {
          const preferred = pickPreferredCamera(videoDevices);
          if (preferred?.deviceId) {
            setSelectedDeviceId(preferred.deviceId);
            saveCameraId(preferred.deviceId);
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setInitialized(true);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleUserMedia = (stream) => {
    setCamError("");
    loadDevices(stream);
    onReady?.(stream);
  };

  const handleUserMediaError = (err) => {
    if (err?.name === "AbortError") return;
    console.error("Webcam error:", err);
    const msg = getCameraErrorMessage(err);
    setCamError(msg);
    toast.error(msg);
    onError?.(err, msg);
  };

  const handleDeviceChange = (e) => {
    const newId = e.target.value;
    setAutoSwitched(true);
    setCamError("");
    setSelectedDeviceId(newId);
    saveCameraId(newId);
  };

  const videoConstraints = selectedDeviceId
    ? { deviceId: { exact: selectedDeviceId } }
    : { facingMode: "user" };

  return (
    <div className="flex w-full flex-col items-center">
      {initialized && (
        <Webcam
          key={selectedDeviceId || "default"}
          audio={false}
          videoConstraints={videoConstraints}
          onUserMedia={handleUserMedia}
          onUserMediaError={handleUserMediaError}
          mirrored={true}
          className={className}
          style={style}
        />
      )}

      {devices.length > 1 && (
        <div className="mt-3 flex w-full max-w-[360px] items-center gap-2 z-20 rounded-md border border-gray-200 bg-white px-2.5 py-1.5 shadow-sm">
          <label className="text-xs font-medium text-gray-700 shrink-0">
            Camera:
          </label>
          <select
            value={selectedDeviceId}
            onChange={handleDeviceChange}
            className="w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-xs text-gray-800 focus:border-primary focus:outline-none"
          >
            {devices.map((device, index) => (
              <option key={device.deviceId || index} value={device.deviceId}>
                {device.label || `Camera ${index + 1}`}
              </option>
            ))}
          </select>
        </div>
      )}

      {camError && (
        <p className="mt-3 max-w-[540px] rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 text-center">
          {camError}
        </p>
      )}
    </div>
  );
}

export default CameraView;
