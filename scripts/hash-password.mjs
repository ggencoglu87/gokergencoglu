import argon2 from "argon2";
import { stdin,stdout } from "node:process";
const password=await new Promise((resolve,reject)=>{
  if(!stdin.isTTY){let value="";stdin.setEncoding("utf8");stdin.on("data",chunk=>value+=chunk);stdin.on("end",()=>resolve(value.trimEnd()));stdin.on("error",reject);return;}
  let value="";stdin.setRawMode(true);stdin.resume();stdout.write("Admin password (hidden): ");
  const onData=chunk=>{for(const char of chunk.toString()){
    if(char==="\u0003"){stdin.setRawMode(false);stdout.write("\n");process.exit(130);}
    if(char==="\r"||char==="\n"){stdin.setRawMode(false);stdin.pause();stdin.off("data",onData);stdout.write("\n");resolve(value);return;}
    if(char==="\u007f"){value=value.slice(0,-1);continue;}value+=char;
  }};stdin.on("data",onData);
});
if(typeof password!=="string"||password.length<16)throw new Error("Use at least 16 characters.");
console.log(await argon2.hash(password,{type:argon2.argon2id,memoryCost:19456,timeCost:2,parallelism:1}));

