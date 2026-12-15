import React from 'react';

import type { StaticScreenProps } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import type { AnyAction } from 'redux';
import type { ThunkDispatch } from 'redux-thunk';

import { defineScreen, type StackNavigation, useNavigation } from '~/app/navigation-new';
import type { IGlobalState } from '~/app/store';
import { EmptyConnectionScreen } from '~/framework/components/empty-screens';
import { LoadingIndicator } from '~/framework/components/loading';
import Toast from '~/framework/components/toast';
import { containsKey } from '~/framework/util/object';
import { withSession } from '~/modules/auth/hoc';
import service from '~/modules/auth/service';
import VerifyMobileScreenTemplate, { getEditMobileTexts } from '~/modules/auth/templates/verify-mobile';
import { profileUpdateAction } from '~/modules/user/actions';
import { I18n } from '~/util/i18n';

/**
 * The user gives its new mobile. If the platform verifies the mobiles, a code is sent by SMS, to type in the next screen
 * (`user/change-mobile-code`); otherwise the mobile is saved at once.
 */
const UserChangeMobileScreen = withSession<StaticScreenProps<undefined>>(function ({ session }) {
  const navigation = useNavigation<StackNavigation>();
  const dispatch = useDispatch<ThunkDispatch<IGlobalState, void, AnyAction>>();

  // Web 4.8+ compliance: mobile verification APIs are available if /auth/user/requirements contains the needRevalidateMobile field
  const [needsVerification, setNeedsVerification] = React.useState<boolean | undefined>(undefined);
  const [isError, setIsError] = React.useState(false);
  React.useEffect(() => {
    service.requirements
      .getState(session)
      .then(neededRequirements => setNeedsVerification(containsKey(neededRequirements as object, 'needRevalidateMobile')))
      .catch(() => setIsError(true));
  }, [session]);

  const onSubmit = React.useCallback(
    async (mobile: string) => {
      if (needsVerification) {
        await service.mobileValidation.requestCode(session, mobile);
        navigation.navigate('user/change-mobile-code', { mobile });
      } else {
        await dispatch(profileUpdateAction({ mobile }));
        navigation.goBack();
        Toast.showSuccess(I18n.get('auth-change-mobile-edit-toast'));
      }
    },
    [dispatch, navigation, needsVerification, session],
  );

  if (isError) return <EmptyConnectionScreen />;
  if (needsVerification === undefined) return <LoadingIndicator />;
  return <VerifyMobileScreenTemplate confirmLeaveWhenEdited onSubmit={onSubmit} texts={getEditMobileTexts(needsVerification)} />;
});
UserChangeMobileScreen.displayName = 'UserChangeMobileScreen';

export default defineScreen({
  options: () => ({ title: I18n.get('user-page-editmobile') }),
  screen: UserChangeMobileScreen,
});
