import * as React from 'react';
import { TouchableOpacity, View } from 'react-native';

import moment from 'moment';

import { ListItem } from '~/framework/components/listItem';
import { CaptionText, SmallText } from '~/framework/components/text';
import { renderIcon } from '~/framework/modules/workspace/components/file-icon';
import { Filter, IFile } from '~/framework/modules/workspace/model';
import { displayPastDate } from '~/framework/util/date';
import { I18n } from '~/util/i18n';

import styles from './styles';

interface IWorkspaceFileListItemProps {
  item: IFile;
  isDisabled?: boolean;
  isSelected?: boolean;
  onLongPress?: (file: IFile) => void;
  onPress?: (file: IFile) => void;
}

export const WorkspaceFileListItem = React.memo(function WorkspaceFileListItemComponent({
  isDisabled,
  isSelected,
  item,
  onLongPress,
  onPress,
}: IWorkspaceFileListItemProps) {
  const { contentType, date, id, isFolder, name, ownerName, parentId } = item;
  const onPressCallback = React.useCallback(() => {
    if (onPress) onPress(item);
  }, [item, onPress]);
  const onLongPressCallback = React.useCallback(() => {
    if (item.parentId !== 'root') {
      if (onLongPress) onLongPress(item);
    }
  }, [item, onLongPress]);
  const longOwnerName = `${I18n.get('common-by').toLowerCase()} ${ownerName}`;
  return (
    <TouchableOpacity onPress={onPressCallback} onLongPress={onLongPressCallback} disabled={isDisabled}>
      <ListItem
        // `ListItem` takes one style object, not an array
        style={{ ...styles.item, ...(isSelected && styles.itemSelected), ...(isDisabled && styles.itemDisabled) }}
        leftElement={renderIcon(id, isFolder, name, contentType)}
        rightElement={
          <View style={styles.centerPanel}>
            <SmallText numberOfLines={1}>{name}</SmallText>
            {parentId !== Filter.ROOT ? (
              <View style={styles.dateContainer}>
                <CaptionText numberOfLines={1} style={styles.captionText}>
                  {displayPastDate(moment(date))}
                </CaptionText>
                <CaptionText numberOfLines={1} style={styles.captionText}>
                  {longOwnerName}
                </CaptionText>
              </View>
            ) : null}
          </View>
        }
      />
    </TouchableOpacity>
  );
});
