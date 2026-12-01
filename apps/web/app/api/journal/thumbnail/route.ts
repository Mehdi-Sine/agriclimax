import {readJournalPublication, readJournalThumbnail} from "../../../../lib/server/journal-publication";
import {editionForecastRendering} from '../../../../lib/server/edition-forecast';
import {operationalEditions} from "../../../../lib/server/editorial-published";
import {editionMaps} from "../../../../lib/server/edition-maps";
import {coverageEnabledFor} from "../../../../features/cartography/coverage";
import {RECIPES} from "../../../../features/multiproduction/registry";
import {periodSupportDocument} from "../../../../lib/server/spatial-restitution";
import {mapThumbnail} from "../../../../lib/server/map-thumbnail";
import {THUMBNAIL_VERSION} from "../../../../features/edition-maps/carousel-model";
export const runtime = "nodejs";
const noStore = {"Cache-Control": "no-store"};
// The report can reuse a durable or in-memory published thumbnail.
// This path never loads a map or calls the renderer.
const publishedThumbnails = new Map<string, Uint8Array>();
export async function GET(request: Request) {
  const p = new URL(request.url).searchParams, id = p.get("id"), mapId = p.get("map");
  if (!id || !mapId || !/^[a-f0-9]{64}$/.test(id) || !/^[a-f0-9]{64}$/.test(mapId) || p.get("v") !== THUMBNAIL_VERSION)
    return Response.json({status: "absent", code: "THUMBNAIL_ID"}, {status: 400, headers: noStore});
  const sha = p.get("sha");
  if (sha !== null) {
    if (!/^[a-f0-9]{64}$/.test(sha)) return Response.json({status: "absent", code: "THUMBNAIL_ID"}, {status:400, headers:noStore});
    try {
      const publication = await readJournalPublication(id);
      if (!publication || !publication.thumbnails.some(ref => ref.map_id === mapId && ref.sha256 === sha)) return new Response(null, {status:404, headers:noStore});
      const etag = `"${sha}"`;
      const headers = {"Content-Type":"image/webp", "X-Content-Type-Options":"nosniff", ETag:etag,
        "Cache-Control":"public, max-age=31536000, immutable",
        "CDN-Cache-Control":"public, s-maxage=86400, stale-while-revalidate=604800"};
      // A conditional response can use the exact reference validated by the
      // immutable index. Fresh responses still verify the object bytes.
      if (request.headers.get("if-none-match") === etag) return new Response(null, {status:304, headers});
      const raw = await readJournalThumbnail(publication, mapId, sha);
      return raw ? new Response(new Uint8Array(raw), {headers}) : new Response(null, {status:404, headers:noStore});
    } catch {return Response.json({status:"error", code:"THUMBNAIL_UNAVAILABLE"}, {status:503, headers:noStore});}
  }
  const key = `${id}/${mapId}`;
  if (p.get("cached") === "1") {
    try {
      const inMemory = publishedThumbnails.get(key);
      if (inMemory) return new Response(new Uint8Array(inMemory), {headers:{...noStore,"Content-Type":"image/webp"}});
      const publication = await readJournalPublication(id);
      const ref = publication?.thumbnails.find(t => t.map_id === mapId);
      const raw = publication && ref && await readJournalThumbnail(publication, mapId, ref.sha256);
      if (raw) return new Response(new Uint8Array(raw), {headers:{...noStore,"Content-Type":"image/webp"}});
    } catch {/* The report can proceed without its optional illustration. */}
    return new Response(null, {status:404,headers:noStore});
  }
  try {
    const edition = (await operationalEditions()).find(e => e.edition_id === id);
    if (!edition) return Response.json({status: "absent"}, {status: 404, headers: noStore});
    if (process.env.AGRICLIMAX_MAP_PREVIEW_ENABLED !== "true") {
      const publication = await readJournalPublication(id).catch(() => null);
      const ref = publication?.thumbnails.find(t => t.map_id === mapId);
      if (publication && ref && publication.edition.checksum === edition.checksum && publication.edition.date === edition.date) {
        const etag = `"${ref.sha256}"`;
        const headers = {"Content-Type":"image/webp", "X-Content-Type-Options":"nosniff", ETag:etag,
          "Cache-Control":"public, max-age=86400, stale-while-revalidate=604800"};
        if (request.headers.get("if-none-match") === etag) return new Response(null, {status:304, headers});
        const raw = await readJournalThumbnail(publication, mapId, ref.sha256).catch(() => null);
        if (raw) return new Response(new Uint8Array(raw), {headers});
      }
    }
    const {view, bundle} = await editionMaps(edition, "legacy_thumbnail"), map = bundle?.maps.find(m => m.id === mapId);
    if (!map) return Response.json({status: view.status, code: view.code}, {status: view.status === "error" ? 503 : 404, headers: noStore});
    // Published rendering is frozen by the bundle version; rollout changes cannot repaint an archive.
    const exhaustive = map.rendering?.version === 'couv06-history-1' || (coverageEnabledFor(map.nature) && view.status === 'preview');
    const variables = RECIPES.find(r=>r.id===map.indicator)?.kernel.variables;
    const spatial = exhaustive && !map.rendering && map.nature==='reanalysis' && variables?.length===1 && variables[0]!=='humidity'
      ? await periodSupportDocument(map.period[0],map.period[1],variables[0]) : null;
    const rendering=exhaustive?await editionForecastRendering(map,view.status):undefined;
    const rendered=rendering?{...map,rows:map.rows.map(r=>({...r,quality:rendering.qualities[r.territoryId]}))}:map;
    const {bytes, etag} = await mapThumbnail(rendered,{exhaustive,coveredSupport:map.rendering?.covered_support??rendering?.collection??(spatial?.verified?spatial.collection:null)});
    if (view.status === "published" && !publishedThumbnails.has(key) && bytes.length <= 192*1024) {
      if (publishedThumbnails.size >= 24) publishedThumbnails.delete(publishedThumbnails.keys().next().value!);
      publishedThumbnails.set(key, bytes);
    }
    const headers = {"Content-Type": "image/webp", "X-Content-Type-Options": "nosniff", ETag: etag,
      "Cache-Control": view.status === "published" ? "public, max-age=86400, stale-while-revalidate=604800" : "no-store"};
    if (view.status === "published" && request.headers.get("if-none-match") === etag) return new Response(null, {status: 304, headers});
    return new Response(new Uint8Array(bytes), {headers});
  } catch {return Response.json({status: "error", code: "THUMBNAIL_UNAVAILABLE"}, {status: 503, headers: noStore});}
}
