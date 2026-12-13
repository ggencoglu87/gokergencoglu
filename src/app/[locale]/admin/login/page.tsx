import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { AdminLogin } from "@/components/AdminLogin";
import { copy,type Locale } from "@/lib/copy";
export const metadata={title:"Administration sign in",robots:{index:false,follow:false}};
export default async function LoginPage({params}:{params:Promise<{locale:Locale}>}){const {locale}=await params;if(await isAdmin())redirect(`/${locale}/admin`);return <main id="main" className="adminPage shell"><AdminLogin locale={locale} title={copy[locale].adminLogin}/></main>}

