import * as React from 'react';
import { TouchableOpacity } from 'react-native';

import { I18n } from '~/util/i18n';
import { Image } from '~/framework/modules/media';
import { sessionImageSource } from '~/framework/util/transport';

import { getImageStyle } from './styles';
import { ImagePreviewProps } from './types';

const ImagePreview = ({ alt, declaredSize, onPress, src }: Readonly<ImagePreviewProps>) => {
  const source = React.useMemo(() => sessionImageSource({ uri: src }), [src]);
  const imageStyle = React.useMemo(() => getImageStyle(declaredSize), [declaredSize]);

  const onPressImage = React.useCallback(() => onPress(src), [onPress, src]);

  return (
    <TouchableOpacity
      accessibilityRole="imagebutton"
      accessibilityLabel={alt || I18n.get('richtextviewer-image-a11y')}
      accessibilityHint={I18n.get('richtextviewer-openimage-a11yhint')}
      onPress={onPressImage}
      testID="rich-content-image">
      <Image source={source} style={imageStyle} resizeMode="contain" />
    </TouchableOpacity>
  );
};

export default React.memo(ImagePreview);
