import * as React from 'react';
import { Alert, Image, ScrollView, TouchableOpacity, View } from 'react-native';

import { type StaticScreenProps, useNavigation } from '@react-navigation/native';

import {
  defineModal,
  headerAction,
  headerRightActions,
  type ScreenPromiseParams,
  useConfirmRemove,
  useScreenPromise,
} from '~/app/navigation-new';
import theme, { MoodName } from '~/app/theme';
import { UI_SIZES } from '~/framework/components/constants';
import InputContainer from '~/framework/components/inputs/container';
import MultilineTextInput from '~/framework/components/inputs/multiline';
import { KeyboardPageView } from '~/framework/components/page';
import { CaptionText } from '~/framework/components/text';
import Toast from '~/framework/components/toast';
import { userService } from '~/modules/user/service';
import { I18n } from '~/util/i18n';

import styles from './styles';

import { renderMoodPicture } from '.';

/** Gives back the saved mood and motto to the profile (see `navigateAsync`). */
export type UserEditMoodMottoScreenParams = ScreenPromiseParams<
  { userId: string; mood?: string; motto?: string },
  { mood?: string; motto?: string }
>;

const UserEditMoodMottoScreen = ({ route }: StaticScreenProps<UserEditMoodMottoScreenParams>) => {
  const navigation = useNavigation();
  const { resolve } = useScreenPromise(route);
  const { userId } = route.params;

  const [mood, setMood] = React.useState<string>();
  const [motto, setMotto] = React.useState<string>();
  const [isSending, setIsSending] = React.useState<boolean>(false);
  // Set at once on a save, unlike `isSending` (read by the header button only once rendered again): a second tap on ✓ is ignored
  const isSendingRef = React.useRef(false);

  const alertAlreadyShownRef = React.useRef(false);

  const scrollViewRef = React.useRef<ScrollView>(null);

  const moods: MoodName[] = ['default', 'happy', 'proud', 'dreamy', 'love', 'tired', 'angry', 'worried', 'sick', 'joker', 'sad'];

  const widthMood = React.useMemo(() => (UI_SIZES.screen.width - 2 * UI_SIZES.spacing.medium - 3 * UI_SIZES.spacing.small) / 4, []);

  const onSaveMoodMotto = React.useCallback(async () => {
    if (isSendingRef.current) return;
    // Nothing changed: the profile gets nothing back. (`return` added: `resolve` leaves the screen too, it would go back twice.)
    if (mood === route.params.mood && motto === route.params.motto) return navigation.goBack();
    try {
      isSendingRef.current = true;
      setIsSending(true);

      const body = JSON.stringify({ mood, motto: motto?.trim() });
      await userService.person.put(userId, body);
      resolve({ mood, motto: motto?.trim() });
      Toast.showSuccess(I18n.get('user-profile-toast-editMoodMottoSuccess'));
    } catch {
      Toast.showError(I18n.get('toast-error-text'));
    } finally {
      isSendingRef.current = false;
      setIsSending(false);
    }
  }, [mood, motto, navigation, resolve, route.params.mood, route.params.motto, userId]);

  const onFocusMottoInput = () => {
    if (alertAlreadyShownRef.current) return;
    Alert.alert(I18n.get('user-profile-editMoodMotto-alerttitle'), I18n.get('user-profile-editMoodMotto-alerttext'), [
      {
        onPress: () => setTimeout(() => scrollViewRef.current?.scrollToEnd(), 500),
        text: I18n.get('user-profile-editMoodMotto-alertbutton'),
      },
    ]);
    alertAlreadyShownRef.current = true;
  };

  const renderMoodItem = (moodValue: MoodName) => {
    return (
      <TouchableOpacity
        style={[styles.mood, { width: widthMood }, moodValue === mood ? styles.moodActive : null]}
        onPress={() => setMood(moodValue)}>
        <Image source={renderMoodPicture[theme.level][moodValue]} style={styles.moodPicture} />
        <CaptionText>{I18n.get(theme.moods[moodValue].label).toLowerCase()}</CaptionText>
      </TouchableOpacity>
    );
  };

  useConfirmRemove((route.params.mood !== mood || route.params.motto !== motto) && !isSending, {
    text: I18n.get('user-profile-preventremove-text'),
    title: I18n.get('user-profile-preventremove-title'),
  });

  React.useLayoutEffect(() => {
    navigation.setOptions(
      headerRightActions(
        headerAction({
          icon: { android: 'ui-check', ios: { name: 'checkmark', type: 'sfSymbol' } },
          label: I18n.get('common-save'),
          onPress: onSaveMoodMotto,
          testID: 'user-edit-moodmotto-save',
        }),
      ),
    );
  }, [navigation, onSaveMoodMotto]);

  React.useEffect(() => {
    setMood(route.params.mood);
    setMotto(route.params.motto);
  }, [route.params.mood, route.params.motto]);

  return (
    <KeyboardPageView style={styles.page}>
      <ScrollView ref={scrollViewRef} showsVerticalScrollIndicator={false} bounces={false} style={styles.scrollview}>
        <InputContainer
          label={{ text: I18n.get('user-profile-mood') }}
          input={<View style={styles.moods}>{moods.map(item => renderMoodItem(item))}</View>}
        />
        <InputContainer
          label={{ text: I18n.get('user-profile-motto') }}
          style={styles.mottoInput}
          input={
            <MultilineTextInput
              placeholder={I18n.get('user-profile-mottoEmpty')}
              value={motto}
              numberOfLines={4}
              onChangeText={txt => setMotto(txt)}
              maxLength={75}
              onFocus={onFocusMottoInput}
              // annotation={`${motto ? motto.length : '0'}/75`}
              // annotationStyle={styles.annotationMotto}
            />
          }
        />
      </ScrollView>
    </KeyboardPageView>
  );
};

export default defineModal({
  options: () => ({ presentation: 'fullScreenModal', title: I18n.get('user-profile-mood-motto') }),
  screen: UserEditMoodMottoScreen,
});
