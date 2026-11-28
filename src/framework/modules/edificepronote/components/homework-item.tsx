import * as React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { I18n } from '~/app/i18n';
import { Checkbox } from '~/framework/components/checkbox';
import { genericHitSlop, UI_SIZES } from '~/framework/components/constants';
import { CaptionText, SmallBoldText, SmallText } from '~/framework/components/text';
import type { IntegratedDifficulty, IntegratedHomework } from '~/framework/modules/edificepronote/service/types';
import { formatDuration } from '~/framework/modules/edificepronote/utils/format';
import { subjectColor } from '~/framework/modules/edificepronote/utils/subject-style';

import { AttachmentList } from './attachment-list';
import { SoftLabel } from './soft-label';
import { IntegratedTone, sharedStyles } from './styles';
import { SubjectEmoji } from './subject-emoji';

const DIFFICULTY_TONES: Record<IntegratedDifficulty, IntegratedTone> = {
  easy: 'success',
  hard: 'danger',
  medium: 'warning',
  none: 'neutral',
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
    gap: UI_SIZES.spacing.tiny,
  },
  done: {
    alignItems: 'center',
  },
  row: {
    alignItems: 'flex-start',
  },
});

type HomeworkItemProps = {
  homework: IntegratedHomework;
  onDoneChange: (homework: IntegratedHomework, done: boolean) => void;
};

export const HomeworkItem = ({ homework, onDoneChange }: HomeworkItemProps) => {
  const lines = homework.description.split('\n').filter(Boolean);
  const subjectStyle = React.useMemo(() => ({ color: subjectColor(homework.subject) }), [homework.subject]);
  const handleToggle = React.useCallback(() => onDoneChange(homework, !homework.done), [homework, onDoneChange]);

  return (
    <View style={[sharedStyles.row, styles.row]}>
      <SubjectEmoji subject={homework.subject} />
      <View style={styles.content}>
        <SmallBoldText style={subjectStyle}>{homework.subject}</SmallBoldText>
        {lines.map((line, index) => (
          <SmallText key={index}>{line}</SmallText>
        ))}
        <View style={sharedStyles.wrap}>
          {homework.length !== null ? <SoftLabel tone="neutral" text={formatDuration(homework.length)} /> : null}
          {homework.difficulty !== 'none' ? (
            <SoftLabel
              tone={DIFFICULTY_TONES[homework.difficulty]}
              text={I18n.get(`edificepronote-integrated-homework-difficulty-${homework.difficulty}`)}
            />
          ) : null}
          {homework.themes.map(theme => (
            <SoftLabel key={theme} tone="info" text={theme} />
          ))}
        </View>
        {homework.attachments.length > 0 ? <AttachmentList attachments={homework.attachments} /> : null}
      </View>
      <TouchableOpacity
        style={styles.done}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: homework.done }}
        accessibilityLabel={I18n.get('edificepronote-integrated-homework-done')}
        hitSlop={genericHitSlop}
        onPress={handleToggle}>
        <Checkbox checked={homework.done} onPress={handleToggle} />
        <CaptionText style={sharedStyles.muted}>{I18n.get('edificepronote-integrated-homework-done')}</CaptionText>
      </TouchableOpacity>
    </View>
  );
};
