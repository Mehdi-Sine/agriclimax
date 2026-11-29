import { Suspense } from 'react';
import { UnifiedWorkspace } from '../../features/unified/workspace';
export default function ProductLayout({children}:{children:React.ReactNode}) {
  const situationsPreview = process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development";
  return <><Suspense fallback={<main>Chargement d’Climacta…</main>}><UnifiedWorkspace situationsPreview={situationsPreview}>{children}</UnifiedWorkspace></Suspense></>;
}
