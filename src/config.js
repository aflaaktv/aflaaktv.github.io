// Address of the visits service (backend/Code.gs, a Google Apps Script web app). Empty: no visit is counted.
export const api = process.env.AFLAAK_API ?? 'https://script.google.com/macros/s/AKfycbxwy3S6DGlQ5KFAjh2osxM-XxHPGzP6RycYtZ4Um-v-VKukh8c-1glevF9qQR1F_cY/exec';
// IndexNow key: public by design, it only proves that the site owner sent the ping.
export const indexNowKey = 'b7e1c0a94f2d4d6f8a3c5e7192b4d6f8';
