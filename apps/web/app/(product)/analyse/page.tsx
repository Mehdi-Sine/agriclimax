import { SeasonDetail } from "../../../features/seasonality/detail";
import { SeasonalityPanel } from "../../../features/seasonality/panel";
import { seasonalPublication } from "../../../features/seasonality/publication";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ saison?: string | string[] }>;
}) {
  const { saison } = await searchParams;
  const review = process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development";
  const options = seasonalPublication(review);
  if (!options.length) return null;

  const selected = saison === undefined
    ? options.find(option => option.calendar) ?? options[0]
    : options.find(option => option.production.id === saison);
  const month = Number(new Intl.DateTimeFormat("en", {
    timeZone: "Europe/Paris", month: "numeric",
  }).format(new Date()));
  return <SeasonalityPanel
    activeId={selected?.production.id}
    options={options.map(({ production: { id, label } }) => ({ id, label }))}
  >
    {review && <p>Proposition à valider par le propriétaire.</p>}
    {selected
      ? <SeasonDetail publication={selected} month={month} />
      : <p>Calendrier indisponible pour cette production.</p>}
  </SeasonalityPanel>;
}
