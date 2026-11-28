import { SeasonDetail } from "../../../features/seasonality/detail";
import { SeasonalityPanel } from "../../../features/seasonality/panel";
import { productions } from "../../../features/seasonality/registry";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ saison?: string | string[] }>;
}) {
  const { saison } = await searchParams;
  const options = productions.filter(production => production.maturity === "A");
  const selected = options.find(production => production.id === saison);
  const month = Number(new Intl.DateTimeFormat("en", {
    timeZone: "Europe/Paris", month: "numeric",
  }).format(new Date()));
  return <SeasonalityPanel options={options.map(({ id, label }) => ({ id, label }))}>
    {selected && <SeasonDetail production={selected} month={month} />}
    {saison !== undefined && !selected && <p>Calendrier indisponible pour cette production.</p>}
  </SeasonalityPanel>;
}
