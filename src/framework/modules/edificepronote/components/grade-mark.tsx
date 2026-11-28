import * as React from 'react';

import { I18n } from '~/app/i18n';
import { BodyBoldText, SmallText } from '~/framework/components/text';
import type { IntegratedGrade } from '~/framework/modules/edificepronote/service/types';
import { formatPoints } from '~/framework/modules/edificepronote/utils/format';

import { sharedStyles } from './styles';

export const GradeMark = ({ grade }: { grade: IntegratedGrade }) => {
  const points = grade.mark.kind === 'grade' ? grade.mark.value : null;

  return (
    <BodyBoldText>
      {points !== null ? formatPoints(points) : I18n.get(`edificepronote-integrated-mark-${grade.mark.kind}`)}
      {points !== null && grade.outOf !== null ? (
        <SmallText style={sharedStyles.muted}>{`/${formatPoints(grade.outOf)}`}</SmallText>
      ) : null}
    </BodyBoldText>
  );
};
