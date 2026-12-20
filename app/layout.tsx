import './style.css';
export const metadata={title:'PANEL — Read beyond',description:'Your personal comic and manga library'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
export const viewport={width:'device-width',initialScale:1,viewportFit:'cover',themeColor:'#111216'};
