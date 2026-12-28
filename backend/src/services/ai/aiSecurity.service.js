class AISecurityService {
  /**
   * Sanitizes context strings before sending them to external LLM providers.
   * Redacts sensitive information like AWS keys, generic passwords, JWT secrets, and SSH keys.
   */
  sanitizeContext(contextString) {
    if (typeof contextString !== 'string') return contextString;

    let sanitized = contextString;

    // 1. Redact AWS Access Keys (AKIA...)
    sanitized = sanitized.replace(/(AKIA[0-9A-Z]{16})/g, '[REDACTED_AWS_ACCESS_KEY]');

    // 2. Redact AWS Secret Keys (approximate base64 length matching standard secrets)
    // Be careful with over-matching, focus on common patterns if possible, or simple generic redaction
    sanitized = sanitized.replace(/(aws_secret_access_key\s*=\s*)([A-Za-z0-9/+=]{40})/gi, '$1[REDACTED_AWS_SECRET_KEY]');

    // 3. Redact common JWT Secret patterns (e.g. JWT_SECRET=something)
    sanitized = sanitized.replace(/(JWT_SECRET(_KEY)?\s*[:=]\s*)(["']?[\w-]{10,}["']?)/gi, '$1[REDACTED_JWT_SECRET]');
    
    // 4. Redact Generic Passwords (e.g. password=..., password: ...)
    sanitized = sanitized.replace(/(password\s*[:=]\s*)(["']?[^\s"']+["']?)/gi, '$1[REDACTED_PASSWORD]');

    // 5. Redact Private SSH Keys
    sanitized = sanitized.replace(/(-----BEGIN (RSA|OPENSSH|DSA|EC|PGP) PRIVATE KEY-----[\s\S]+?-----END \2 PRIVATE KEY-----)/g, '[REDACTED_PRIVATE_KEY]');

    return sanitized;
  }
}

module.exports = new AISecurityService();
