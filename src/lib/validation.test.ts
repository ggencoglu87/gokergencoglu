import {describe,expect,it} from "vitest";
import {inquirySchema} from "./validation";
const inquiry={name:"Ada Example",email:"ada@example.com",company:"",message:"I would like to discuss a project.",type:"project",locale:"en",turnstileToken:"test-token"};
describe("public inquiry validation",()=>{
  it("accepts all supported request categories",()=>{
    for(const type of ["contact","hire","job_offer","project","quote","partnership","meeting"])expect(inquirySchema.safeParse({...inquiry,type}).success).toBe(true);
  });
  it("trims names and rejects invalid email addresses",()=>{
    expect(inquirySchema.parse({...inquiry,name:"  Ada Example  "}).name).toBe("Ada Example");
    expect(inquirySchema.safeParse({...inquiry,email:"not-an-email"}).success).toBe(false);
  });
  it("rejects messages outside size limits and unsupported request types",()=>{
    expect(inquirySchema.safeParse({...inquiry,message:"too short"}).success).toBe(false);
    expect(inquirySchema.safeParse({...inquiry,message:"x".repeat(5001)}).success).toBe(false);
    expect(inquirySchema.safeParse({...inquiry,type:"salary_negotiation"}).success).toBe(false);
  });
  it("rejects submitted honeypot fields",()=>{
    expect(inquirySchema.safeParse({...inquiry,website:"automated"}).success).toBe(false);
  });
});

