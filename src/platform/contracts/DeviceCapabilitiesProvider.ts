export interface DeviceCapabilities {
  readonly hasCamera: boolean;
  readonly hasARCoreSupport: boolean;
  readonly hasDepthSensor: boolean;
  readonly hasBluetoothBLE: boolean;
  readonly hasInclinometer: boolean;
  readonly platform: 'android' | 'web' | 'ios' | 'unknown';
}

export interface DeviceCapabilitiesProvider {
  getCapabilities(): Promise<DeviceCapabilities>;
}
