import * as React from 'react';
import { Keyboard, ScrollView, View } from 'react-native';

import { KeyboardAwareScrollView, KeyboardAwareScrollViewRef } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { I18n } from '~/app/i18n';
import theme from '~/app/theme';
import DefaultButton from '~/framework/components/buttons/default';
import PrimaryButton from '~/framework/components/buttons/primary';
import { UI_SIZES } from '~/framework/components/constants';
import InputContainer from '~/framework/components/inputs/container';
import PasswordInput from '~/framework/components/inputs/password';
import TextInput from '~/framework/components/inputs/text';
import { PFLogo } from '~/framework/components/pfLogo';
import { Svg } from '~/framework/components/picture';
import { BodyText, HeadingXSText } from '~/framework/components/text';
import { AuthActiveAccountWithCredentials, AuthSavedLoggedOutAccountWithCredentials } from '~/framework/modules/auth/model';
import { AccountErrorCode } from '~/framework/modules/auth/model/error';
import { getAccountById } from '~/framework/modules/auth/redux/reducer';
import { useErrorWithKey } from '~/framework/util/error';
import { openUrl } from '~/framework/util/linking';
import { OAuth2ErrorCode } from '~/framework/util/oauth2';

import styles from './styles';
import { AuthLoginCredentialsScreenProps, LoginState } from './types';

