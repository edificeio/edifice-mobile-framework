import * as React from 'react';
import { ScrollView, View } from 'react-native';

import moment from 'moment';

import theme from '~/app/theme';
import AlertCard from '~/framework/components/alert';
import PrimaryButton from '~/framework/components/buttons/primary';
import DateTimePicker from '~/framework/components/dateTimePicker';
import TextInput from '~/framework/components/inputs/text';
import DropdownPicker from '~/framework/components/pickers/dropdown';
import { SmallText } from '~/framework/components/text';
import { getIsDateValid } from '~/framework/modules/homework-assistance/model/business';
import { I18n } from '~/util/i18n';

import styles from './styles';
import type { HomeworkAssistanceRequestFormProps } from './types';

/** Characters a phone number keeps: digits and `+`. */
const NOT_PHONE_CHARACTERS = /[^+0-9]/g;

/**
 * The form of a request of callback, once the parameters and the subjects are loaded: the child (for a parent), the subject, the
 * phone number, the date and time of the callback, more information. It can be sent with a subject, a number, and a date and time
 * when the service calls back.
 */
const HomeworkAssistanceRequestForm = ({ childChoices, onSubmit, parameters, services }: HomeworkAssistanceRequestFormProps) => {
  const { openingTime } = parameters.settings;
  const [isChildDropdownOpen, setChildDropdownOpen] = React.useState(false);
  const [isServiceDropdownOpen, setServiceDropdownOpen] = React.useState(false);
  const [childId, setChildId] = React.useState<string | null>(childChoices?.[0]?.value ?? null);
  const [serviceValue, setServiceValue] = React.useState<number | null>(null);
  const [phoneNumber, setPhoneNumber] = React.useState('');
  const [date, setDate] = React.useState(() => moment().startOf('day'));
  const [time, setTime] = React.useState(openingTime.start);
  const [information, setInformation] = React.useState('');
  const [isSending, setSending] = React.useState(false);

  const minimumDate = React.useMemo(() => moment().startOf('day'), []);
  const isDateValid = React.useMemo(() => getIsDateValid(parameters, date, time), [parameters, date, time]);
  const isActionDisabled = serviceValue === null || !phoneNumber || !isDateValid;

  const onChangePhoneNumber = React.useCallback((text: string) => setPhoneNumber(text.replace(NOT_PHONE_CHARACTERS, '')), []);

  const send = React.useCallback(async () => {
    const service = services.find(s => s.value === serviceValue);
    const child = childChoices?.find(c => c.value === childId);
    // Never without a subject: the button is disabled
    if (!service) return;
    setSending(true);
    try {
      await onSubmit({ date, information, phoneNumber, service, time }, child);
    } finally {
      setSending(false);
    }
  }, [childChoices, childId, date, information, onSubmit, phoneNumber, serviceValue, services, time]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View>
        {childChoices ? (
          <DropdownPicker
            open={isChildDropdownOpen}
            value={childId}
            items={childChoices}
            setOpen={setChildDropdownOpen}
            setValue={setChildId}
            style={styles.dropdownContainer}
          />
        ) : undefined}
        <DropdownPicker
          open={isServiceDropdownOpen}
          value={serviceValue}
          items={services}
          setOpen={setServiceDropdownOpen}
          setValue={setServiceValue}
          placeholder={I18n.get('homeworkassistance-request-subject-placeholder')}
          style={styles.dropdownContainer}
          containerStyle={styles.serviceDropdown}
        />
        <View style={styles.fields}>
          <SmallText style={styles.textMargin}>{I18n.get('homeworkassistance-request-phonenumber')}</SmallText>
          <TextInput
            placeholder="+33 (0)6..."
            value={phoneNumber}
            onChangeText={onChangePhoneNumber}
            keyboardType="phone-pad"
            style={styles.phoneNumberInput}
          />
          <View style={styles.rowContainer}>
            <SmallText>{I18n.get('homeworkassistance-request-date-label')}</SmallText>
            <DateTimePicker
              mode="date"
              value={date}
              onChangeValue={setDate}
              minimumDate={minimumDate}
              iconColor={theme.palette.secondary.regular}
            />
          </View>
          <View style={styles.rowContainer}>
            <SmallText>{I18n.get('homeworkassistance-request-time')}</SmallText>
            <DateTimePicker
              mode="time"
              value={time}
              onChangeValue={setTime}
              minimumDate={openingTime.start}
              maximumDate={openingTime.end}
              iconColor={theme.palette.secondary.regular}
            />
          </View>
          <SmallText style={styles.textMargin}>{I18n.get('homeworkassistance-request-information-label')}</SmallText>
          <TextInput
            placeholder={I18n.get('homeworkassistance-request-information-placeholder')}
            value={information}
            onChangeText={setInformation}
            multiline
            textAlignVertical="top"
            style={styles.informationInput}
          />
        </View>
      </View>
      <View>
        {!isDateValid ? (
          <AlertCard type="error" text={I18n.get('homeworkassistance-request-date-error')} style={styles.errorAlert} />
        ) : null}
        <PrimaryButton
          text={I18n.get('homeworkassistance-request-action')}
          action={send}
          disabled={isActionDisabled}
          loading={isSending}
        />
      </View>
    </ScrollView>
  );
};

export default HomeworkAssistanceRequestForm;
