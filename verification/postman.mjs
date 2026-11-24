import { readFile } from 'node:fs/promises';
import newman from 'newman';

const read = async file => JSON.parse(await readFile(new URL(file, import.meta.url), 'utf8'));
const config = await read('../.run/credentials.json');
const collection = await read('../postman/TP5.postman_collection.json');
newman.run({
  collection,
  environment: { values: ['userPassword', 'clientSecret'].map(key => ({key, value: config[key], enabled: true})) },
  reporters: 'cli',
  timeoutRequest: 15000
}, (error, result) => {
  if (error) console.error(error.message);
  process.exitCode = error || result.run.failures.length ? 1 : 0;
});
