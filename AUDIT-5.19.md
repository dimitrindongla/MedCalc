# MedCalc — Audit 5.19

Branche `develop`, travail local non commité. Mesures du build de production servi sur l’interface de bouclage. Le périmètre inclut les fichiers en cours de travail, dont plusieurs ne sont pas encore suivis par Git.

## Résultats

| Contrôle                                        | Mesure                                                                        |
| ----------------------------------------------- | ----------------------------------------------------------------------------- |
| Prettier, ESLint, TypeScript strict, build Vite | Réussis                                                                       |
| Vitest                                          | 91 tests réussis dans 21 fichiers                                             |
| Playwright                                      | 86 scénarios réussis sur les profils Desktop Chrome et Pixel 7 de Chromium    |
| axe-core 4.14.1                                 | 272 analyses, aucune violation signalée pour les règles A et AA sélectionnées |
| npm audit                                       | 0 vulnérabilité signalée par le registre lors du contrôle                     |
| Lighthouse 13.9.1, mobile, accueil              | Performance 99, accessibilité 100, bonnes pratiques 100, SEO 100              |

Les tests avec couverture exécutent la même suite Vitest. Les analyses axe font partie des scénarios Playwright.

### Couverture V8

| Périmètre                             | Lignes            | Branches          |
| ------------------------------------- | ----------------- | ----------------- |
| Calcul et validation, 13 fichiers     | 49/49 (100 %)     | 56/56 (100 %)     |
| Même périmètre avec le stockage       | 109/110 (99,09 %) | 98/98 (100 %)     |
| Ensemble des 32 fichiers instrumentés | 386/392 (98,46 %) | 380/398 (95,47 %) |

Les compteurs proviennent de `coverage/lcov.info`. Le périmètre métier comprend les six fichiers `calculate.ts`, les six `schema.ts` et `shared/numbers.ts`. Certains schémas déclaratifs n’ont aucune branche instrumentée. Les branches internes de Zod ne sont pas comptées. La couverture globale concerne les sources instrumentées par Vitest et ne mesure pas le démarrage dans `main.tsx`.

## Vérification des calculs

