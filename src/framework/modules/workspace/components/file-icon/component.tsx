import * as React from 'react';

import theme from '~/app/theme';
import { Icon } from '~/framework/components/picture';
import { getFileIcon } from '~/framework/modules/workspace/model/business';
import { formatSource, Image } from '~/framework/util/media-deprecated';
import { getSession } from '~/modules/auth/store/accounts';
import ImageOptional from '~/ui/ImageOptional';

import styles from './styles';

const UnavailableIcon = () => <Icon color={theme.palette.grey.cloudy} size={46} name="picture" />;

export const renderIcon = (id: string | null, isFolder: boolean, name: string, contentType: string | undefined): any => {
  const icon = getFileIcon({ contentType, id: id ?? '', isFolder, name });
  const session = getSession();

  if (icon) {
    return <Icon color={theme.palette.grey.grey} size={50} name={icon} />;
  } else {
    const uri = `${session?.platform.url}/workspace/document/${id}?thumbnail=120x120`;
    return (
      <ImageOptional
        style={styles.thumbnail}
        imageComponent={Image}
        errorComponent={<UnavailableIcon />}
        source={formatSource(uri)}
      />
    );
  }
};
