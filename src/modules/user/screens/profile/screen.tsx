import * as React from 'react';
import { Linking, Platform, TouchableOpacity, View } from 'react-native';

import Clipboard from '@react-native-clipboard/clipboard';
import { StackActions, type StaticScreenProps } from '@react-navigation/native';
// import BottomSheet from 'react-native-bottomsheet';
import { connect } from 'react-redux';
import { AnyAction } from 'redux';
import { ThunkDispatch } from 'redux-thunk';

import type { IntentUser } from '~/app/module-toolkit';
import { defineScreen, useNavigation } from '~/app/navigation-new';
import theme, { MoodName } from '~/app/theme';
import { TerciaryButton } from '~/framework/components/button';
import { ButtonLineGroup, LineButton } from '~/framework/components/buttons/line';
import TertiaryButton from '~/framework/components/buttons/tertiary';
import { UI_SIZES } from '~/framework/components/constants';
import { EmptyConnectionScreen } from '~/framework/components/empty-screens';
import { MenuAction } from '~/framework/components/menus/actions';
import CustomBottomSheetModal, { BottomSheetModalMethods } from '~/framework/components/modals/bottom-sheet';
import { Svg } from '~/framework/components/picture';
import ScrollView from '~/framework/components/scrollView';
import { BodyText, HeadingSText, SmallItalicText, SmallText } from '~/framework/components/text';
import { TextAvatar } from '~/framework/components/textAvatar';
import Toast from '~/framework/components/toast';
import { ContentLoader } from '~/framework/hooks/loader';
// ToDo(user-migration): `workspace` is a legacy module; the upload to the workspace should move out of it (later.md)
import { uploadWorkspaceFile } from '~/framework/modules/workspace/actions';
import { LocalFile } from '~/framework/util/fileHandler/models';
import { formatSource, Image } from '~/framework/util/media-deprecated';
import { isEmpty } from '~/framework/util/object';
import { withSession } from '~/modules/auth/hoc';
import { AccountType, type AuthActiveAccount } from '~/modules/auth/model';
import { assertSession, getSession } from '~/modules/auth/store/accounts';
import { profileUpdateAction } from '~/modules/user/actions';
import UserPlaceholderProfile from '~/modules/user/components/placeholder/profile';
import UserCard from '~/modules/user/components/user-card';
import { useUserIntent } from '~/modules/user/hooks';
import { HobbieItem, InfoPerson } from '~/modules/user/model';
import { getShowMottoMoodRight } from '~/modules/user/rights';
import { renderMoodPicture } from '~/modules/user/screens/profile/edit-moodmotto';
import { userService } from '~/modules/user/service';
import { I18n } from '~/util/i18n';

import styles from './styles';
import { ProfilePageProps, UserProfileScreenParams } from './types';

import { hobbiesItems, renderEmoji } from '.';

/** Whether the profile shown is the one of the connected user (no `userId`, or the user's own). */
const isOwnProfile = (userId: string | undefined, session: AuthActiveAccount | undefined) =>
  !(userId && userId !== session?.user.id);

const renderTextIcon = ({
  icon,
  onPress,
  show,
  showArrow,
  text,
  textEmpty,
}: {
  icon: string;
  text: string | undefined;
  textEmpty?: string;
  onPress?: () => any;
  show?: boolean;
  showArrow?: boolean;
}) => {
  if (isEmpty(text) && !show) return;
  const emptyText = textEmpty ?? I18n.get('user-profile-notSpecified');
  return (
    <LineButton
      title={isEmpty(text) ? emptyText : text!}
      icon={icon}
      {...(onPress && !isEmpty(text) ? { onPress } : null)}
      {...(isEmpty(text) ? { textStyle: styles.textEmpty } : null)}
      showArrow={showArrow}
    />
  );
};

const callPhoneNumber = tel => {
  const telWithoutSpaces = tel.replace(/\s/g, '');
  Linking.canOpenURL(`tel:${telWithoutSpaces}`)
    .then(supported => {
      if (supported) return Linking.openURL(`tel:${telWithoutSpaces}`);
      console.debug(`L'appel du numéro ${telWithoutSpaces} n'est pas supporté.`);
    })
    .catch(err => {
      console.error("Une erreur s'est produite lors de l'appel du numéro.", err);
    });
};

