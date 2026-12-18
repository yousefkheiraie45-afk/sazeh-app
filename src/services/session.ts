import * as SecureStore from 'expo-secure-store';

// Session token lives in the OS keystore, never in plain files
export const getToken = () => SecureStore.getItemAsync('sazeh_token').catch(() => null);
export async function getSession() {
  const token = await getToken();
  return token ? { token, name: (await SecureStore.getItemAsync('sazeh_name')) || '' } : null;
}
export async function setSession(token: string, name: string) {
  await SecureStore.setItemAsync('sazeh_token', token);
  await SecureStore.setItemAsync('sazeh_name', name);
}
export async function clearSession() {
  await SecureStore.deleteItemAsync('sazeh_token');
  await SecureStore.deleteItemAsync('sazeh_name');
}
