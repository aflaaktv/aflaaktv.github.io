// The community: accounts, posts, comments and photos live in a Supabase project (rules in backend/community). Both values are public by design; what they allow is decided by those rules.
// Empty url: the site has no community, and no page mentions it. PUBLIC_AFLAAK_COMMUNITY=demo builds a trial copy, =local uses the test copy on this computer.
// google: the public number of the site at Google, for the button "Continue with Google"; empty, there is no button.
// open: false keeps it apart while the team tries it: its own pages work for whoever has the address, search engines are told to stay away, and no other page mentions it.
// removal: the page where anyone asks for a removal; off until its part of the database is up.
const live = { open: true, removal: true, url: 'https://mwvuwbbhmldcyifkvzmy.supabase.co', key: 'sb_publishable_aqWsqizb7KF3ZrQcJX9lfA_RK1NMnPt', google: '826850732833-gvu9qeefaqskq5n8vbtsh8ad2aqipdlv.apps.googleusercontent.com' };
const mode = import.meta.env?.PUBLIC_AFLAAK_COMMUNITY ?? globalThis.process?.env.PUBLIC_AFLAAK_COMMUNITY ?? '';
export const community = mode === 'demo' ? { open: true, removal: true, url: 'demo', key: '', google: 'demo', demo: true } : mode === 'local' ? { open: true, removal: true, url: 'http://127.0.0.1:54321', key: 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH', google: 'test-client.apps.googleusercontent.com', demo: false } : { ...live, demo: false };
