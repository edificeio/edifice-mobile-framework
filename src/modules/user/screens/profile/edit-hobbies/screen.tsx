import * as React from 'react';
import { Keyboard, Platform } from 'react-native';

import { type StaticScreenProps, useNavigation } from '@react-navigation/native';

import {
  defineModal,
  headerAction,
  headerRightActions,
  type ScreenPromiseParams,
  useConfirmRemove,
  useScreenPromise,
} from '~/app/navigation-new';
import { UI_SIZES } from '~/framework/components/constants';
import InputContainer from '~/framework/components/inputs/container';
import TextInput from '~/framework/components/inputs/text';
import FlatList from '~/framework/components/list/flat-list';
import { KeyboardPageView } from '~/framework/components/page';
import Toast from '~/framework/components/toast';
import { type HobbieItem, HobbieVisibility } from '~/modules/user/model';
import { userService } from '~/modules/user/service';
import { I18n } from '~/util/i18n';

import styles from './styles';
import type { ObjectHobbies } from './types';

/** Gives back the saved hobbies to the profile (see `navigateAsync`). */
export type UserEditHobbiesScreenParams = ScreenPromiseParams<{ userId: string; hobbies: HobbieItem[] }, HobbieItem[]>;

const i18nHobbies = {
  animals: {
    empty: 'user-profile-editHobbies-emptyanimals',
    title: 'user-profile-editHobbies-animals',
  },
  books: {
    empty: 'user-profile-editHobbies-emptybooks',
    title: 'user-profile-editHobbies-books',
  },
  cinema: {
    empty: 'user-profile-editHobbies-emptycinema',
    title: 'user-profile-editHobbies-cinema',
  },
  music: {
    empty: 'user-profile-editHobbies-emptymusic',
    title: 'user-profile-editHobbies-music',
  },
  places: {
    empty: 'user-profile-editHobbies-emptyplaces',
    title: 'user-profile-editHobbies-places',
  },
  sport: {
    empty: 'user-profile-editHobbies-emptysport',
    title: 'user-profile-editHobbies-sport',
  },
};

