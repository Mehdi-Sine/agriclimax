import history from "./history.json";
import { SeasonMapLink } from "./panel";
import { inSeason, seasonalContext } from "./model";
import type { SeasonalPublication } from "./publication";
import { SEASON_VERSION, sources } from "./registry";
import "./seasonality.css";

const months = Array.from({ length: 12 }, (_, index) =>
  new Intl.DateTimeFormat("fr-FR", { month: "short", timeZone: "UTC" })
    .format(new Date(Date.UTC(2024, index, 1)))
);

const fullMonth = new Intl.DateTimeFormat("fr-FR", { month: "long", timeZone: "UTC" });

export function SeasonDetail({ publication, month }: { publication: SeasonalPublication; month: number }) {
  const { production, calendar, historical: showHistory, associations } = publication;
  const context = seasonalContext(production, month);
  const periods = calendar ? production.periods ?? [] : [];
  const vine = production.id === "vine";
  const historical = [{
    id: "season-history",
    title: "Observations historiques par site",
    series: vine ? history["vine-observed"] : history[production.id as keyof typeof history],
    description: "Les dates correspondent aux relevés du dispositif. L’effectif et l’intervalle de franchissement du stade sont inconnus.",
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
      {calendar && <section aria-label="Mois courant">
        <h3>{fullMonth.format(new Date(Date.UTC(2024, month - 1, 1)))}</h3>
        {context.level === 1
          ? <ul>{context.periods.map(period => <li key={period.label}><strong>{period.label}</strong> · {period.scope}</li>)}</ul>
          : <p>Aucun repère calendaire documenté pour ce mois.</p>}
      </section>}
      {!calendar && showHistory && <p>Série historique disponible. Calendrier régional à documenter.</p>}

      {periods.length > 0 && <>
        <table className="season-calendar">
          <caption>Frise annuelle · repères indicatifs</caption>
          <thead><tr><th scope="col">Repère</th>{months.map((label, i) => <th key={label} scope="col" aria-current={i + 1 === month ? "date" : undefined}>{label}</th>)}</tr></thead>
          <tbody>{periods.map(period => <tr key={period.label}>
            <th scope="row">{period.label}</th>
            {months.map((label, i) => <td key={label} data-active={inSeason(period, i + 1)}>{inSeason(period, i + 1) ? <span aria-label="Période indicative">●</span> : "·"}</td>)}
          </tr>)}</tbody>
        </table>
        <ul>{periods.map(period => <li key={period.label}>{period.label} · {period.scope} <a href={sources[period.reference].url}>{sources[period.reference].organization}</a></li>)}</ul>
      </>}
      {showHistory && historical.map(({ id, title, series: seriesList, description, valueLabel, sourceLabel }) => <section
        key={id} aria-labelledby={id}>
        <h3 id={id}>{title}</h3>
        {seriesList?.length ? <>
          <p>{description}</p>
          {vine && id === "season-history" && <p>Le stade de maturation BBCH 85 suit la définition de TEMPO. Deux relevés de Pinot noir à Bergheim en 2002 ont été écartés des résumés pour inversion des dates de floraison et de maturation.</p>}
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
      {associations.length > 0 && <section aria-labelledby="season-sensitivity">
        <h3 id="season-sensitivity">Sensibilités documentées et cartes météo</h3>
        {associations.map(rule => <section key={rule.id}>
        <h4>{rule.hazard} · {rule.period}</h4>
        <p>{rule.limits} {rule.scope} <a href={sources[rule.reference].url}>{sources[rule.reference].organization}</a></p>
        <p>{rule.threshold} · Résultat en {rule.unit}. {rule.window}.</p>
        <SeasonMapLink path="/analyse" params={{ production: rule.view, agro: rule.indicator }} label="Voir l’indicateur météo" />
      </section>)}
      </section>}
      {production.presence ? <p><SeasonMapLink path="/productions"
        params={{ agri_production: production.presence.indicator, echelle: "pra" }}
        label={`Carte de présence · ${production.presence.label}`}
        selectedLabel={`Carte et fiche PRA · ${production.presence.label}`} /></p> :
        <p>Carte de présence spécifique indisponible.</p>}
      <details><summary>Sources et limites · {SEASON_VERSION}</summary>
        <p>Les repères s’appliquent aux domaines indiqués. La carte de présence renseigne les surfaces déclarées à la PRA. Stade courant et impact restent indéterminés.</p>
        <ul>{production.references.map(id => <li key={id}>{sources[id].scope} <a href={sources[id].url}>{sources[id].organization} · {sources[id].title}</a></li>)}</ul>
      </details>
    </section>
  );
}
