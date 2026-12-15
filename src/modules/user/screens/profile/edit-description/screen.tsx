import * as React from 'react';

import { type StaticScreenProps, useNavigation } from '@react-navigation/native';

import {
  defineModal,
  headerAction,
  headerRightActions,
  type ScreenPromiseParams,
  useConfirmRemove,
  useScreenPromise,
} from '~/app/navigation-new';
import theme from '~/app/theme';
import IconButton from '~/framework/components/buttons/icon';
import InputContainer from '~/framework/components/inputs/container';
import MultilineTextInput from '~/framework/components/inputs/multiline';
import { KeyboardPageView } from '~/framework/components/page';
import Toast from '~/framework/components/toast';
import { userService } from '~/modules/user/service';
import { I18n } from '~/util/i18n';

import styles from './styles';

/** Gives back the saved description and its visibility to the profile (see `navigateAsync`). */
export type UserEditDescriptionScreenParams = ScreenPromiseParams<
  { userId: string; description?: string; visibility?: boolean },
  { description?: string; visibility: boolean }
>;

const UserEditDescriptionScreen = ({ route }: StaticScreenProps<UserEditDescriptionScreenParams>) => {
  const navigation = useNavigation();
  const { resolve } = useScreenPromise(route);
  const { userId } = route.params;

  const [description, setDescription] = React.useState<string>();
  const [isSending, setIsSending] = React.useState<boolean>(false);
  // Set at once on a save, unlike `isSending` (read by the header button only once rendered again): a second tap on ✓ is ignored
  const isSendingRef = React.useRef(false);
  const [visibility, setVisibility] = React.useState<boolean>(route.params.visibility ?? false);

  const onChangeVisibility = () => {
    setVisibility(!visibility);
  };

  const onSaveDescription = React.useCallback(async () => {
    if (isSendingRef.current) return;
    // Nothing changed: the profile gets nothing back. (`return` added: `resolve` leaves the screen too, it would go back twice.)
    if (description === route.params.description && visibility === route.params.visibility) return navigation.goBack();
    const newVisibility = visibility ? 'public' : 'prive';
    try {
      isSendingRef.current = true;
      setIsSending(true);

      const body = JSON.stringify({ health: description?.trim() });
      await userService.person.put(userId, body);
      await userService.person.editHealthVisibility(newVisibility);
      resolve({ description: description?.trim(), visibility });
      Toast.showSuccess(I18n.get('user-profile-toast-editAboutSuccess'));
    } catch {
      Toast.showError(I18n.get('toast-error-text'));
    } finally {
      isSendingRef.current = false;
      setIsSending(false);
    }
  }, [description, navigation, resolve, route.params.description, route.params.visibility, userId, visibility]);

  useConfirmRemove(route.params.description !== description && !isSending, {
    text: I18n.get('user-profile-preventremove-text'),
    title: I18n.get('user-profile-preventremove-title'),
  });

  React.useLayoutEffect(() => {
    navigation.setOptions(
      headerRightActions(
        headerAction({
          icon: { android: 'ui-check', ios: { name: 'checkmark', type: 'sfSymbol' } },
          label: I18n.get('common-save'),
          onPress: onSaveDescription,
          testID: 'user-edit-description-save',
        }),
      ),
    );
  }, [navigation, onSaveDescription]);

  React.useEffect(() => {
    setDescription(route.params.description);
  }, []);

  return (
    <KeyboardPageView style={styles.page} scrollable gutters>
      <InputContainer
        label={{ text: 'Description' }}
        input={
          <MultilineTextInput
            placeholder={I18n.get('user-profile-about-empty')}
            numberOfLines={15}
            value={description}
            onChangeText={txt => setDescription(txt)}
          />
        }
      />
      <IconButton
        icon={visibility ? 'ui-internet' : 'ui-lock'}
        color={theme.palette.grey.black}
        action={onChangeVisibility}
        style={styles.buttonVisibility}
      />
    </KeyboardPageView>
  );
};

export default defineModal({
  options: () => ({ presentation: 'fullScreenModal', title: I18n.get('user-profile-about') }),
  screen: UserEditDescriptionScreen,
});