| Module                      | Contrôle et référence                                                                                                                                                                                                                   |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| IMC                         | 70 kg et 175 cm donnent 22,86 kg/m². La taille est convertie en mètres avant la mise au carré. [CDC](https://www.cdc.gov/bmi/about/)                                                                                                    |
| Surface corporelle          | 70 kg et 175 cm donnent 1,84 m² avec la racine carrée du produit divisé par 3 600. [Mosteller, formule reproduite dans PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9891482/). Le PDF du VA fourni était inaccessible.                 |
| Glycémie                    | 90 mg/dL donnent 5,00 mmol/L à deux décimales. La division par 18,018 conserve la réciprocité avec la multiplication, au lieu d’utiliser le coefficient inverse tronqué à 0,0555. [NCBI](https://www.ncbi.nlm.nih.gov/books/NBK348987/) |
| Température                 | 37 °C donnent 98,60 °F, 0 °C donne 273,15 K. Le zéro absolu est inclus, les valeurs inférieures sont rejetées. [NIST](https://www.nist.gov/pml/owm/si-units-temperature)                                                                |
| Unités                      | 1,5 g donne 1 500 mg. Les 100 couples ordonnés des dix unités sont testés, avec rejet des dimensions incompatibles. [NIST](https://www.nist.gov/pml/owm/metric-si-prefixes)                                                             |
| Pression artérielle moyenne | 120/80 donne environ 93,33 mmHg. La formule est équivalente à la pression diastolique ajoutée au tiers de la pression pulsée. [MedGen](https://www.ncbi.nlm.nih.gov/medgen/1830648)                                                     |

Les conversions sont testées dans les deux sens avec une tolérance numérique. Les modules appliquent les contraintes de domaine, rejettent les valeurs non finies et contrôlent les débordements. Les valeurs très petites utilisent la notation scientifique à l’affichage. Les calculs restent soumis à la précision des nombres JavaScript. Aucun seuil diagnostique, conseil de traitement ou classement clinique n’a été identifié.

## Interface et accessibilité

- Les six modules TypeScript séparent calcul, schéma et présentation. Le registre typé alimente le catalogue et les routes. L’IMC conserve un formulaire distinct du composant partagé des cinq autres modules.
- Comparaison sur les captures fournies, le quota Figma ayant empêché la consultation directe. Contrôle visuel sur six rendus Chromium. À 768 px, la navigation principale passe dans le menu et les deux colonnes restent visibles.
- 320, 390, 768, 1 024, 1 440 et 1 920 px de largeur. Le test inspecte le défilement horizontal, les limites et les intersections des contrôles visibles. Les 26 vues et états contrôlés par largeur couvrent sept pages, la recherche et trois états par calculateur. Les deux langues sont testées dans les deux thèmes.
- Les analyses axe couvrent quatre états de chaque calculateur, sept pages, la recherche, le menu ouvert et l’activation de l’historique. Les règles retenues portent les balises WCAG 2.0, 2.1 et 2.2 de niveaux A et AA. Les tests vérifient également le clavier, le retour du focus, la langue HTML et le rattachement des erreurs aux champs.
- Contrastes calculés sur les couleurs opaques du thème selon la luminance relative. Blanc sur bleu sombre 16,52:1, blanc sur noir 19,90:1, bleu sombre sur bleu ciel 7,71:1. Le rouge sur noir donne 4,12:1. Il sert aux bordures d’erreur, le message reste dans la couleur du texte courant.
- Corrections principales du nom accessible du sélecteur de langue, des contours de focus, des liens de référence, de l’annonce des résultats et de l’affichage des très petits IMC. Le contrôle des liens a repéré des rectangles superposés lors du retour à la ligne, sans démontrer une superposition des glyphes.

## Confidentialité et stockage

Le stockage utilise trois clés versionnées. Les anciennes clés restent lisibles pour récupérer la langue, le thème et les favoris. L’écriture de l’historique requiert une activation explicite. Le schéma strict limite l’historique à 50 résultats avec identifiant du calculateur, UUID, date ISO, résultat et unité. Les tests vérifient l’absence des entrées brutes, le retrait du consentement, le rechargement, les erreurs de quota et les données corrompues. Une relecture avant modification évite de réintroduire une entrée effacée dans un autre onglet.

Un essai Chromium à deux onglets a confirmé que la désactivation dans le second onglet suivie d’un nouveau calcul dans le premier laissait la clé d’historique absente. Les cinq URL distinctes observées étaient les deux pages locales, le JavaScript, le CSS et la police Inter.

Aucune requête externe, requête avec paramètres, écriture HTTP, requête Fetch/XHR ou connexion WebSocket détectée dans les parcours instrumentés. Les liens bibliographiques peuvent ouvrir des sites tiers sur action de l’utilisateur. La politique de référent du document est `no-referrer`. Le stockage local reste lisible depuis le même profil et la même origine. Il ne constitue pas un espace chiffré. Les opérations simultanées de plusieurs onglets ne sont pas transactionnelles.

## Limites

Lighthouse est une mesure locale ponctuelle de l’accueil. Le score SEO initial de 91 a motivé l’ajout de `public/robots.txt` pour éviter le renvoi du HTML de l’application à cette adresse. La mesure initiale était de 100 en performance, accessibilité et bonnes pratiques. Les résultats ne prédisent pas les performances en production.

Les tests couvrent Chromium et une émulation mobile. Une revue humaine reste nécessaire avec lecteurs d’écran, zoom élevé, appareils physiques, Firefox et Safari. Les contrôles automatiques ne prouvent pas l’absence de tout chevauchement ni la conformité WCAG. La comparaison Figma ne permet pas de conclure à une identité au pixel près. Aucune certification clinique ou d’accessibilité.

## Reproduction

```sh
npm audit
npm run format:check
npm run lint
npm exec -- tsc -p tsconfig.app.json --strict --noEmit
npm run test
npm run test:coverage
npm run build
npm run test:e2e -- --reporter=list --output=dist/playwright-check
```

Le rapporteur en liste et le dossier sous `dist` préservent les rapports déjà suivis par Git. L’exécution de Lighthouse a utilisé Chromium Playwright et le paquet temporaire Lighthouse du cache npm. Aucun changement majeur de dépendance n’a été forcé.
