import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const credentials = JSON.parse(await readFile(new URL('../.run/credentials.json', import.meta.url), 'utf8'));
const host = 'http://localhost:8080';
const realmUrl = host + '/admin/realms/bdcc-realm';

async function checked(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`${options.method ?? 'GET'} ${url} returned ${response.status}`);
  return response;
}

async function token(realm, client, username, password) {
  const response = await checked(`${host}/realms/${realm}/protocol/openid-connect/token`, {
    method: 'POST', body: new URLSearchParams({grant_type: 'password', client_id: client, username, password})
  });
  return response.json();
}

const admin = await token('master', 'admin-cli', 'admin', credentials.admin);
const headers = {Authorization: 'Bearer ' + admin.access_token, 'Content-Type': 'application/json'};
const realm = await (await checked(realmUrl, {headers})).json();
const roleUrl = realmUrl + '/roles/' + encodeURIComponent(realm.defaultRole.name) + '/composites';
const defaults = await (await checked(roleUrl, {headers})).json();
assert.ok(realm.registrationAllowed && defaults.some(role => role.name === 'USER' && !role.clientRole));
console.log('Self-registration grants the USER realm role.');

async function getPolicy() {
  const {accessTokenLifespan, ssoSessionIdleTimeout} = await (await checked(realmUrl, {headers})).json();
  return {accessTokenLifespan, ssoSessionIdleTimeout};
}

async function apply(policy) {
  await checked(realmUrl, {method: 'PUT', headers, body: JSON.stringify(policy)});
}

function describe(jwt) {
  const [header, payload] = jwt.split('.').slice(0, 2).map(part => JSON.parse(Buffer.from(part, 'base64url')));
  return {algorithm: header.alg, type: payload.typ, issuer: payload.iss, client: payload.azp,
    lifetime: payload.exp - payload.iat};
}

async function measure(policy) {
  const grant = await token('bdcc-realm', 'app-test', 'user1', credentials.userPassword);
  const access = describe(grant.access_token), refresh = describe(grant.refresh_token);
  assert.equal(access.lifetime, policy.accessTokenLifespan);
  assert.equal(refresh.lifetime, policy.ssoSessionIdleTimeout);
  console.table({access, refresh});
}

const original = await getPolicy();
const changed = {accessTokenLifespan: 120, ssoSessionIdleTimeout: 900};
try {
  console.log('Initial policy'); await measure(original);
  await apply(changed);
  console.log('Temporary policy'); await measure(changed);
} finally {
  await apply(original);
  assert.deepEqual(await getPolicy(), original);
  console.log('Original realm policy restored.');
}
