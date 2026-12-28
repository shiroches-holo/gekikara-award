import {CONFIG} from './config';
import {sha256Hex} from './sha256';
const ACCESS_KEY='gekikara-award-member-access';
export function hasMemberAccess():boolean{
 try{return localStorage.getItem(ACCESS_KEY)===CONFIG.memberPassphraseHash}catch{return false}
}
export function rememberMemberAccess():boolean{
 try{localStorage.setItem(ACCESS_KEY,CONFIG.memberPassphraseHash);return true}catch{return false}
}
export async function checkMemberPassphrase(input:string):Promise<boolean>{
 const normalized=input.trim().normalize('NFC');
 const bytes=new TextEncoder().encode(normalized);
 let hash:string;
 try{
  const buffer=await globalThis.crypto.subtle.digest('SHA-256',bytes);
  hash=Array.from(new Uint8Array(buffer),b=>b.toString(16).padStart(2,'0')).join('');
 }catch{
  hash=sha256Hex(bytes);
 }
 return hash===CONFIG.memberPassphraseHash;
}
