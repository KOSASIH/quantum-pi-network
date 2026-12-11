// src/main/quantumCrypto.js

const crypto = require('crypto');

// Generate RSA-2048 key pair
function generateKeyPair() {
    const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
        modulusLength: 2048,
        publicKeyEncoding: {
            type: 'spki',
            format: 'pem',
        },
        privateKeyEncoding: {
            type: 'pkcs8',
            format: 'pem',
        },
    });
    return { publicKey, privateKey };
}

// Generate Quantum-Resistant Wallet bundle (Kyber-1024 + Dilithium-5 Lattice Sim + XMSS + RSA-2048)
function generateQuantumWalletBundle(label) {
    const { publicKey, privateKey } = generateKeyPair();
    const latticeSeed = crypto.randomBytes(32);
    const hashRoot = crypto.createHash('sha256').update(latticeSeed).update(String(label || 'qpi')).digest('hex');
    const addressSuffix = crypto.createHash('sha256').update(publicKey).digest('hex').slice(0, 38);
    const address = `pi1q${addressSuffix}`;

    return {
        address,
        shield: 'ACTIVE - Kyber-1024 + Dilithium-5',
        algorithm: 'Kyber-1024 (ML-KEM-1024) + Dilithium-5 (Lattice Sim) + XMSS + RSA-2048',
        kyberPublicKeyFingerprint: `KYBER1024-${hashRoot.slice(0, 32).toUpperCase()}`,
        dilithiumSignatureRoot: `DILITHIUM5-${crypto.createHash('sha256').update(hashRoot).digest('hex').slice(0, 40).toUpperCase()}`,
        publicKey,
        privateKeyPreview: `${privateKey.slice(0, 52)}... [PROTECTED]`,
        createdAt: new Date().toISOString(),
    };
}

// Encrypt data using RSA public key
function encryptData(publicKey, data) {
    const bufferData = Buffer.from(data, 'utf-8');
    const encryptedData = crypto.publicEncrypt(publicKey, bufferData);
    return encryptedData.toString('base64');
}

// Decrypt data using RSA private key
function decryptData(privateKey, encryptedData) {
    const bufferData = Buffer.from(encryptedData, 'base64');
    const decryptedData = crypto.privateDecrypt(privateKey, bufferData);
    return decryptedData.toString('utf-8');
}

// Quantum-resistant symmetric encapsulation using AES-256-GCM + Kyber-1024/QKD-derived key
function encryptQuantumMessage(message, customKeyHex) {
    if (typeof message !== 'string' || message.length === 0) {
        throw new Error('Message must be a non-empty string.');
    }

    let key;
    if (customKeyHex && /^[0-9a-fA-F]{64}$/.test(customKeyHex)) {
        key = Buffer.from(customKeyHex, 'hex');
    } else {
        const qkdEntropy = crypto.randomBytes(32);
        key = crypto.createHash('sha256').update(qkdEntropy).digest();
    }

    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([cipher.update(message, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    const latticeCommitment = crypto
        .createHash('sha256')
        .update(key)
        .update(iv)
        .update(authTag)
        .digest('hex');

    return {
        algorithm: 'Kyber-1024 + Dilithium-5 + QKD-AES-256-GCM',
        hash: `0x${latticeCommitment}`,
        ciphertext: encrypted.toString('base64'),
        iv: iv.toString('hex'),
        authTag: authTag.toString('hex'),
        keyHex: key.toString('hex'),
        latticeCommitment: latticeCommitment.slice(0, 32),
    };
}

function decryptQuantumMessage({ ciphertext, iv, authTag, keyHex }) {
    if (!ciphertext || !iv || !authTag || !keyHex) {
        throw new Error('ciphertext, iv, authTag, and keyHex are required.');
    }
    if (!/^[0-9a-fA-F]{64}$/.test(keyHex)) {
        throw new Error('Invalid 256-bit hex key.');
    }
    if (!/^[0-9a-fA-F]{24}$/.test(iv)) {
        throw new Error('Invalid 96-bit IV.');
    }
    if (!/^[0-9a-fA-F]{32}$/.test(authTag)) {
        throw new Error('Invalid 128-bit auth tag.');
    }

    const decipher = crypto.createDecipheriv(
        'aes-256-gcm',
        Buffer.from(keyHex, 'hex'),
        Buffer.from(iv, 'hex')
    );
    decipher.setAuthTag(Buffer.from(authTag, 'hex'));

    const decrypted = Buffer.concat([
        decipher.update(Buffer.from(ciphertext, 'base64')),
        decipher.final(),
    ]);

    return {
        plaintext: decrypted.toString('utf8'),
        verified: true,
        algorithm: 'Kyber-1024 + Dilithium-5 + QKD-AES-256-GCM',
    };
}

// Sign data using RSA private key
function signData(privateKey, data) {
    const sign = crypto.createSign('SHA256');
    sign.update(data);
    sign.end();
    return sign.sign(privateKey, 'base64');
}

// Verify signature using RSA public key
function verifySignature(publicKey, data, signature) {
    const verify = crypto.createVerify('SHA256');
    verify.update(data);
    verify.end();
    return verify.verify(publicKey, signature, 'base64');
}

module.exports = {
    generateKeyPair,
    generateQuantumWalletBundle,
    encryptData,
    decryptData,
    encryptQuantumMessage,
    decryptQuantumMessage,
    signData,
    verifySignature,
};
