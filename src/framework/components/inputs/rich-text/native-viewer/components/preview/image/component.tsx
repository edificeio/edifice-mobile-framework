import * as React from 'react';
import { TouchableOpacity } from 'react-native';

import { Image } from '~/modules/media/components';

import { getImageStyle } from './styles';
import { ImagePreviewProps } from './types';

const ImagePreview = ({ declaredSize, onPress, src }: Readonly<ImagePreviewProps>) => {
  // Signed by `Image` (only the urls of the platform of the account)
  const source = React.useMemo(() => ({ uri: src }), [src]);
  const imageStyle = React.useMemo(() => getImageStyle(declaredSize), [declaredSize]);

  const onPressImage = React.useCallback(() => onPress(src), [onPress, src]);

  return (
    <TouchableOpacity onPress={onPressImage} testID="rich-content-image">
      <Image source={source} style={imageStyle} resizeMode="contain" />
    </TouchableOpacity>
  );
};

export default React.memo(ImagePreview);
