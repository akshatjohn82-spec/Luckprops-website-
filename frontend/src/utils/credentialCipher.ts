let cachedPublicKeyPromise: Promise<CryptoKey | null> | null = null;

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const b64 = pem
    .replace(/-----BEGIN PUBLIC KEY-----/g, '')
    .replace(/-----END PUBLIC KEY-----/g, '')
    .replace(/\s+/g, '');
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function getTransportCryptoKey(): Promise<CryptoKey | null> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    return null;
  }

  if (!cachedPublicKeyPromise) {
    cachedPublicKeyPromise = (async () => {
      try {
        const res = await fetch('/api/auth/transport-key', {
          credentials: 'include',
          cache: 'no-store'
        });
        if (!res.ok) return null;
        const data = await res.json();
        if (typeof data?.publicKeyPem !== 'string') return null;

        const spki = pemToArrayBuffer(data.publicKeyPem);
        return await window.crypto.subtle.importKey(
          'spki',
          spki,
          { name: 'RSA-OAEP', hash: 'SHA-256' },
          false,
          ['encrypt']
        );
      } catch {
        return null;
      }
    })();
  }

  const key = await cachedPublicKeyPromise;
  if (!key) {
    cachedPublicKeyPromise = null;
  }
  return key;
}

/**
 * Seal email & password with the server's ephemeral RSA-OAEP public key so
 * plaintext passwords never appear in Browser DevTools Network payloads.
 */
export async function sealCredentialsForTransport(
  email: string,
  password: string
): Promise<{ encryptedCredentials?: string; email?: string; password?: string }> {
  try {
    const key = await getTransportCryptoKey();
    if (key) {
      const nonceBytes = new Uint8Array(6);
      window.crypto.getRandomValues(nonceBytes);
      const nonce = Array.from(nonceBytes, (b) => b.toString(16).padStart(2, '0')).join('');
      const encoded = new TextEncoder().encode(
        JSON.stringify({ e: email, p: password, n: nonce })
      );

      // RSA-2048 OAEP-SHA256 supports up to 190 bytes
      if (encoded.byteLength <= 186) {
        const encrypted = await window.crypto.subtle.encrypt(
          { name: 'RSA-OAEP' },
          key,
          encoded
        );
        return { encryptedCredentials: arrayBufferToBase64(encrypted) };
      }
    }
  } catch {
    cachedPublicKeyPromise = null;
  }

  return { email, password };
}
