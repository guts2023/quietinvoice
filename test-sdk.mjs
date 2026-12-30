import { initSdk, createUserKeyring, getPayAddressFromKeyring, isValidPayAddress, decodePayAddress } from "@anomaorg/anoma-app-sdk";
// initSdk browser-only
const kr = createUserKeyring();
const addr = getPayAddressFromKeyring(kr);
console.log("addr len", addr.length, addr.slice(0,40)+"...");
console.log("valid", isValidPayAddress(addr));
console.log("invalid demo", isValidPayAddress("demo-pay-address-NightCoder-not-a-real-key"));
const dec = decodePayAddress(addr);
console.log("decoded keys", Object.keys(dec));
