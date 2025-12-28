// Reexport the native module. On web, it will be resolved to ExpoPikaIdModule.web.ts
// and on native platforms to ExpoPikaIdModule.ts
export { default } from './ExpoPikaIdModule';
export { default as ExpoPikaIdView } from './ExpoPikaIdView';
export * from  './ExpoPikaId.types';
