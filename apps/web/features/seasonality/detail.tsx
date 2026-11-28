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
  return (
    <section className="unified-method season-detail" aria-labelledby="season-title">
      <h2 id="season-title">{production.label} au fil de l’année</h2>
      <p>{context.level === 1
        ? `Calendrier indicatif pour ${months[month - 1]} – ${context.periods.map(period => period.label).join(", ")}.`
        : context.level === 4 ? context.reason : null}</p>
      <p>Stade estimé et stade observé indisponibles. {production.gaps}</p>
      {periods.length > 0 && <>
        <table className="season-calendar">
          <caption>Périodes indicatives documentées</caption>
          <thead><tr><th scope="col">Période</th>{months.map((label, i) => <th key={label} scope="col" aria-current={i + 1 === month ? "date" : undefined}>{label}</th>)}</tr></thead>
          <tbody>{periods.map(period => <tr key={period.label}>
            <th scope="row">{period.label}</th>
            {months.map((label, i) => <td key={label} data-active={inSeason(period, i + 1)}>{inSeason(period, i + 1) ? <span aria-label="Période indicative">●</span> : "·"}</td>)}
          </tr>)}</tbody>
        </table>
        <ul>{periods.map(period => <li key={period.label}>{period.label} · {period.scope}</li>)}</ul>
      </>}
      {rules.filter(rule => rule.maturity === "A").map(rule => <section key={rule.id}>
        <h3>{rule.hazard} · {rule.period}</h3>
        <p>{rule.limits} {rule.needs}</p>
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
