/* Kat-a-Mar — service worker — v182
   Le numéro doit toujours correspondre à const VERSION dans index.html. */
const CACHE = "kat-a-mar-v225";
/* Les cours (hauturier, permis belge) sont des pages à part du dépôt : sans
   elles dans cette liste, elles ne seraient jamais disponibles sans réseau. */
const FILES = ["./", "./index.html", "./permis-hauturier.html", "./hauturier-entrainement.html", "./hauturier-hors-carte.html", "./hauturier-qcm.html", "./qcm-src.html", "./qcm-vhf.html", "./qcm-src-erreurs.html", "./examens-blancs.html", "./radio-exemples-voix.html", "./cours-radio.html", "./hauturier-amers.html", "./hauturier-prendre-coordonnees.html", "./hauturier-carte-9999-releve.html", "./hauturier-coordonnees.html", "./hauturier-regle-cras.html", "./hauturier-exercices-cras.html", "./hauturier-probleme-dumet-hoedic.html", "./hauturier-vecteurs-courant.html", "./hauturier-pourquoi-multiplier.html", "./hauturier-triangles-quelconques.html", "./hauturier-recettes-rapides.html", "./hauturier-pieges-route-cap.html", "./hauturier-cap-releve.html", "./hauturier-triangle-courant.html", "./hauturier-formules-courant.html", "./hauturier-divers-examen.html", "./hauturier-calcul-courant-cercle.html", "./hauturier-qcm-meteo-anime.html", "./hauturier-dessins-divers.html", "./hauturier-traces-examens.html", "./hauturier-traces-examens-cras.html", "./hauturier-description-phares.html", "./phares-quiberon-carte-9999-v1.2.jpg", "./verification-examens-1-2-3-4-10-v1.3.pdf", "./fiche-courant-v1.0.pdf", "./pourquoi-formules-cas1-v1.1.pdf", "./pourquoi-formules-cas2-v1.2.pdf", "./pourquoi-formules-cas3-v1.2.pdf", "./fiche-vent-beaufort-v1.0.pdf",
               "./permis-belge.html", "./permis-belge-m1.html",
               "./permis-belge-erreurs.html", "./permis-belge-qcm-balises.html",
               "./permis-belge-qcm-feux-sons.html", "./permis-belge-cotier-feux.html", "./permis-belge-cotier-sons.html", "./permis-belge-sons-animes.html", "./permis-belge-logique-sons.html", "./permis-belge-cotier-meteo.html", "./permis-belge-cotier-caps.html", "./permis-belge-erreurs-cotier.html", "./permis-belge-pratique-helice.html", "./permis-belge-pratique-manoeuvres.html", "./permis-belge-pratique-amarres.html", "./permis-belge-cotier-secours.html", "./permis-belge-cotier-port-ostende.html", "./permis-belge-longueurs.html", "./permis-belge-croisements.html", "./permis-belge-priorites.html", "./permis-belge-cotier-gisements.html",
               "./permis-belge-fluvial-qcm-final.html", "./permis-belge-cotier-qcm-final.html", "./permis-belge-cotier-priorites.html", "./permis-belge-cotier-qcm-priorites.html", "./permis-belge-feux-bouees.html", "./permis-belge-cotier-chenal-prefere.html", "./permis-belge-voiliers-vent.html", "./permis-belge-passage-etroit-voiliers.html", "./permis-belge-en-route.html", "./permis-belge-quai-vent.html", "./permis-belge-hauteur-pont.html",
               "./permis-belge-fluvial-examen-1.html", "./permis-belge-fluvial-examen-2.html", "./permis-belge-fluvial-examen-3.html", "./permis-belge-cotier-examen-1.html", "./permis-belge-cotier-examen-2.html", "./permis-belge-cotier-examen-3.html", "./permis-belge-cotier-qcm-calculs-examen.html", "./permis-belge-cotier-qcm-calculs.html", "./permis-belge-cotier-releve-inverse.html", "./permis-belge-balises.html", "./permis-belge-panneaux.html", "./permis-belge-feux-sons.html",
               "./certificat-vhf.html", "./permis-espagnol.html", "./lire.html", "./pdfjs-3.11.174.min.js", "./pdfjs-3.11.174.worker.min.js", "./per-01-nomenclatura-bilingue-v1.6.pdf", "./per-02-amarre-fondeo-bilingue-v1.6.pdf", "./per-03-seguridad-bilingue-v1.5.pdf", "./per-04-legislacion-bilingue-v1.6.pdf", "./per-05-balizamiento-bilingue-v1.0.pdf", "./per-06-ripa-bilingue-v1.0.pdf", "./per-07-maniobra-bilingue-v1.0.pdf", "./per-08-emergencias-bilingue-v1.0.pdf", "./per-09-meteorologia-bilingue-v1.0.pdf", "./per-10-teoria-navegacion-bilingue-v1.0.pdf", "./per-11-carta-navegacion-bilingue-v1.0.pdf",
               "./manifest.json", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      /* addAll échoue en bloc si un seul fichier manque : on met chaque
         fichier séparément pour qu'un absent n'empêche pas les autres. */
      .then((cache) => Promise.all(FILES.map((f) => cache.add(f).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/*
  Document HTML : réseau d'abord, cache en secours.
  La nouvelle version publiée sur GitHub Pages s'installe donc dès la première
  ouverture en ligne, sans devoir changer le nom du cache à la main.

  CHAQUE PAGE EST RANGÉE SOUS SA PROPRE ADRESSE. Jusqu'à la v28 elles étaient
  toutes rangées sous « ./index.html » : ouvrir le cours du permis écrasait
  donc l'application elle-même dans le cache, et hors ligne on pouvait
  obtenir le cours à la place de l'application, ou l'inverse.

  Autres fichiers : cache d'abord, puis réseau.
*/
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const isDocument = req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html");

  if (isDocument) {
    /* « no-cache » : on redemande toujours la page à GitHub Pages, sans
       reprendre la copie du navigateur (GitHub la garde 10 minutes). */
    event.respondWith(
      fetch(req.url, { cache: "no-cache", credentials: "same-origin" })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        /* Secours hors ligne : la page demandée, puis l'application. On ne
           renvoie l'application à la place d'une autre page que si cette
           page n'a jamais été vue. */
        .catch(() => caches.match(req).then((r) => r || caches.match(req, { ignoreSearch: true })).then((r) => r || caches.match("./index.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req).then((res) => {
      if (res && res.status === 200 && res.type === "basic") {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    }))
  );
});