const UserProfileScreen = (props: ProfilePageProps) => {
  const { onUpdateAvatar, onUploadAvatar, onUploadAvatarError, route, session } = props;
  const navigation = useNavigation();
  const userId = route.params?.userId;

  const [updatingAvatar, setUpdatingAvatar] = React.useState<boolean>(false);
  const [userInfo, setUserInfo] = React.useState<undefined | InfoPerson>(undefined);
  const [family, setFamily] = React.useState<undefined | { relatedId: string | null; relatedName: string | null }[]>(undefined);
  const isMyProfile = React.useMemo(() => isOwnProfile(userId, session), [userId, session]);

  // What the edit screens gave back (`navigateAsync`), shown instead of what was loaded
  const [edited, setEdited] = React.useState<{
    description?: string;
    descriptionVisibility?: boolean;
    hobbies?: HobbieItem[];
    mood?: string;
    motto?: string;
  }>({});
  const descriptionVisibility = edited.descriptionVisibility ?? userInfo?.visibleInfos.includes('SHOW_HEALTH');
  const description = edited.description ?? userInfo?.health;
  const mood = edited.mood ?? userInfo?.mood;
  const motto = edited.motto ?? userInfo?.motto;
  const hobbies = edited.hobbies ?? userInfo?.hobbies;

  const onChangeAvatar = async (image: LocalFile) => {
    try {
      setUpdatingAvatar(true);
      const sc = await onUploadAvatar(image);
      await onUpdateAvatar(sc.url);
    } catch (err: any) {
      if (err.message === 'Error picking image') {
        Toast.showError(I18n.get('pickfile-error-storageaccess'));
      } else if (!(err instanceof Error)) {
        onUploadAvatarError();
      }
    } finally {
      setUpdatingAvatar(false);
    }
  };

  const onDeleteAvatar = async () => {
    try {
      setUpdatingAvatar(true);
      await onUpdateAvatar('');
    } catch {
      onUploadAvatarError();
    } finally {
      setUpdatingAvatar(false);
    }
  };

  const normalizeName = (name?: string | null) => (name ?? '').trim().toLowerCase();

  const init = async () => {
    const data = isMyProfile ? await userService.person.get() : await userService.person.get(userId);

    if (!isEmpty(data[0].relatedId)) {
      const seen = new Set<string>();

      const uniqueFamily = data
        .map(({ relatedId, relatedName }) => ({ relatedId, relatedName }))
        .filter(item => {
          const key = normalizeName(item.relatedName) || item.relatedId || '';
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });

      setFamily(uniqueFamily);
    }

    setUserInfo(data[0]);
  };

  // Writing a message is done by the module that declares it (`mails`), see `useUserIntent`: no button without one
  const sendMessage = useUserIntent('message');
  const onNewMessage = () => {
    if (!sendMessage || !userInfo) return;
    const user: IntentUser[] = [{ displayName: userInfo.displayName, id: userInfo.id, type: userInfo.type }];

    if (userInfo.type === AccountType.Student && !isEmpty(family) && session.user.type !== AccountType.Student) {
      // The relatives without id can't be written to
      const familyUser: IntentUser[] = (family ?? []).flatMap(item =>
        item.relatedId ? [{ displayName: item.relatedName ?? '', id: item.relatedId, type: AccountType.Relative }] : [],
      );

      showBottomMenu([
        { action: () => sendMessage(user), title: I18n.get('user-profile-sendMessage-student') },
        { action: () => sendMessage(familyUser), title: I18n.get('user-profile-sendMessage-relatives') },
        { action: () => sendMessage(user.concat(familyUser)), title: I18n.get('user-profile-sendMessage-relatives&student') },
      ]);
      return;
    }

    return sendMessage(user);
  };

  const openEditDescription = async () => {
    const result = await navigation.navigateAsync('user/profile/edit-description', {
      description,
      userId: userInfo!.id,
      visibility: descriptionVisibility,
    });
    if (result) setEdited(values => ({ ...values, description: result.description, descriptionVisibility: result.visibility }));
  };

  const openEditMoodMotto = async () => {
    const result = await navigation.navigateAsync('user/profile/edit-moodmotto', { mood, motto, userId: userInfo!.id });
    if (result) setEdited(values => ({ ...values, mood: result.mood, motto: result.motto }));
  };

  const openEditHobbies = async () => {
    const result = await navigation.navigateAsync('user/profile/edit-hobbies', { hobbies: hobbies ?? [], userId: userInfo!.id });
    if (result) setEdited(values => ({ ...values, hobbies: result }));
  };

  const renderUserCard = () => {
    const selfAvatar = isMyProfile ? session?.user.avatar : undefined;
    const userAvatar = userInfo?.id;
    return (
      <UserCard
        id={selfAvatar ? formatSource(`${session?.platform.url}${selfAvatar}`) : (userAvatar ?? '')}
        displayName={userInfo?.displayName}
        type={userInfo?.type}
        hasAvatar={!!session?.user.avatar}
        updatingAvatar={updatingAvatar}
        onChangeAvatar={onChangeAvatar.bind(this)}
        onDeleteAvatar={onDeleteAvatar.bind(this)}
        canEdit={isMyProfile}
        onPressInlineButton={sendMessage ? onNewMessage : undefined}
      />
    );
  };

  const renderPersonFamily = user => {
    if (
      (!isMyProfile && (session?.user.type === AccountType.Teacher || session?.user.type === AccountType.Personnel)) ||
      (isMyProfile && session?.user.type === AccountType.Relative)
    )
      return (
        <TouchableOpacity
          key={user.relatedId}
          style={styles.userFamily}
          onPress={() =>
            navigation.isFocused() && navigation.dispatch(StackActions.push('user/profile', { userId: user.relatedId! }))
          }>
          <TextAvatar userId={user.relatedId!} text={user.relatedName!} isHorizontal />
          <Svg
            style={styles.userFamilyIcon}
            name="ui-rafterRight"
            width={UI_SIZES.dimensions.width.mediumPlus}
            height={UI_SIZES.dimensions.height.mediumPlus}
            fill={theme.palette.accent.regular}
          />
        </TouchableOpacity>
      );
    return (
      <View key={user.relatedId} style={styles.userFamily}>
        <TextAvatar userId={user.relatedId!} text={user.relatedName!} isHorizontal />
      </View>
    );
  };

  const renderFamily = () => {
    if (userInfo?.type !== AccountType.Relative && userInfo?.type !== AccountType.Student) return;
    if (!isMyProfile && session?.user.type === AccountType.Student && userInfo?.type === AccountType.Relative) return;
    if (!isMyProfile && session?.user.type === AccountType.Student && userInfo?.type === AccountType.Student) return;
    return (
      <View style={styles.bloc}>
        <HeadingSText style={family ? {} : styles.blocTitle}>
          {userInfo?.type === AccountType.Student
            ? I18n.get(family?.length! > 1 ? 'user-profile-relatives' : 'user-profile-relative')
            : I18n.get(family?.length! > 1 ? 'user-profile-children' : 'user-profile-child')}
        </HeadingSText>
        {!isEmpty(family) ? (
          family?.map(user => renderPersonFamily(user))
        ) : (
          <View style={styles.emptyFamily}>
            <Svg
              name="ui-question"
              width={UI_SIZES.dimensions.width.largePlus}
              height={UI_SIZES.dimensions.width.largePlus}
              fill={theme.palette.grey.graphite}
              style={styles.emptyFamilyIcon}
            />
            <BodyText style={styles.textEmpty}>{I18n.get('user-profile-notSpecified')}</BodyText>
          </View>
        )}
      </View>
    );
  };

  const renderStructures = () => {
    const schools: string[] = [];
    let classes: any[] = [];
    userInfo?.schools.forEach(school => {
      schools.push(school.name);
      classes = classes.concat(school.classes);
    });
    return (
      <View style={styles.bloc}>
        <HeadingSText style={styles.blocTitle}>
          {I18n.get(schools.length > 1 ? 'user-profile-structures' : 'user-profile-structure')}
        </HeadingSText>
        <ButtonLineGroup>
          {renderTextIcon({
            icon: 'ui-school',
            onPress:
              schools.length > 1
                ? () => navigation.navigate('user/profile/structures', { structures: userInfo!.schools })
                : undefined,
            showArrow: true,
            text: `${
              schools[0] +
              (schools.length > 1
                ? ' + ' +
                  (schools.length - 1) +
                  ' ' +
                  I18n.get(schools.length > 2 ? 'user-profile-structures' : 'user-profile-structure').toLowerCase()
                : '')
            }`,
          })}
          {renderTextIcon({
            icon: 'ui-class',
            onPress:
              classes.length > 1
                ? () => navigation.navigate('user/profile/structures', { structures: userInfo!.schools })
                : undefined,
            show: true,
            showArrow: true,
            text: !isEmpty(classes)
              ? `${
                  classes[0] +
                  (classes.length > 1
                    ? ' + ' +
                      (classes.length - 1) +
                      ' ' +
                      I18n.get(classes.length > 2 ? 'user-profile-classes' : 'user-profile-class')
                    : '')
                }`
              : '',
            textEmpty: I18n.get('user-profile-classEmpty'),
          })}
        </ButtonLineGroup>
      </View>
    );
  };

  const renderPersonnalInfos = () => {
    if (
      isEmpty(userInfo?.birthdate) &&
      isEmpty(userInfo?.email) &&
      isEmpty(userInfo?.tel) &&
      isEmpty(userInfo?.mobile) &&
      !isMyProfile
    )
      return;
    return (
      <View style={styles.bloc}>
        <HeadingSText style={styles.blocTitle}>{I18n.get('user-profile-personnalInfos')}</HeadingSText>
        <ButtonLineGroup>
          {renderTextIcon({
            icon: 'ui-anniversary',
            show: isMyProfile,
            text: userInfo?.birthdate ? userInfo?.birthdate.format('D MMMM Y') : undefined,
          })}
          {renderTextIcon({
            icon: 'ui-mail',
            onPress: () =>
              showBottomMenu([{ action: () => Clipboard.setString(userInfo?.email!), title: I18n.get('user-profile-copyEmail') }]),
            show: isMyProfile,
            showArrow: false,
            text: userInfo?.email,
          })}
          {renderTextIcon({
            icon: 'ui-phone',
            onPress: () =>
              Platform.OS === 'ios'
                ? callPhoneNumber(userInfo?.tel)
                : showBottomMenu([
                    { action: () => callPhoneNumber(userInfo?.tel), title: I18n.get('user-profile-call') + ' ' + userInfo?.tel },
                  ]),
            show: isMyProfile,
            showArrow: false,
            text: userInfo?.tel ?? undefined,
          })}
          {renderTextIcon({
            icon: 'ui-smartphone',
            onPress: () =>
              Platform.OS === 'ios'
                ? callPhoneNumber(userInfo?.mobile)
                : showBottomMenu([
                    {
                      action: () => callPhoneNumber(userInfo?.mobile),
                      title: I18n.get('user-profile-call') + ' ' + userInfo?.mobile,
                    },
                  ]),
            show: isMyProfile,
            showArrow: false,
            text: userInfo?.mobile,
          })}
        </ButtonLineGroup>
      </View>
    );
  };

  const renderAbout = () => {
    if (!isMyProfile && isEmpty(userInfo?.health)) return;
    return (
      <View style={styles.bloc}>
        <View style={styles.blocTitle}>
          <HeadingSText>{I18n.get('user-profile-about')}</HeadingSText>
          {isMyProfile ? <TertiaryButton text={I18n.get('common-edit')} action={openEditDescription} /> : null}
        </View>
        {description ? (
          <SmallText>{description}</SmallText>
        ) : (
          <SmallText style={styles.textEmpty}>{I18n.get('user-profile-about-empty')}</SmallText>
        )}
      </View>
    );
  };

  const renderMoodMotto = () => {
    if (isMyProfile && !getShowMottoMoodRight(props.session)) return;
    if ((isEmpty(userInfo?.mood) || userInfo?.mood === 'default') && isEmpty(userInfo?.motto) && !isMyProfile) return;
    const moodName = mood && Object.keys(theme.moods).includes(mood) ? (mood as MoodName) : 'default';
    return (
      <View style={styles.bloc}>
        <View style={styles.blocTitle}>
          <HeadingSText>{I18n.get('user-profile-mood-motto')}</HeadingSText>
          {isMyProfile ? <TertiaryButton text={I18n.get('common-edit')} action={openEditMoodMotto} /> : null}
        </View>
        <View style={styles.moodMotto}>
          <View style={styles.mood}>
            <Image source={renderMoodPicture[theme.level][moodName]} style={styles.moodPicture} />
            <SmallText style={isEmpty(mood) || mood === 'default' ? styles.textEmpty : {}}>
              {I18n.get(theme.moods[moodName].label)}
            </SmallText>
          </View>
          {isEmpty(motto) ? (
            <SmallItalicText style={[styles.motto, styles.textEmpty]}>
              {I18n.get(isMyProfile ? 'user-profile-mottoEmpty' : 'user-profile-notSpecified')}
            </SmallItalicText>
          ) : (
            <SmallItalicText style={styles.motto}>{`"${motto}"`}</SmallItalicText>
          )}
        </View>
      </View>
    );
  };

  const renderHobbies = () => {
    let emptyHobbie = '';
    hobbiesItems.forEach(hobbie => {
      const index = hobbies?.findIndex(hobbieItem => hobbieItem.category === hobbie);
      if (index === -1 || (index! >= 0 && hobbies![index!].values === '')) emptyHobbie += `${renderEmoji[hobbie]} `;
    });
    return (
      <View style={styles.bloc}>
        <View style={styles.blocTitle}>
          <HeadingSText>{I18n.get('user-profile-hobbies')}</HeadingSText>
          {isMyProfile ? <TertiaryButton text={I18n.get('common-edit')} action={openEditHobbies} /> : null}
        </View>

        <View style={styles.hobbies}>
          {hobbies!.map(hobbie =>
            hobbie.values ? (
              <View style={styles.hobbie} key={hobbie.category}>
                <SmallText>{`${renderEmoji[hobbie.category]} `}</SmallText>
                <SmallText style={styles.hobbieValue}>{`${hobbie.values}`}</SmallText>
              </View>
            ) : null,
          )}
          {!isEmpty(emptyHobbie) ? (
            <View style={styles.hobbie}>
              <SmallText style={styles.textEmpty}>
                {`${
                  emptyHobbie +
                  I18n.get(emptyHobbie.length > 3 ? 'user-profile-notSpecified-multiple' : 'user-profile-notSpecified') // check length > 2 bc are emoji (2) + 1 space
                }`}
              </SmallText>
            </View>
          ) : null}
        </View>
      </View>
    );
  };

  const bottomSheetRef = React.useRef<BottomSheetModalMethods>(null);
  const [bottomSheetItems, setBottomSheetItems] = React.useState<MenuAction[]>([]);

  const showBottomMenu = React.useCallback((actions: MenuAction[]) => {
    actions.push({
      action: () => {},
      title: I18n.get('common-cancel'),
    });
    setBottomSheetItems(actions);
    bottomSheetRef.current?.present();
  }, []);

  const renderPage = () => {
    return (
      <ScrollView style={styles.page}>
        {renderUserCard()}
        {theme.is1D ? renderMoodMotto() : null}
        {renderFamily()}
        {renderStructures()}
        {renderPersonnalInfos()}
        {renderAbout()}
        {theme.is1D ? null : renderMoodMotto()}
        {renderHobbies()}
      </ScrollView>
    );
  };

  return (
    <>
      <ContentLoader
        loadContent={init}
        renderContent={renderPage}
        renderError={() => <EmptyConnectionScreen />}
        renderLoading={() => <UserPlaceholderProfile />}
      />
      <CustomBottomSheetModal ref={bottomSheetRef}>
        <View style={styles.bottomSheet}>
          {bottomSheetItems.map(action => (
            <TerciaryButton
              text={action.title}
              icon={action.icon?.[Platform.OS]}
              onPress={() => {
                action.action();
                bottomSheetRef.current?.dismiss();
              }}
              disabled={action.disabled}
              testID={action.testID ?? 'button'}
              key={action.title}
            />
          ))}
        </View>
      </CustomBottomSheetModal>
    </>
  );
};