const AuthLoginCredentialsScreenTemplate = (props: AuthLoginCredentialsScreenProps) => {
  const {
    error,
    forgotIdRoute,
    forgotPasswordRoute,
    handleConsumeError,
    lockLogin,
    navigation,
    route,
    tryLoginAdd,
    tryLoginReplace,
  } = props;
  const { accountId, platform } = route.params;
  const account = getAccountById(accountId);

  const initialLogin =
    (account as Partial<AuthSavedLoggedOutAccountWithCredentials | AuthActiveAccountWithCredentials> | undefined)?.user
      ?.loginUsed ?? route.params.loginUsed;
  const [login, setLogin] = React.useState<string>(initialLogin ?? '');
  const [password, setPassword] = React.useState<string>('');
  const [typing, setTyping] = React.useState<boolean>(false);
  const [loginState, setLoginState] = React.useState<string>(LoginState.IDLE);

  const { errclear, errkey, errmsg, errtype } = useErrorWithKey(platform.url, error, handleConsumeError);

  const inputLogin = React.useRef<any>(null);
  const inputPassword = React.useRef<any>(null);
  const mounted = React.useRef(false);

  const isSubmitDisabled = React.useMemo(() => !(login && password), [login, password]);

  React.useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  const doLogin = React.useCallback(async () => {
    setLoginState(LoginState.RUNNING);
    try {
      const loginCredentials = {
        password: password.trim(),
        username: login,
      };

      if (accountId) {
        await tryLoginReplace(accountId, account?.addTimestamp ?? Date.now(), platform, loginCredentials, errkey);
      } else {
        await tryLoginAdd(platform, loginCredentials, errkey);
      }

      if (mounted) {
        setTyping(false);
        setLoginState(LoginState.DONE);
        // Timemout is added after loggin in to keep spinner visible during screen transition
        setTimeout(() => {
          if (mounted) {
            setTyping(false);
            setLoginState(LoginState.IDLE);
          }
        }, 500);
      }
    } catch {
      if (mounted) {
        setTyping(false);
        setLoginState(LoginState.IDLE);
      }
    }
  }, [login, password, accountId, tryLoginReplace, account?.addTimestamp, platform, errkey, tryLoginAdd]);

  const goToWeb = React.useCallback(() => {
    openUrl(platform.url);
  }, [platform.url]);

  const onTextChange = React.useCallback(() => {
    setTyping(true);
    errclear();
  }, [errclear]);

  const onLoginChanged = React.useCallback(
    (value: string) => {
      setLogin(value.trim().toLowerCase());
      onTextChange();
    },
    [onTextChange],
  );

  const onPasswordChanged = React.useCallback(
    (value: string) => {
      setPassword(value);
      onTextChange();
    },
    [onTextChange],
  );

  const onSubmitEditingLogin = React.useCallback(() => {
    if (inputPassword.current) inputPassword.current.focus();
  }, []);

  const onSubmitEditingPassword = React.useCallback(() => {
    if (!isSubmitDisabled) doLogin();
  }, [doLogin, isSubmitDisabled]);

  const renderError = React.useCallback(() => {
    if (!errmsg) {
      return (
        <View style={styles.boxError}>
          <BodyText style={styles.userTextError} testID="login-error" />
        </View>
      );
    }
    return (
      <View style={[styles.boxError, styles.userError]}>
        <Svg
          name="ui-error"
          fill={theme.palette.status.failure.regular}
          width={UI_SIZES.elements.icon.default}
          height={UI_SIZES.elements.icon.default}
        />
        <BodyText style={styles.userTextError} testID="login-error">
          {errmsg}
        </BodyText>
      </View>
    );
  }, [errmsg]);

  const renderPlatform = React.useCallback(() => {
    const logoStyle = {
      ...styles.platformLogo,
    };
    if (platform.logoStyle) Object.assign(logoStyle, platform.logoStyle);
    return (
      <View style={styles.platform}>
        <PFLogo pf={platform} />
        <HeadingXSText style={styles.platformName}>{platform.displayName}</HeadingXSText>
      </View>
    );
  }, [platform]);

  const renderInputs = React.useCallback(() => {
    return (
      <View style={styles.boxInputs}>
        <InputContainer
          label={{ icon: 'ui-user', text: I18n.get('auth-login-login') }}
          input={
            <TextInput
              placeholder={I18n.get('auth-login-inputLogin')}
              ref={inputLogin}
              onChangeText={onLoginChanged.bind(this)}
              value={login}
              keyboardType="email-address"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              testID="login-identifier"
              showError={errmsg ? errtype === OAuth2ErrorCode.CREDENTIALS_MISMATCH : false}
              onSubmitEditing={onSubmitEditingLogin}
              returnKeyType="next"
              disabled={lockLogin && !!initialLogin} // lock Login only if login is provided.
            />
          }
        />
        <InputContainer
          style={styles.inputPassword}
          label={{ icon: 'ui-lock', text: I18n.get('auth-login-password') }}
          input={
            <PasswordInput
              autoComplete="current-password"
              placeholder={I18n.get('auth-login-inputPassword')}
              ref={inputPassword}
              onChangeText={onPasswordChanged.bind(this)}
              value={password}
              showError={errmsg ? errtype === OAuth2ErrorCode.CREDENTIALS_MISMATCH : false}
              testID="login-password"
              onSubmitEditing={onSubmitEditingPassword}
              returnKeyType="send"
              testIDToggle="login-see-password"
            />
          }
        />
      </View>
    );
  }, [
    onLoginChanged,
    login,
    errmsg,
    errtype,
    onSubmitEditingLogin,
    lockLogin,
    initialLogin,
    onPasswordChanged,
    password,
    onSubmitEditingPassword,
  ]);

  const renderLoginButton = React.useCallback(() => {
    if (
      !typing &&
      errmsg &&
      (errtype === AccountErrorCode.ACCOUNT_INELIGIBLE_NOT_PREMIUM || errtype === AccountErrorCode.ACCOUNT_INELIGIBLE_PRE_DELETED)
    ) {
      return (
        <PrimaryButton action={goToWeb} text={I18n.get('auth-login-web')} iconRight="ui-externalLink" testID="login-opentoweb" />
      );
    } else {
      return (
        <PrimaryButton
          action={doLogin}
          disabled={isSubmitDisabled}
          text={I18n.get('auth-login-connect')}
          loading={loginState === LoginState.RUNNING || loginState === LoginState.DONE}
          testID="login-connect"
        />
      );
    }
  }, [typing, errmsg, errtype, goToWeb, doLogin, isSubmitDisabled, loginState]);

  const insets = useSafeAreaInsets();

  const scrollViewRef = React.useRef<KeyboardAwareScrollViewRef>(null);
  React.useEffect(() => {
    const listener = Keyboard.addListener('keyboardDidShow', () => {
      scrollViewRef.current?.scrollTo(styles.platformLogo.height + styles.platform.paddingTop);
    });
    return () => {
      listener.remove();
    };
  }, []);

  return (
    <KeyboardAwareScrollView
      ref={scrollViewRef}
      keyboardShouldPersistTaps="handled"
      alwaysBounceVertical={false}
      overScrollMode="never"
      contentContainerStyle={React.useMemo(() => [styles.scrollview, { paddingBottom: insets.bottom }], [insets])}>
      {renderPlatform()}
      <View style={styles.form}>
        {renderInputs()}
        {renderError()}
        <View style={styles.boxButtons}>
          {renderLoginButton()}
          <View style={styles.boxTextForgot}>
            <DefaultButton
              text={I18n.get('auth-login-forgot-password')}
              action={() => navigation.dispatch(forgotPasswordRoute(login))}
              testID="login-forgot-password"
              style={styles.forgotPasswordButton}
            />
            {!lockLogin ? (
              <DefaultButton
                text={I18n.get('auth-login-forgot-id')}
                action={() => navigation.dispatch(forgotIdRoute)}
                testID="login-forgot-identifier"
              />
            ) : null}
          </View>
        </View>
      </View>
    </KeyboardAwareScrollView>
  );
};

export default AuthLoginCredentialsScreenTemplate;
