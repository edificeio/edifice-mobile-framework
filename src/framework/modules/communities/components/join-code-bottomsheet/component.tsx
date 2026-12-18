import React from 'react';
import { AppState, KeyboardTypeOptions, Platform, View } from 'react-native';

import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { CodeField, Cursor, RenderCellOptions, useBlurOnFulfill, useClearByFocusCell } from 'react-native-confirmation-code-field';

import { I18n } from '~/app/i18n';
import { LoadingIndicator } from '~/framework/components/loading';
import CustomBottomSheetModal, { BottomSheetModalMethods } from '~/framework/components/modals/bottom-sheet';
import { BodyBoldText, HeadingLText, SmallItalicText, SmallText } from '~/framework/components/text';
import { JoinCodeResult } from '~/framework/modules/communities/model';
import { Image } from '~/framework/modules/media/components/image';

import styles from './styles';
import { JoinCodeBottomSheetModalProps } from './types';

const IMAGE_SOURCE = require('ASSETS/images/communities/join-with-code.png');

const CODE_LENGTH = 8;
const KEYBOARD_TYPE = Platform.select<KeyboardTypeOptions>({ android: 'default', ios: 'numbers-and-punctuation' });
const NON_ALPHANUMERIC_REGEX = /[^a-zA-Z0-9]/g;

type JoinCodeError = Exclude<JoinCodeResult, JoinCodeResult.JOINED>;

const ERROR_I18N: Record<JoinCodeError, string> = {
  [JoinCodeResult.ALREADY_MEMBER]: 'communities-joincode-error-member',
  [JoinCodeResult.ALREADY_REQUESTED]: 'communities-joincode-error-requested',
  [JoinCodeResult.INVALID]: 'communities-joincode-error-invalid',
};

const JoinCodeBottomSheetModal = React.forwardRef<BottomSheetModalMethods, Readonly<JoinCodeBottomSheetModalProps>>(
  function JoinCodeBottomSheetModalComponent({ onSubmit }, ref) {
    const [code, setCode] = React.useState('');
    const [error, setError] = React.useState<JoinCodeError | undefined>();
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [isInputFocused, setIsInputFocused] = React.useState(false);
    const codeFieldRef = useBlurOnFulfill({ cellCount: CODE_LENGTH, value: code });
    const [codeFieldProps, getCellOnLayoutHandler] = useClearByFocusCell({ setValue: setCode, value: code });
    // Ignore a response that arrives after the sheet was closed, so its error doesn't show up
    const submissionIdRef = React.useRef(0);

    const submitCode = React.useCallback(
      async (completeCode: string) => {
        submissionIdRef.current += 1;
        const submissionId = submissionIdRef.current;
        setIsSubmitting(true);
        let result: JoinCodeResult | undefined;
        try {
          result = await onSubmit(completeCode);
        } catch {
          // The error feedback (toast) is handled by the caller
        }
        if (submissionId !== submissionIdRef.current) return;
        setIsSubmitting(false);
        if (result !== undefined && result !== JoinCodeResult.JOINED) setError(result);
      },
      [onSubmit],
    );

    const onChangeCode = React.useCallback(
      (text: string) => {
        const newCode = text.replace(NON_ALPHANUMERIC_REGEX, '');
        setCode(newCode);
        setError(undefined);
        if (newCode.length === CODE_LENGTH) submitCode(newCode);
      },
      [submitCode],
    );

    const onFocus = React.useCallback(() => setIsInputFocused(true), []);
    const onBlur = React.useCallback(() => setIsInputFocused(false), []);

    // When coming back from background, the keyboard would reopen over a sheet that lost its keyboard offset
    React.useEffect(() => {
      const subscription = AppState.addEventListener('change', state => {
        if (state === 'background') codeFieldRef.current?.blur();
      });
      return () => subscription.remove();
    }, [codeFieldRef]);

    const onDismiss = React.useCallback(() => {
      submissionIdRef.current += 1;
      setCode('');
      setError(undefined);
      setIsSubmitting(false);
      setIsInputFocused(false);
    }, []);

    const renderCell = React.useCallback(
      ({ index, isFocused, symbol }: RenderCellOptions) => (
        <View key={index} style={error ? styles.cellError : styles.cell} onLayout={getCellOnLayoutHandler(index)}>
          <HeadingLText>{symbol || (isFocused ? <Cursor /> : null)}</HeadingLText>
          {!symbol && !isFocused ? <View style={styles.cellPlaceholder} /> : null}
        </View>
      ),
      [error, getCellOnLayoutHandler],
    );

    return (
      <CustomBottomSheetModal ref={ref} closeButton onDismiss={onDismiss} keyboardBlurBehavior="restore">
        <View style={styles.page}>
          <BodyBoldText style={styles.text}>{I18n.get('communities-joincode-title')}</BodyBoldText>
          {isInputFocused ? null : <Image source={IMAGE_SOURCE} style={styles.image} />}
          <SmallText style={styles.text}>{I18n.get('communities-joincode-text')}</SmallText>
          <View style={styles.codeContainer}>
            <CodeField
              {...codeFieldProps}
              ref={codeFieldRef}
              InputComponent={BottomSheetTextInput}
              autoCapitalize="none"
              autoComplete="off"
              caretHidden
              cellCount={CODE_LENGTH}
              editable={!isSubmitting}
              keyboardType={KEYBOARD_TYPE}
              onBlur={onBlur}
              onChangeText={onChangeCode}
              onFocus={onFocus}
              renderCell={renderCell}
              rootStyle={styles.codeField}
              testID="communities-joincode-input"
              value={code}
            />
            {isSubmitting ? <LoadingIndicator small /> : null}
            {error && !isSubmitting ? (
              <SmallItalicText style={styles.errorText}>{I18n.get(ERROR_I18N[error])}</SmallItalicText>
            ) : null}
          </View>
        </View>
      </CustomBottomSheetModal>
    );
  },
);

export default JoinCodeBottomSheetModal;
