import { z } from "zod";
export const inquirySchema=z.object({
  name:z.string().trim().min(2).max(100),
  email:z.email().max(254),
  company:z.string().trim().max(120).optional().default(""),
  message:z.string().trim().min(10).max(5000),
  preferredTime:z.string().max(80).optional().default(""),
  timezone:z.string().max(100).optional().default(""),
  type:z.enum(["contact","hire","job_offer","project","quote","partnership","meeting"]),
  locale:z.enum(["en","tr"]),
  website:z.string().max(0).optional(),
  turnstileToken:z.string().optional().default("")
});

