import { requireNativeView } from 'expo';
import * as React from 'react';

import { ExpoPikaIdViewProps } from './ExpoPikaId.types';

const NativeView: React.ComponentType<ExpoPikaIdViewProps> =
  requireNativeView('ExpoPikaId');

export default function ExpoPikaIdView(props: ExpoPikaIdViewProps) {
  return <NativeView {...props} />;
}
