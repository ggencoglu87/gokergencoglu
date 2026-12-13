import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { type Locale } from "@/lib/copy";
import { AdminDashboard } from "@/components/AdminDashboard";
export const metadata={title:"Administration",robots:{index:false,follow:false}};
export default async function AdminPage({params}:{params:Promise<{locale:Locale}>}){const {locale}=await params;if(!await isAdmin())redirect(`/${locale}/admin/login`);return <main id="main" className="adminPage shell"><AdminDashboard locale={locale}/></main>}

