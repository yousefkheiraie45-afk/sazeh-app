// Set both to your own HTTPS servers (see server/README.md)
export const API_PAY = 'https://pay.example.ir';
export const API_VIDEO = 'https://video.example.com';
export const isConfigured = (u: string) => u.startsWith('https://') && !u.includes('example.');