const UserEditHobbiesScreen = ({ route }: StaticScreenProps<UserEditHobbiesScreenParams>) => {
  const navigation = useNavigation();
  const { resolve } = useScreenPromise(route);
  const { userId } = route.params;

  const [initialHobbies, setInitialHobbies] = React.useState<ObjectHobbies>();
  const [hobbies, setHobbies] = React.useState<ObjectHobbies>();
  const [isSending, setIsSending] = React.useState<boolean>(false);
  // Set at once on a save, unlike `isSending` (read by the header button only once rendered again): a second tap on ✓ is ignored
  const isSendingRef = React.useRef(false);
  const [indexHobbie, setIndexHobbie] = React.useState<number>();

  const flatListRef: { current: any } = React.useRef<typeof FlatList>(null);
  const inputRefs: any[] = [];

  const init = () => {
    const ObjectHobbies = route.params.hobbies.reduce((acc, obj) => {
      const { category, values, visibility } = obj;
      acc[category] = { values, visibility };
      return acc;
    }, {});
    setInitialHobbies(ObjectHobbies);
    setHobbies(ObjectHobbies);
  };

  const handleChangeText = (text, category) => {
    const newHobbies = { ...hobbies };
    newHobbies[category].values = text;
    setHobbies(newHobbies);
  };

  const handleChangeVisibility = (visibility, category) => {
    const newVisibility = visibility === HobbieVisibility.PUBLIC ? HobbieVisibility.PRIVE : HobbieVisibility.PUBLIC;
    const newHobbies = { ...hobbies };
    newHobbies[category].visibility = newVisibility;
    setHobbies(newHobbies);
  };

  const onSubmitEditingInput = index => {
    if (index === route.params.hobbies.length - 1) return;
    return inputRefs[index + 1].focus();
  };

  const onFocusInput = index => {
    setIndexHobbie(index);
    if (Platform.OS !== 'ios') {
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({
          index,
          viewPosition: 1,
        });
      }, 100);
    }
  };

  const onSaveHobbies = React.useCallback(async () => {
    if (isSendingRef.current) return;
    // Nothing changed: the profile gets nothing back. (`return` added: `resolve` leaves the screen too, it would go back twice.)
    if (initialHobbies === hobbies) return navigation.goBack();
    try {
      isSendingRef.current = true;
      setIsSending(true);
      const arrayHobbies = Object.keys(hobbies!).map(category => ({
        category,
        values: hobbies![category].values.trim(),
        visibility: hobbies![category].visibility,
      }));
      const body = JSON.stringify({ hobbies: arrayHobbies });
      await userService.person.put(userId, body);
      resolve(arrayHobbies);
      Toast.showSuccess(I18n.get('user-profile-toast-editHobbiesSuccess'));
    } catch {
      Toast.showError(I18n.get('toast-error-text'));
    } finally {
      isSendingRef.current = false;
      setIsSending(false);
    }
  }, [hobbies, initialHobbies, navigation, resolve, userId]);

  const renderInput = (item, index) => {
    return (
      <InputContainer
        style={styles.inputContainer}
        label={{ text: I18n.get(i18nHobbies[item.category].title) }}
        input={
          <TextInput
            placeholder={I18n.get(i18nHobbies[item.category].empty)}
            value={hobbies![item.category].values}
            toggleIconOn={hobbies![item.category].visibility === HobbieVisibility.PRIVE ? 'ui-lock' : 'ui-internet'}
            toggleIconOff={hobbies![item.category].visibility === HobbieVisibility.PRIVE ? 'ui-lock' : 'ui-internet'}
            onChangeText={txt => handleChangeText(txt, item.category)}
            onToggle={() => handleChangeVisibility(hobbies![item.category].visibility, item.category)}
            onSubmitEditing={() => onSubmitEditingInput(index)}
            onFocus={() => onFocusInput(index)}
            ref={element => (inputRefs[index] = element)}
            returnKeyType={index + 1 === route.params.hobbies.length ? 'done' : 'next'}
          />
        }
      />
    );
  };

  const renderInputs = () => {
    if (!hobbies) return;
    return (
      <FlatList
        ref={flatListRef}
        keyboardShouldPersistTaps="handled"
        data={route.params.hobbies}
        removeClippedSubviews={false}
        renderItem={({ index, item }) => renderInput(item, index)}
        showsVerticalScrollIndicator={false}
        initialNumToRender={route.params.hobbies.length}
        keyExtractor={item => item.category}
        bounces={false}
      />
    );
  };

  useConfirmRemove(initialHobbies !== hobbies && !isSending, {
    text: I18n.get('user-profile-preventremove-text'),
    title: I18n.get('user-profile-preventremove-title'),
  });

  React.useLayoutEffect(() => {
    navigation.setOptions(
      headerRightActions(
        headerAction({
          icon: { android: 'ui-check', ios: { name: 'checkmark', type: 'sfSymbol' } },
          label: I18n.get('common-save'),
          onPress: onSaveHobbies,
          testID: 'user-edit-hobbies-save',
        }),
      ),
    );
  }, [navigation, onSaveHobbies]);

  React.useEffect(() => {
    if (Platform.OS === 'ios') {
      const keyboardSubscription = Keyboard.addListener('keyboardDidShow', () => {
        setTimeout(() => {
          if (indexHobbie !== undefined && indexHobbie > -1) {
            flatListRef.current?.scrollToIndex({
              index: indexHobbie,
              viewOffset: -UI_SIZES.spacing.medium,
              viewPosition: 1,
            });
          }
        }, 50);
      });
      return () => keyboardSubscription.remove();
    }
  }, [indexHobbie]);

  React.useEffect(() => {
    init();
  }, []);

  return (
    <KeyboardPageView scrollable style={styles.page}>
      {renderInputs()}
    </KeyboardPageView>
  );
};

export default defineModal({
  options: () => ({ presentation: 'fullScreenModal', title: I18n.get('user-profile-hobbies') }),
  screen: UserEditHobbiesScreen,
});
