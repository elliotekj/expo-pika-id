import { NativeModule, requireNativeModule } from 'expo';

import { ExpoPikaIdModuleEvents } from './ExpoPikaId.types';

declare class ExpoPikaIdModule extends NativeModule<ExpoPikaIdModuleEvents> {
  PI: number;
  hello(): string;
  setValueAsync(value: string): Promise<void>;
}

// This call loads the native module object from the JSI.
export default requireNativeModule<ExpoPikaIdModule>('ExpoPikaId');
