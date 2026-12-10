// No account cookies or credentials are bundled in the public release.
export const PILOT_ENDPOINT = 'https://script.google.com/macros/s/AKfycbzxAvLPX05ib3wyjmh-wDEHYeX-wfKsZZhuOs58WdJFeoJSBzoKLsU0EtdCPgbgp14ZGg/exec';

export function createSaveClient({token, endpoint = PILOT_ENDPOINT, fetcher = globalThis.fetch}) {
  if (!token || typeof token !== 'string') throw new Error('Enter your pilot access code.');
  const target = new URL(endpoint);
  if (target.protocol !== 'https:' || target.hostname !== 'script.google.com' || !/^\/macros\/s\/[^/]+\/exec$/.test(target.pathname) || target.search || target.hash) throw new Error('Invalid save service address.');
  async function request(payload) {
    let response;
    try {
      response = await fetcher(target.href, {
        method: 'POST', mode: 'cors', credentials: 'omit', redirect: 'follow',
        // A simple request avoids the unsupported Apps Script OPTIONS preflight.
        headers: {'Content-Type': 'text/plain;charset=UTF-8'},
        referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(20000),
        body: JSON.stringify({...payload, token}),
      });
    } catch {
      throw new Error('Could not reach Google saves. Check your connection; the school filter may also need to allow script.google.com and script.googleusercontent.com.');
    }
    if (!response.ok) throw new Error('The save service returned HTTP ' + response.status + '.');
    let result;
    try { result = await response.json(); } catch { throw new Error('Google returned a page instead of save data. Check the web app is deployed for Anyone.'); }
    if (!result || result.ok !== true) {
      const messages = {unauthorized:'That access code was not accepted.', revision_conflict:'A newer save exists. Reload before saving again.', service_error:'The Google save service reported an internal error.'};
      const error = new Error(messages[result?.error] || 'The save request was rejected.');
      error.code = result?.error;
      throw error;
    }
    if (result.beeId !== 'pilot-bee' || !Number.isSafeInteger(result.revision) || !result.save) throw new Error('Unexpected pilot save response.');
    return result;
  }
  return {
    load: () => request({action:'load'}),
    save: (save, expectedRevision, requestId = crypto.randomUUID()) => request({action:'save',save,expectedRevision,requestId}),
  };
}
