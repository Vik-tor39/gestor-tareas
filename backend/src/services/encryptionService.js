const vault = require('node-vault');

const client = vault({
  apiVersion: 'v1',
  endpoint: process.env.VAULT_ADDR,
  token: process.env.VAULT_TOKEN,
});

async function encryptPayload(payload) {
  const plaintext = Buffer.from(JSON.stringify(payload)).toString('base64');
  const result = await client.write(
    `transit/encrypt/${process.env.VAULT_TRANSIT_KEY}`,
    { plaintext }
  );
  return result.data.ciphertext;
}

module.exports = { encryptPayload };
