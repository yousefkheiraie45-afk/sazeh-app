import * as FileSystem from 'expo-file-system';

// Order references kept in the app-private sandbox (contracts themselves are never stored)
const FILE = (FileSystem.documentDirectory || '') + 'orders.json';
export async function loadRefs(): Promise<Record<string, string>> {
  try { return JSON.parse(await FileSystem.readAsStringAsync(FILE)); } catch { return {}; }
}
export async function saveRef(id: string, ref: string) {
  const all = await loadRefs();
  all[id] = ref;
  await FileSystem.writeAsStringAsync(FILE, JSON.stringify(all));
}
