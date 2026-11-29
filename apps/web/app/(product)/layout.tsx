import { Suspense } from 'react';
import { UnifiedWorkspace } from '../../features/unified/workspace';
import { agronomicSituationsPublished } from "../../features/seasonality/publication";
export default function ProductLayout({children}:{children:React.ReactNode}) {
  const situationsPublished = agronomicSituationsPublished;
  return <><Suspense fallback={<main>Chargement d’Climacta…</main>}><UnifiedWorkspace situationsPublished={situationsPublished}>{children}</UnifiedWorkspace></Suspense></>;
}
