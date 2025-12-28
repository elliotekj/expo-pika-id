import { registerWebModule, NativeModule } from 'expo';

import { ExpoPikaIdModuleEvents } from './ExpoPikaId.types';

class ExpoPikaIdModule extends NativeModule<ExpoPikaIdModuleEvents> {
  PI = Math.PI;
  async setValueAsync(value: string): Promise<void> {
    this.emit('onChange', { value });
  }
  hello() {
    return 'Hello world! 👋';
  }
}

export default registerWebModule(ExpoPikaIdModule, 'ExpoPikaIdModule');
