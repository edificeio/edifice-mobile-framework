import React from 'react';
import { TextInput as RNTextInput } from 'react-native';

import { PasswordInputProps } from './types';

import { I18n } from '~/app/i18n';
import TextInput from '~/framework/components/inputs/text';

const PasswordInput = React.forwardRef<RNTextInput, PasswordInputProps>(({ autoComplete = 'current-password', ...props }, ref) => {
  const [showPassword, setShowPassword] = React.useState(false);
  return (
    <TextInput
      {...props}
      toggleIconOn="ui-hide"
      toggleIconOff="ui-see"
      toggleAccessibilityLabelOn={I18n.get('passwordinput-hide-a11y')}
      toggleAccessibilityLabelOff={I18n.get('passwordinput-show-a11y')}
      onToggle={() => setShowPassword(!showPassword)}
      secureTextEntry={!showPassword}
      ref={ref}
      autoCapitalize="none"
      autoComplete={autoComplete}
    />
  );
});

export default PasswordInput;
