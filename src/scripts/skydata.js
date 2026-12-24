let p;
export const sky = () => (p ||= fetch((globalThis.AFLAAK_BASE ?? '/') + 'data/sky.json').then((r) => r.json()));
