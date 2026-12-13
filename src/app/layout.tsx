import type {Metadata} from "next";
export const metadata:Metadata={metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL||"https://gokergencoglu.com"),title:"Goker Gencoglu",description:"Information Technology, cybersecurity, network infrastructure, Linux and Windows systems."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en" suppressHydrationWarning><body><script dangerouslySetInnerHTML={{__html:`try{var theme=localStorage.getItem("theme");if(theme==="light"||theme==="dark")document.documentElement.dataset.theme=theme}catch{}`}}/>{children}</body></html>}

