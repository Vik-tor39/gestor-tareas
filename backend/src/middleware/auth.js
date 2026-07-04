const { expressjwt: expressJwt } = require('express-jwt');
const jwksRsa = require('jwks-rsa');

const auth = expressJwt({
  secret: jwksRsa.expressJwtSecret({
    cache: true,
    rateLimit: true,
    jwksRequestsPerMinute: 5,
    jwksUri: `${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}/protocol/openid-connect/certs`,
  }),
  audience: process.env.KEYCLOAK_CLIENT_ID,
  issuer: `${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}`,
  algorithms: ['RS256'],
});

module.exports = auth;
