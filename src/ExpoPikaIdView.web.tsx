import * as React from 'react';

import { ExpoPikaIdViewProps } from './ExpoPikaId.types';

export default function ExpoPikaIdView(props: ExpoPikaIdViewProps) {
  return (
    <div>
      <iframe
        style={{ flex: 1 }}
        src={props.url}
        onLoad={() => props.onLoad({ nativeEvent: { url: props.url } })}
      />
    </div>
  );
}