const uploadAvatarError = () => {
  Toast.showError(I18n.get('user-profile-changeavatar-error-upload'));
};

const uploadAvatarAction = (avatar: LocalFile) => async (_dispatch: ThunkDispatch<any, any, any>) => {
  try {
    return await uploadWorkspaceFile(assertSession(), avatar, {});
  } catch {
    _dispatch(uploadAvatarError());
  }
};

const UserProfileScreenConnected = withSession<StaticScreenProps<UserProfileScreenParams>>(
  connect(undefined, (dispatch: ThunkDispatch<any, void, AnyAction>) => ({
    onUpdateAvatar: (imageWorkspaceUrl: string) =>
      dispatch(profileUpdateAction({ avatar: imageWorkspaceUrl })) as unknown as Promise<void>,
    onUploadAvatar: (avatar: LocalFile) => dispatch(uploadAvatarAction(avatar)),
    onUploadAvatarError: () => dispatch(uploadAvatarError()),
  }))(UserProfileScreen),
);
UserProfileScreenConnected.displayName = 'UserProfileScreenConnected';

export default defineScreen({
  options: ({ route }) => ({
    title: isOwnProfile(route.params?.userId, getSession())
      ? I18n.get('user-profile-appname')
      : I18n.get('user-profile-appname-externe'),
  }),
  screen: UserProfileScreenConnected,
});
