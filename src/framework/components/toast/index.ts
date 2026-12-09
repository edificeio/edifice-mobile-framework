import { AccessibilityInfo } from 'react-native';

import ToastMessage, { ToastShowParams } from 'react-native-toast-message';

import Feedback from '~/framework/util/feedback/feedback';
import { I18n } from '~/util/i18n';

import { DEFAULTS } from './component';
import { ToastOptions } from './types';

export { ToastContainer } from './component';

function showToastGeneric(type: string, text: string, options: ToastOptions & ToastShowParams = {}) {
  requestAnimationFrame(() => {
    ToastMessage.show({
      autoHide: options.autoHide,
      position: 'top',
      props: {
        duration: options.autoHide ? options.visibilityTime : 0,
        onLabelPress: options.onLabelPress,
        picture: options.icon,
        testID: options.testID,
        toastId: Math.random(),
      },
      text1: text,
      text2: options.label,
      type,
      visibilityTime: options.visibilityTime,
    });
  });
}

function showToastPermanent(type: string, text: string, options: ToastOptions = {}) {
  showToastGeneric(type, text, { ...options, autoHide: false });
}

// The duration follows the user's accessibility timeout setting (Android; iOS returns the given value),
// and a toast holding an action stays while a screen reader runs: it would vanish before being reached.
async function getToastVisibility(options: ToastOptions): Promise<{ permanent: boolean; visibilityTime: number }> {
  const duration = options.duration ?? DEFAULTS.visibilityTime;
  try {
    const [visibilityTime, screenReaderEnabled] = await Promise.all([
      AccessibilityInfo.getRecommendedTimeoutMillis(duration),
      options.onLabelPress ? AccessibilityInfo.isScreenReaderEnabled() : Promise.resolve(false),
    ]);
    return { permanent: screenReaderEnabled, visibilityTime };
  } catch {
    return { permanent: false, visibilityTime: duration };
  }
}

function showToast(type: string, text: string, options: ToastOptions = {}) {
  getToastVisibility(options).then(({ permanent, visibilityTime }) =>
    permanent
      ? showToastPermanent(type, text, options)
      : showToastGeneric(type, text, { ...options, autoHide: true, visibilityTime }),
  );
}

export const showError = (text: string = I18n.get('toast-error-text'), options?: ToastOptions) => {
  showToastPermanent('error', text, options);
  Feedback.errorDisplayed();
};

export const showInfo = (text: string, options?: ToastOptions) => {
  showToast('info', text, options);
};

export const showSuccess = (text: string, options?: ToastOptions) => {
  showToast('success', text, options);
};

export const showWarning = (text: string, options?: ToastOptions) => {
  showToast('warning', text, options);
  Feedback.warningDisplayed();
};

export const showInfoPermanent = (text: string, options?: ToastOptions) => {
  showToastPermanent('info', text, options);
};

export const showSuccessPermanent = (text: string, options?: ToastOptions) => {
  showToastPermanent('success', text, options);
};

export const showWarningPermanent = (text: string, options?: ToastOptions) => {
  showToastPermanent('warning', text, options);
  Feedback.warningDisplayed();
};

export default {
  showError,
  showInfo,
  showInfoPermanent,
  showSuccess,
  showSuccessPermanent,
  showWarning,
  showWarningPermanent,
};
