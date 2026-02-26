import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Linking } from 'react-native';
import { Camera, CameraPermissionStatus } from 'react-native-vision-camera';

type CameraPermissionContextValue = {
  status: CameraPermissionStatus | 'loading';
  request: () => Promise<CameraPermissionStatus>;
  openSettings: () => Promise<void>;
  isGranted: boolean;
  isAvailable: boolean;
  errorMessage: string | null;
};

const CameraPermissionContext = createContext<CameraPermissionContextValue | undefined>(undefined);

export function CameraPermissionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<CameraPermissionStatus | 'loading'>('loading');
  const [isAvailable, setIsAvailable] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const request = useCallback(async () => {
    try {
      const next = await Camera.requestCameraPermission();
      setStatus(next);
      return next;
    } catch {
      setIsAvailable(false);
      setErrorMessage('VisionCamera native module is unavailable. Use an iOS development build.');
      setStatus('denied');
      return 'denied';
    }
  }, []);

  const openSettings = useCallback(async () => {
    await Linking.openSettings();
  }, []);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const current = await Camera.getCameraPermissionStatus();
        if (!mounted) {
          return;
        }

        if (current === 'not-determined') {
          const next = await Camera.requestCameraPermission();
          if (mounted) {
            setStatus(next);
          }
          return;
        }

        setStatus(current);
      } catch {
        if (mounted) {
          setIsAvailable(false);
          setErrorMessage('VisionCamera native module is unavailable. Use an iOS development build.');
          setStatus('denied');
        }
      }
    };

    void init();

    return () => {
      mounted = false;
    };
  }, []);

  const value = useMemo<CameraPermissionContextValue>(
    () => ({
      status,
      request,
      openSettings,
      isGranted: status === 'granted',
      isAvailable,
      errorMessage,
    }),
    [errorMessage, isAvailable, openSettings, request, status]
  );

  return <CameraPermissionContext.Provider value={value}>{children}</CameraPermissionContext.Provider>;
}

export function useCameraPermission() {
  const context = useContext(CameraPermissionContext);
  if (!context) {
    throw new Error('useCameraPermission must be used inside CameraPermissionProvider');
  }
  return context;
}
