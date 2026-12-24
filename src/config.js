// Address of the comments and visits service (backend/Code.gs, a Google Apps Script web app).
// Empty: comments point to YouTube and no visit is counted. 'demo': the form works on screen only (preview).
export const api = process.env.AFLAAK_API ?? '';
// IndexNow key: public by design, it only proves that the site owner sent the ping.
export const indexNowKey = 'b7e1c0a94f2d4d6f8a3c5e7192b4d6f8';
