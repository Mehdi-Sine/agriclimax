import history from "./history.json";
import { SeasonMapLink } from "./panel";
import { inSeason, seasonalContext, windows } from "./model";
import { SEASON_VERSION, sources, type ProductionSeason } from "./registry";
import "./seasonality.css";

const months = Array.from({ length: 12 }, (_, index) =>
  new Intl.DateTimeFormat("fr-FR", { month: "short", timeZone: "UTC" })
    .format(new Date(Date.UTC(2024, index, 1)))
);

export function SeasonDetail({ production, month }: { production: ProductionSeason; month: number }) {
  const context = seasonalContext(production, month);
  const periods = production.maturity === "A" ? production.periods ?? [] : [];
  const rules = windows.filter(window => window.productions.includes(production.id));
  const vine = production.id === "vine";
  const historical = [{
    id: "season-history",
    title: "Observations datées",
    series: vine ? history["vine-observed"] : history[production.id as keyof typeof history],
    description: "Relevés historiques par site. Le nombre de plants examinés est inconnu.",
    valueLabel: "Date ou intervalle",
    sourceLabel: vine ? "INRAE PHENOCLIM via TEMPO · Licence Ouverte 2.0" : "INRAE PHETEC · Licence Ouverte 2.0",
  }];
  if (vine) historical.push({
    id: "season-history-basin",
    title: "Statistiques historiques de bassin",
    series: history.vine,
    description: "Indice composite publié de vendanges. Une valeur négative situe l’indice avant le 31 août.",
    valueLabel: "Indice (jours après le 31 août)",
    sourceLabel: "Daux et al. · CC BY 3.0",
  });
  return (
    <section className="unified-method season-detail" aria-labelledby="season-title">
      <h2 id="season-title">{production.label} au fil de l’année</h2>
      <p>{context.level === 1
        ? `Calendrier habituel pour ${months[month - 1]} – ${context.periods.map(period => period.label).join(", ")}.`
        : context.level === 4 ? context.reason : null}</p>

      {periods.length > 0 && <>
        <table className="season-calendar">
          <caption>Calendrier habituel · repères indicatifs</caption>
          <thead><tr><th scope="col">Période</th>{months.map((label, i) => <th key={label} scope="col" aria-current={i + 1 === month ? "date" : undefined}>{label}</th>)}</tr></thead>
          <tbody>{periods.map(period => <tr key={period.label}>
            <th scope="row">{period.label}</th>
            {months.map((label, i) => <td key={label} data-active={inSeason(period, i + 1)}>{inSeason(period, i + 1) ? <span aria-label="Période indicative">●</span> : "·"}</td>)}
          </tr>)}</tbody>
        </table>
        <ul>{periods.map(period => <li key={period.label}>{period.label} · {period.scope} <a href={sources[period.reference].url}>{sources[period.reference].organization}</a></li>)}</ul>
      </>}
      {historical.map(({ id, title, series: seriesList, description, valueLabel, sourceLabel }) => <section
        key={id} aria-labelledby={id}>
        <h3 id={id}>{title}</h3>
        {seriesList?.length ? <>
          <p>{description}</p>
          {vine && id === "season-history" && <p>Le stade de maturation BBCH 85 suit la définition de TEMPO. La chronologie de deux relevés de Bergheim reste à vérifier.</p>}
          {seriesList.map(series => <details key={series.zone + series.label}>
            <summary>{series.zone} · {series.label} · {series.entries.length} {series.entries.length === 1 ? "campagne" : "campagnes"}</summary>
            {series.entries.length > 1 && <p>Médiane des relevés {series.median} · Étendue {series.interval}</p>}
            <table className="season-history">
              <thead><tr><th scope="col">Campagne</th><th scope="col">{valueLabel}</th><th scope="col">Relevés</th></tr></thead>
              <tbody>{series.entries.map(entry => <tr key={entry.year}>
                <th scope="row">{entry.year}</th><td>{entry.display}</td><td>{entry.count}</td>
              </tr>)}</tbody>
            </table>
            <p><a href={series.source}>{sourceLabel}</a></p>
          </details>)}
        </> : <p>Série datée indisponible dans le référentiel.</p>}
      </section>)}
      <p><strong>Estimation expérimentale</strong> · Indisponible. {production.gaps}</p>
      {rules.filter(rule => rule.maturity === "A").map(rule => <section key={rule.id}>
        <h3>{rule.hazard} · {rule.period}</h3>
        <p>{rule.limits} {rule.needs} <a href={sources[rule.reference].url}>{sources[rule.reference].organization}</a></p>
        <SeasonMapLink path="/analyse" params={{ production: rule.view, agro: rule.indicator }} label="Voir l’indicateur météo" />
      </section>)}
      {production.presence ? <p><SeasonMapLink path="/productions"
        params={{ agri_production: production.presence.indicator, echelle: "pra" }}
        label={`Carte de présence · ${production.presence.label}`}
        selectedLabel={`Carte et fiche PRA · ${production.presence.label}`} /></p> :
        <p>Carte de présence spécifique indisponible.</p>}
      <details><summary>Sources et limites · {SEASON_VERSION}</summary>
        <ul>{production.references.map(id => <li key={id}>{sources[id].scope} <a href={sources[id].url}>{sources[id].organization} · {sources[id].title}</a></li>)}</ul>
      </details>
    </section>
  );
}
