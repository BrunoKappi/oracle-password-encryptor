import CryptoJS from "crypto-js";

const CRYPTO_KEY = "r36182b211502tb68dded582a4696f11";
const KEY_WORD_ARRAY = CryptoJS.enc.Utf8.parse(CRYPTO_KEY);
const IV_WORD_ARRAY = CryptoJS.enc.Hex.parse("00000000000000000000000000000000");

function encodeBase64Url(input: string): string {
  const utf8Words = CryptoJS.enc.Utf8.parse(input);
  return CryptoJS.enc.Base64.stringify(utf8Words)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function decodeBase64Url(input: string): string {
  let base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLength = base64.length % 4;
  if (padLength === 2) {
    base64 += "==";
  } else if (padLength === 3) {
    base64 += "=";
  } else if (padLength === 1) {
    throw new Error("Entrada Base64Url invalida.");
  }
  return CryptoJS.enc.Utf8.stringify(CryptoJS.enc.Base64.parse(base64));
}

export function encryptPassword(plainText: string): string {
  if (!plainText) {
    return "";
  }
  const encrypted = CryptoJS.AES.encrypt(
    CryptoJS.enc.Utf8.parse(plainText),
    KEY_WORD_ARRAY,
    {
      iv: IV_WORD_ARRAY,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Iso10126,
    }
  );
  const base64Cipher = CryptoJS.enc.Base64.stringify(encrypted.ciphertext);
  return encodeBase64Url(base64Cipher);
}

export function decryptPassword(cipherText: string): string {
  if (!cipherText) {
    return "";
  }
  const innerBase64 = decodeBase64Url(cipherText.trim());
  const cipherParams = CryptoJS.lib.CipherParams.create({
    ciphertext: CryptoJS.enc.Base64.parse(innerBase64),
  });
  const decrypted = CryptoJS.AES.decrypt(cipherParams, KEY_WORD_ARRAY, {
    iv: IV_WORD_ARRAY,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Iso10126,
  });
  return decrypted.toString(CryptoJS.enc.Utf8);
}
