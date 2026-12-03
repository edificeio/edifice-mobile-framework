import type { ModalProps } from 'react-native';

/** Why the modal asks to close: the back button of Android, or its screen lost the focus (then the modal is already hiding). */
export type NativeModalCloseReason = 'back' | 'blur';

export interface NativeModalProps extends Omit<ModalProps, 'onRequestClose'> {
  /** The modal asks to close: the caller sets `visible` to `false`, at once for `blur`, after its own animations for `back` if any. */
  onClose: (reason: NativeModalCloseReason) => void;
}
