import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Camera, CameraProps, useCameraDevice } from 'react-native-vision-camera';

type VeloxCameraProps = {
  isSessionActive: boolean;
  showPreview: boolean;
  frameProcessor?: CameraProps['frameProcessor'];
};

function VeloxCameraBase({ isSessionActive, showPreview, frameProcessor }: VeloxCameraProps) {
  const device = useCameraDevice('back');

  if (!device) {
    return null;
  }

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Camera
        style={[StyleSheet.absoluteFill, !showPreview && styles.hiddenPreview]}
        device={device}
        isActive={isSessionActive}
        frameProcessor={frameProcessor}
        photo={false}
        video={false}
        audio={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  hiddenPreview: {
    opacity: 0,
  },
});

export const VeloxCamera = memo(VeloxCameraBase);
