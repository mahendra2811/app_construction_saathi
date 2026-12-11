import * as Crypto from "expo-crypto";

// Hermes may provide random values without SubtleCrypto. Supabase PKCE needs S256.
const runtimeCrypto: Partial<typeof globalThis.crypto> = globalThis.crypto ?? {};
if (typeof runtimeCrypto.getRandomValues !== "function") {
  Object.defineProperty(runtimeCrypto, "getRandomValues", { value: Crypto.getRandomValues });
}
if (typeof runtimeCrypto.subtle?.digest !== "function") {
  Object.defineProperty(runtimeCrypto, "subtle", {
    value: {
      digest(algorithm: AlgorithmIdentifier, data: BufferSource) {
        const name = typeof algorithm === "string" ? algorithm : algorithm.name;
        if (name !== "SHA-256") throw new Error("Unsupported digest algorithm.");
        return Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, data);
      },
    },
  });
}
if (!globalThis.crypto) Object.defineProperty(globalThis, "crypto", { value: runtimeCrypto });
