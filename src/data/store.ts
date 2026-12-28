export const storeOrigin = 'https://store.thepxl.xyz';
export const storeVersion = '0.6.7';
export const storeUrl = (path: string) => new URL(path, storeOrigin).href;
export const storeAppUrl = (id: number) => storeUrl(`/app/${id}`);
