const revokedTokens = new Map();

export const revokeToken = (token, exp) => {
  revokedTokens.set(token, exp * 1000);
};

export const isRevoked = (token) => revokedTokens.has(token);

setInterval(() => {
  const now = Date.now();
  for (const [token, expiresAt] of revokedTokens) {
    if (expiresAt <= now) revokedTokens.delete(token);
  }
}, 10 * 60 * 1000).unref();