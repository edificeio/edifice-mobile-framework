import React, { useState } from 'react';
import { FlatList, TextInput, TouchableOpacity, View } from 'react-native';

import theme from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';
import { Svg } from '~/framework/components/picture';
import { SmallText } from '~/framework/components/text';
import { IFile, IFolder } from '~/framework/modules/workspace/model';
import { I18n } from '~/util/i18n';

import styles from './styles';

interface IWorkspaceFolderSelectorProps {
  data: IFolder[];
  defaultValue: string;
  excludeData: IFile[];
  onChangeValue: (value: string) => void;
}

/** The folders from the root of the tree to the one of `id` (empty if it isn't in the tree). */
const findPath = (data: IFolder[], id: string) => {
  const stack: IFolder[] = [];
  let going = true;

  const walker = (folders: IFolder[], innerId: string) => {
    folders.forEach((item: IFolder) => {
      if (!going) return;
      stack.push(item);
      if (item.id === innerId) {
        going = false;
      } else if (item.children) {
        walker(item.children, innerId);
      } else {
        stack.pop();
      }
    });
    if (going) stack.pop();
  };

  walker(data, id);
  return stack;
};

const folderKeyExtractor = (item: IFolder) => item.id;

export const WorkspaceFolderSelector = ({ data, defaultValue, excludeData, onChangeValue }: IWorkspaceFolderSelectorProps) => {
  const [currentValue, setCurrentValue] = useState<string>(defaultValue);
  const [searchValue, setSearchValue] = useState<string>('');

  const [expandedFolders, setExpandedFolders] = useState<string[]>(() => findPath(data, defaultValue).map(item => item.id));

  const onTapFolder = React.useCallback(
    ({ item }) => {
      setCurrentValue(item.id);
      if (expandedFolders.includes(item.id)) {
        setExpandedFolders(expandedFolders.filter(id => id !== item.id));
      } else {
        setExpandedFolders(expanded => [...expanded, item.id]);
      }
      onChangeValue(item.id);
    },
    [expandedFolders, onChangeValue],
  );

  const matchStackFilter = React.useCallback(
    item => {
      const matches = folder =>
        folder.name.toLowerCase().includes(searchValue.toLowerCase()) ||
        (folder.children && folder.children.reduce((acc, child) => acc || matches(child), false));
      return searchValue === '' || item.id === 'owner' || matches(item);
    },
    [searchValue],
  );

  const getFilters = (item: IFolder, value: string): IFolder[] => {
    const matchItem = item.name.toLowerCase().includes(value);
    const subItems = item.children
      ? item.children.reduce((acc, child) => [...acc, ...getFilters(child, value)], [] as IFolder[])
      : [];

    if (subItems.length > 0 || matchItem) return [item, ...subItems];
    return [];
  };

  const onSearch = (value: string) => {
    setSearchValue(value);
    if (value !== '') {
      const filteredItems = data.reduce((acc, child) => [...acc, ...getFilters(child, value.toLowerCase())], [] as IFolder[]);
      setExpandedFolders(filteredItems.map(item => item.id));
    }
  };

  const renderRow = React.useCallback(
    ({ item }) => {
      const rowStyle = [styles.rowContainer, currentValue === item.id ? styles.rowSelected : styles.row];
      const isParentOfSelection = defaultValue === item.id;
      const selectedFolders = excludeData.filter(exclude => exclude.isFolder);
      const allFoldersSelected = item.children.length === selectedFolders.length;

      if (!matchStackFilter(item) || excludeData.filter(exclude => item.id === exclude.id).length) return null;

      if (item.children && item.children.length && !(isParentOfSelection && allFoldersSelected)) {
        const isExpanded = expandedFolders.includes(item.id);
        const iconName = isExpanded ? 'ui-rafterDown' : 'ui-rafterRight';
        return (
          <View>
            <TouchableOpacity onPress={() => onTapFolder({ item })} style={rowStyle}>
              <Svg
                name={iconName}
                width={UI_SIZES.dimensions.width.smallPlus}
                height={UI_SIZES.dimensions.height.smallPlus}
                fill={theme.palette.secondary.regular}
              />
              <SmallText style={styles.nameText}>{item.name}</SmallText>
            </TouchableOpacity>
            {isExpanded ? (
              <FlatList
                data={[...item.children].sort((a: IFolder, b: IFolder) => a.name.localeCompare(b.name))}
                renderItem={renderRow}
                keyExtractor={folderKeyExtractor}
                style={styles.childList}
              />
            ) : null}
          </View>
        );
      }
      return (
        <TouchableOpacity onPress={() => onTapFolder({ item })} style={rowStyle}>
          <SmallText style={styles.nameText}>{item.name}</SmallText>
        </TouchableOpacity>
      );
    },
    [currentValue, defaultValue, excludeData, expandedFolders, matchStackFilter, onTapFolder],
  );

  return (
    <View>
      <TextInput
        style={styles.searchBarInput}
        value={searchValue}
        placeholder={I18n.get('workspace-filelist-search')}
        returnKeyType="search"
        clearButtonMode="while-editing"
        autoCorrect={false}
        spellCheck={false}
        onChangeText={onSearch}
      />
      <FlatList data={data} renderItem={renderRow} keyExtractor={folderKeyExtractor} style={styles.listContainer} />
    </View>
  );
};
