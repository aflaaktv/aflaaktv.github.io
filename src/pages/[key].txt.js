import { indexNowKey } from '../config.js';
export const getStaticPaths = () => [{ params: { key: indexNowKey } }];
export const GET = () => new Response(indexNowKey);
