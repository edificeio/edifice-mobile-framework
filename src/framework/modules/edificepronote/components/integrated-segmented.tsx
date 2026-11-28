import * as React from 'react';

import SegmentedControl from '~/framework/components/segmented-control';

type SegmentedOption<T extends string> = { value: T; label: string };

type IntegratedSegmentedProps<T extends string> = {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

// SegmentedControl keeps its own selection: `value` only sets the segment selected when it mounts.
export const IntegratedSegmented = <T extends string>({ onChange, options, value }: IntegratedSegmentedProps<T>) => {
  const segments = React.useMemo(() => options.map(option => ({ id: option.value, text: option.label })), [options]);
  const handleChange = React.useCallback(
    (index?: number) => {
      if (index !== undefined) onChange(options[index].value);
    },
    [onChange, options],
  );

  return (
    <SegmentedControl
      initialSelectedIndex={Math.max(
        0,
        options.findIndex(option => option.value === value),
      )}
      onChange={handleChange}
      segments={segments}
    />
  );
};
