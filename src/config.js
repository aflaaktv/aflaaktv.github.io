// Address of the visits service (backend/Code.gs, a Google Apps Script web app). Empty: no visit is counted.
export const api = process.env.AFLAAK_API ?? '';
// IndexNow key: public by design, it only proves that the site owner sent the ping.
export const indexNowKey = 'b7e1c0a94f2d4d6f8a3c5e7192b4d6f8';
