import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server.js";
import { HelmetProvider } from "react-helmet-async";
import CumScriiUnAnuntBun from "../src/pages/CumScriiUnAnuntBun.jsx";
import CumFaciPozeBune from "../src/pages/CumFaciPozeBune.jsx";
import LaCeSaFiiAtent from "../src/pages/LaCeSaFiiAtent.jsx";
import ActeVanzareImobil from "../src/pages/ActeVanzareImobil.jsx";
import CumAlegiUnChirias from "../src/pages/CumAlegiUnChirias.jsx";
import VerificariInchiriereLocuinta from "../src/pages/VerificariInchiriereLocuinta.jsx";

const guidePages = {
  "/ghid-imobiliar/cum-scrii-un-anunt-bun": CumScriiUnAnuntBun,
  "/ghid-imobiliar/cum-faci-poze-bune": CumFaciPozeBune,
  "/ghid-imobiliar/la-ce-sa-fii-atent-cand-cumperi-un-apartament": LaCeSaFiiAtent,
  "/ghid-imobiliar/acte-necesare-pentru-vanzarea-unui-imobil": ActeVanzareImobil,
  "/ghid-imobiliar/cum-alegi-un-chirias-potrivit": CumAlegiUnChirias,
  "/ghid-imobiliar/ce-trebuie-sa-verifici-inainte-sa-inchiriezi-o-locuinta": VerificariInchiriereLocuinta,
};

export function renderPublicPage(route) {
  if (route === "/anunturi") {
    return {
      title: "Anunțuri imobiliare - Oltenița Imobiliare",
      description: "Toate anunțurile de vânzare și închiriere din Oltenița și împrejurimi.",
      content: '<main><h1>Toate anunțurile</h1><p>Explorează oferta din județul Călărași.</p><p><a href="/observator-imobiliar">Caută după localitate</a> · <a href="/adauga-anunt">Publică un anunț</a></p></main>',
    };
  }

  const Article = guidePages[route];
  const context = {};
  const content = renderToStaticMarkup(
    <HelmetProvider context={context}>
      <StaticRouter location={route}><Article /></StaticRouter>
    </HelmetProvider>
  );
  const { title, meta } = context.helmet;
  return {
    title: title.toComponent()[0].props.children,
    description: meta.toComponent().find(({ props }) => props.name === "description").props.content,
    content,
  };
}
