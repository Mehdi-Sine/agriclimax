import {editionForecastRendering} from '../../../../lib/server/edition-forecast';
import {operationalEditions} from "../../../../lib/server/editorial-published";
import {editionMaps} from "../../../../lib/server/edition-maps";
import {publishedMapCatalogue} from "../../../../lib/server/journal-publication";
export async function GET(request:Request){
  const p=new URL(request.url).searchParams,id=p.get("id"),mapId=p.get("map"),date=p.get("date");
  const headers={"Cache-Control":"no-store"};
  if(!id||!/^[a-f0-9]{64}$/.test(id)||mapId!==null&&!/^[a-f0-9]{64}$/.test(mapId))return Response.json({status:"absent",code:"MAP_EDITION_ID"},{status:400,headers});
  try{
    const edition=(await operationalEditions(date||undefined)).find(a=>a.edition_id===id&&(!date||a.date===date));
    if(!edition)return Response.json({status:"absent",code:"EDITION_NOT_FOUND"},{status:404,headers});
    const catalogue = !mapId ? await publishedMapCatalogue(edition) : undefined;
    if (catalogue) return Response.json({edition_id:id,edition_checksum:edition.checksum,...catalogue},{headers});
    const {view,bundle}=await editionMaps(edition, mapId ? "map_detail" : "map_catalogue");
    if(!mapId)return Response.json({edition_id:id,edition_checksum:edition.checksum,...view},{headers});
    const map=bundle?.maps.find(m=>m.id===mapId);
    if(!map)return Response.json({status:view.status,code:view.code},{status:view.status==="error"?503:404,headers});
    const rendering=await editionForecastRendering(map,view.status);
    return Response.json({... (rendering?{forecast_rendering:rendering}:{}),map,edition_id:id,edition_checksum:edition.checksum,bundle_sha256:bundle!.sha256,publication_state:view.status},{headers:{"Cache-Control":view.status==="published"?"public, max-age=31536000, immutable":"no-store",ETag:`"${map.id}"`}});
  }catch{return Response.json({status:"error",code:"MAP_ARCHIVE_UNAVAILABLE"},{status:503,headers});}
}
