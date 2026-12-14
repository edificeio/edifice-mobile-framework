import * as React from 'react';
import { ScrollView, View } from 'react-native';

import theme from '~/app/theme';
import PrimaryButton from '~/framework/components/buttons/primary';
import { Svg } from '~/framework/components/picture';
import { SmallBoldText, SmallText } from '~/framework/components/text';
import HomeworkAssistanceFeedbackMenu from '~/framework/modules/homework-assistance/components/feedback-menu';
import HomeworkAssistanceResourceList from '~/framework/modules/homework-assistance/components/resource-list';
import { I18n } from '~/util/i18n';

import styles from './styles';
import type { HomeworkAssistanceHomeContentProps } from './types';

/** The home, once loaded: the messages and hours of the service, the advised resources, the button « give your opinion ». */
const HomeworkAssistanceHomeContent = ({ messages, onRequest, resources }: HomeworkAssistanceHomeContentProps) => {
  const { body, days, descriptionLink, header, info, link, time } = messages;

  return (
    <>
      <ScrollView contentContainerStyle={[styles.container, resources.length ? styles.containerPadding : undefined]}>
        <View style={styles.parametersContainer}>
          <SmallBoldText style={styles.primaryText}>{header}</SmallBoldText>
          <SmallText style={styles.primaryText}>{body}</SmallText>
          <Svg name="homework-assistance-home" width="50%" style={styles.backgroundImage} />
          <View>
            <SmallText>{I18n.get('homeworkassistance-home-serviceavailable')}</SmallText>
            <View style={styles.rowContainer}>
              <Svg name="ui-calendarLight" width={24} height={24} fill={theme.palette.secondary.regular} />
              <SmallText style={styles.secondaryText}>{days}</SmallText>
            </View>
            <View style={styles.rowContainer}>
              <Svg name="ui-clock" width={24} height={24} fill={theme.palette.secondary.regular} />
              <SmallText style={styles.secondaryText}>{time}</SmallText>
            </View>
            <View style={styles.rowContainer}>
              <Svg name="ui-infoCircle" width={24} height={24} fill={theme.palette.secondary.regular} />
              <SmallText style={styles.secondaryText}>{info}</SmallText>
            </View>
          </View>
          <PrimaryButton text={I18n.get('homeworkassistance-home-action')} action={onRequest} />
        </View>
        {resources.length ? <HomeworkAssistanceResourceList resources={resources} /> : null}
      </ScrollView>
      <HomeworkAssistanceFeedbackMenu description={descriptionLink} link={link} />
    </>
  );
};

export default HomeworkAssistanceHomeContent;
