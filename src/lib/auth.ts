import { createCipheriv,createDecipheriv,createHash,createHmac,randomBytes,timingSafeEqual } from "node:crypto";
import { SignJWT,jwtVerify } from "jose";
import argon2 from "argon2";
import { cookies } from "next/headers";
import { NextRequest,NextResponse } from "next/server";
import { db } from "@/lib/db";

const cookieName="portfolio_admin";
const accountId="primary";
function secret(){const value=process.env.AUTH_SECRET;if(!value||value.length<32)throw new Error("AUTH_SECRET must be at least 32 characters");return new TextEncoder().encode(value);}
function encryptionKey(){return createHash("sha256").update(secret()).digest();}
export type AdminIdentity={id:string;email:string;passwordHash:string;sessionVersion:number;mfaEnabled:boolean;totpSecretEncrypted:string|null};

export async function authenticateAdmin(email:string,password:string,code?:string):Promise<AdminIdentity|null>{
  const account=await db.adminAccount.findUnique({where:{id:accountId}});
  const configuredEmail=account?.email??process.env.ADMIN_EMAIL;
  const configuredHash=account?.passwordHash??process.env.ADMIN_PASSWORD_HASH;
  if(!configuredEmail||!configuredHash||email.toLowerCase()!==configuredEmail.toLowerCase())return null;
  let valid=false;try{valid=await argon2.verify(configuredHash,password);}catch{return null;}
  if(!valid)return null;
  if(account?.mfaEnabled){const encrypted=account.totpSecretEncrypted;if(!encrypted||!code||!verifyTotp(decryptSecret(encrypted),code))return null;}
  if(account)return account;
  return db.adminAccount.upsert({where:{id:accountId},create:{id:accountId,email:configuredEmail,passwordHash:configuredHash},update:{}});
}
export async function verifyPassword(password:string,hash?:string){const target=hash??(await db.adminAccount.findUnique({where:{id:accountId}}))?.passwordHash??process.env.ADMIN_PASSWORD_HASH;if(!target)return false;try{return await argon2.verify(target,password);}catch{return false;}}
export async function setSession(account?:Pick<AdminIdentity,"id"|"email"|"sessionVersion">){
  const identity=account??await db.adminAccount.findUnique({where:{id:accountId}});if(!identity)throw new Error("Admin account is not initialized");
  const token=await new SignJWT({role:"admin",email:identity.email,version:identity.sessionVersion}).setSubject(identity.id).setProtectedHeader({alg:"HS256"}).setIssuedAt().setExpirationTime("8h").sign(secret());
  const jar=await cookies();jar.set(cookieName,token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:8*60*60});
}
export async function clearSession(){const jar=await cookies();jar.delete(cookieName);}
export async function currentAdmin():Promise<AdminIdentity|null>{
  try{const token=(await cookies()).get(cookieName)?.value;if(!token)return null;const {payload}=await jwtVerify(token,secret(),{algorithms:["HS256"]});if(payload.role!=="admin"||payload.sub!==accountId)return null;const account=await db.adminAccount.findUnique({where:{id:accountId}});if(!account||payload.email!==account.email||payload.version!==account.sessionVersion)return null;return account;}catch{return null;}
}
export async function isAdmin(){return !!(await currentAdmin());}
export function sameOrigin(req:NextRequest){const origin=req.headers.get("origin");const host=req.headers.get("host");return !!origin&&!!host&&new URL(origin).host===host;}
export function unauthorized(){return NextResponse.json({error:"Unauthorized"},{status:401});}

export function newTotpSecret(){return base32Encode(randomBytes(20));}
export function totpUri(secretValue:string,email:string){return `otpauth://totp/${encodeURIComponent(`Goker Gencoglu:${email}`)}?secret=${secretValue}&issuer=Goker%20Gencoglu&algorithm=SHA1&digits=6&period=30`;}
export function verifyTotp(secretValue:string,token:string,now=Date.now()){
  if(!/^\d{6}$/.test(token))return false;
  const key=base32Decode(secretValue);const counter=Math.floor(now/30000);
  for(let window=-1;window<=1;window++){const buffer=Buffer.alloc(8);buffer.writeBigUInt64BE(BigInt(counter+window));const digest=createHmac("sha1",key).update(buffer).digest();const offset=digest[digest.length-1]&15;const value=(digest.readUInt32BE(offset)&0x7fffffff)%1000000;const expected=Buffer.from(String(value).padStart(6,"0"));if(timingSafeEqual(expected,Buffer.from(token)))return true;}
  return false;
}
export function encryptSecret(value:string){const iv=randomBytes(12);const cipher=createCipheriv("aes-256-gcm",encryptionKey(),iv);const encrypted=Buffer.concat([cipher.update(value,"utf8"),cipher.final()]);return `v1:${iv.toString("base64url")}:${cipher.getAuthTag().toString("base64url")}:${encrypted.toString("base64url")}`;}
export function decryptSecret(value:string){const [version,iv,tag,encrypted]=value.split(":");if(version!=="v1"||!iv||!tag||!encrypted)throw new Error("Invalid encrypted TOTP secret");const decipher=createDecipheriv("aes-256-gcm",encryptionKey(),Buffer.from(iv,"base64url"));decipher.setAuthTag(Buffer.from(tag,"base64url"));return Buffer.concat([decipher.update(Buffer.from(encrypted,"base64url")),decipher.final()]).toString("utf8");}
function base32Encode(data:Uint8Array){const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";let bits=0,value=0,out="";for(const byte of data){value=(value<<8)|byte;bits+=8;while(bits>=5){out+=alphabet[(value>>>(bits-5))&31];bits-=5;}}if(bits)out+=alphabet[(value<<(5-bits))&31];return out;}
function base32Decode(input:string){const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";let bits=0,value=0;const out:number[]=[];for(const char of input.toUpperCase().replace(/=+$/,"")){const digit=alphabet.indexOf(char);if(digit<0)throw new Error("Invalid base32 secret");value=(value<<5)|digit;bits+=5;if(bits>=8){bits-=8;out.push((value>>>bits)&255);}}return Buffer.from(out);}
