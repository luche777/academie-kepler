# Écrire un chapitre de l'Académie Kepler

Ce guide est le cahier des charges d'un chapitre. Le chapitre modèle est `src/contenu/maths/relatifs/` : lis ses cinq fichiers avant d'écrire.

## Le logiciel en deux phrases

L'Académie Kepler est un logiciel d'apprentissage pour un élève de 5e (12 ans) instruit à la maison par un parent qui n'est pas enseignant. L'élève est un « cadet » d'une académie d'éclaireurs du Système solaire ; la commandante Hypatie lui confie des missions, et le logiciel retient tout ce qu'il sait faire (niveau par objectif officiel, erreurs typiques, révisions espacées).

## Ce qu'un chapitre contient

Un dossier `src/contenu/maths/<dossier>/` avec :

| Fichier | Rôle |
|---|---|
| `exercices.ts` | Les questions fabriquées au hasard, le diagnostic des erreurs, les noms courts, le test de départ |
| `missions.ts` | Les missions, étape par étape, et la carte de savant |
| `decouvertes.tsx` | Les manipulations de découverte (composants React) |
| `styles.css` | Les styles de ces manipulations (importé par `decouvertes.tsx`), classes préfixées `<dossier>-` |
| `fiches.tsx` | Une ou deux fiches à imprimer |
| `index.ts` | L'assemblage : `export const CHAPITRE: ModuleChapitre` (copie celui de `relatifs/index.ts`) |
| `images.json` | (facultatif) illustrations à faire générer : `[{ "nom": "ia-<dossier>-1", "sujet": "…" }]` |
| `credits.json` | (facultatif) crédits des photos réelles que tu ajoutes |

**Tu n'écris que dans ce dossier** (et, pour des photos, dans `public/images/reel/`). Ne modifie aucun autre fichier : d'autres chapitres s'écrivent en même temps. Si le socle ne sait pas faire quelque chose, fais autrement et signale-le dans ton compte rendu.

## Les identifiants

- L'identifiant du chapitre (`CHAPITRE.id`) est celui de `src/contenu/maths/programme.json`.
- Objectifs officiels : `<id du chapitre>.<n>` (ex. `puissances.3`). **Chaque objectif officiel du chapitre doit avoir au moins un générateur et être entraîné dans une mission.**
- Automatismes (acquis antérieurs à entretenir, voir le champ `automatismes` du programme) : `<id du chapitre>.a1`, `.a2` (un à trois). Ils servent à l'échauffement quotidien.
- Tout le reste porte le **préfixe du dossier** : missions `<dossier>-1`, `<dossier>-2`… (numérotées dans l'ordre), manipulations `<dossier>-…`, fiches `<dossier>-…`, cartes `<dossier>-…`, étiquettes d'erreur `<dossier>-…`, identifiants des étapes `retenir`, `ecrit`, `oral`, `papier` (`<dossier>-1`, `<dossier>-2-ecrit`…).

## Le programme : la seule référence

`src/contenu/maths/programme.json` donne, pour ton chapitre, chaque objectif avec son `detail` (ce que l'élève doit savoir faire, avec les limites), les `automatismes` et les `prolongements`. C'est le programme officiel de 5e (Bulletin officiel du 5 mars 2026).

- Reste **dans** le programme : rien qui relève de la 4e. Les limites données dans `detail` sont à respecter à la lettre.
- Emploie le vocabulaire exact du programme.
- Tout fait cité (date, distance, record, température) doit être **vrai**, arrondi si besoin. En cas de doute, n'en mets pas.

## Les questions (`exercices.ts`)

Un générateur est une fonction `(niveau, obj?) => Question`. `niveau` vaut 1, 2 ou 3 : l'élève doit réussir quatre fois d'affilée, avec un niveau qui monte (1, 1, 2, 3), pour qu'un objectif soit « acquis ».

- **Niveau 1** : application directe, petits nombres. **Niveau 2** : cas courant. **Niveau 3** : cas plus fin (décimaux, piège classique, contexte, plusieurs étapes). Les trois niveaux doivent être réellement différents.
- **Variété** : un générateur doit produire beaucoup de questions différentes (nombres tirés au hasard, plusieurs formes, plusieurs contextes). Pas de liste fixe de trois questions.
- **Contextes** : l'élève aime l'espace, le foot, les jeux vidéo, les guerriers et l'histoire (Antiquité, chevaliers, samouraïs, vikings). Varie aussi avec la cuisine, la nature, la musique, le sport. Des situations plausibles, des nombres réalistes.
- **Diagnostic** : quand une erreur typique est reconnaissable (confusion, oubli, règle mal appliquée), `verifier` rend une étiquette d'erreur précise, et `ERREURS` lui associe un `titre` et un `conseil` d'une phrase qui dit quoi faire la prochaine fois. Vise une à deux erreurs reconnues par générateur de calcul. Étiquettes communes utilisables partout (définies dans `src/contenu/outils.ts`) : `calcul`, `modele`, `unite`, `lecture`, `consigne`, `vocabulaire`.
- **Explication** : `explication` montre le raisonnement en une ou deux phrases, avec le calcul. Elle est lue après chaque réponse : elle doit apprendre quelque chose à celui qui s'est trompé.
- `indice` (facultatif) : un coup de pouce qui ne donne pas la réponse.
- `attendu` est la bonne réponse **telle qu'on l'affiche** ; si `verifier` ne l'accepte pas telle quelle (unité, phrase, signe de comparaison), ajoute `solution` : une réponse brute que `verifier` accepte.

### Façons de répondre (`kind`)

Le type `Question` est décrit en détail dans `src/moteur/types.ts`. En résumé :

| kind | L'élève… | `verifier` reçoit |
|---|---|---|
| `nombre` | tape un nombre (`unite` s'affiche à côté) | le texte tapé → utilise `numerique()` |
| `texte` | tape un texte court : expression littérale, mot, couple (`touches` ajoute des boutons de symboles, `aide` un exemple grisé) | le texte → `expression()`, `texte()`, `couple()` |
| `fraction` | remplit numérateur et dénominateur | `"n/d"` → `fraction()` |
| `qcm` | choisit une réponse parmi `choix` | le texte du choix → `qcm()` |
| `multi` | coche plusieurs réponses parmi `choix` | les choix joints par `\|` → `multi()` ; `attendu` = les bons choix joints par `\|` |
| `ordre` | range `nombres` | les nombres joints par `;` |
| `droite-lire`, `droite-placer` | lit ou place un point sur une droite graduée (`droite`) | un nombre |
| `point` | clique un point sur la `figure` (type `repere`, ou `geo` avec `grille`) | `"x;y"` → `couple()` ; mets `solution: "x;y"` |

Préfère une réponse **construite** (nombre, fraction, expression, point) à un QCM dès que c'est possible. Un QCM a des mauvaises réponses qui correspondent à de vraies erreurs d'élève.

### Outils

- `src/moteur/nombres.ts` : `alea`, `choix`, `pile`, `melange`, `fmt` (2 décimales, virgule, vrai signe moins), `nb(x, décimales)` (espaces des milliers), `par` (parenthèses autour d'un négatif), `lire`, `egal`, `arrondi`, `pgcd`, `ppcm`, `irreductible`, `frac(n, d)`.
- `src/moteur/verif.ts` : `numerique(attendu, piege?, tolerance?)`, `qcm(bonne, err, erreursParChoix?)`, `multi`, `fraction(n, d, { simplifiee, piege… })`, `texte(formesAcceptées, err)`, `couple(x, y, err, errInverse)`, `expression(x => …, { forme: 'reduite' | 'developpee' | 'factorisee', … })`, `lireFraction`, `lireCouple`.
- `src/moteur/algebre.ts` : `analyser(expr)` (valeur, nature somme/produit, parenthèses), `calculer("3 + 4 × 2")`.
- `src/contenu/outils.ts` : `tirer(GENERATEURS, PAR_OBJECTIF, obj, niveau, gen?)` pour composer le test de départ.

**Écriture des nombres** : toujours avec `fmt` ou `nb` (virgule décimale, signe « − », espace des milliers). Jamais de point décimal ni de tiret comme signe moins dans un texte affiché. Multiplication « × », division « ÷ » ou « : ». Carré et cube : `²`, `³`.

**Fractions** : `frac(3, 4)` dans n'importe quel texte affiché (consigne, calcul, choix, explication, leçon, récit) dessine une vraie fraction avec trait horizontal.

### Figures (`figure`)

Une question, ou une étape `retenir`, peut porter une `figure`, décrite par des données (type `Figure` dans `src/moteur/types.ts`) et dessinée par le logiciel :

- `geo` : figure de géométrie. `vue: [xmin, ymin, xmax, ymax]`, repère mathématique (les ordonnées montent), `grille` facultative. Éléments : `point` (nom, côté du nom), `segment` (étiquette de longueur, `codage` 1 à 3 traits, tirets), `droite` (le nom s'écrit près du point `b`), `demi-droite`, `fleche`, `polygone`, `cercle`, `angle` (toujours le plus petit angle entre les deux côtés ; `droit: true` dessine le carré), `texte`. Couleurs : `cyan`, `orange`, `vert`, `rose`, `jaune`, `blanc` (par défaut), `gris`. Une figure doit être lisible : points nommés, pas d'étiquettes qui se chevauchent, vue large de 8 à 14 unités.
- `repere` : axes gradués (`x: [min, max, pas]`), points, lignes.
- `barres`, `circulaire`, `tableau` : données.
- `solide` : `pave`, `cube`, `prisme` (L = base du triangle, h = hauteur du triangle, l = longueur du prisme), `cylindre` (r, h), avec dimensions écrites.
- `cubes` : empilement de cubes (`hauteurs[rangée][colonne]`, rangée 0 au fond).
- `blocs` : programme en blocs (événement, instruction, variable, entrée, sortie, répéter, si).
- `photo` : une photo du logiciel.

Les dimensions écrites sur une figure sont celles de l'énoncé ; la figure n'a pas besoin d'être à l'échelle, mais ne doit pas la contredire grossièrement.

### Ce que `exercices.ts` exporte

`ERREURS`, `GENERATEURS`, `PAR_OBJECTIF` (pour chaque objectif et automatisme, les noms de ses générateurs), `AUTOMATISMES`, `NOMS_COURTS` (un nom de moins de 45 caractères, à hauteur d'élève, pour chaque objectif et automatisme), `testDeDepart()` (8 à 10 questions de niveau 1 ou 2 couvrant les grandes idées du chapitre).

## Les missions (`missions.ts`)

Compte une mission pour deux ou trois objectifs (2 missions au moins, 6 au plus), de 20 à 30 minutes. Les types `Mission`, `Etape`, `CarteSavant` sont dans `src/moteur/types.ts`. Une mission enchaîne :

1. `recit` : trois courts paragraphes de la commandante Hypatie qui posent une situation où la notion est **nécessaire**. `{prenom}` est remplacé par le prénom de l'élève. Pas de leçon dans le récit.
2. `decouverte` : une manipulation (`widget`) où l'élève **observe et trouve la règle lui-même** avant qu'on la lui donne.
3. `retenir` : la leçon à recopier dans le cahier. Trois ou quatre `points` (phrases complètes, vocabulaire du programme), trois ou quatre `exemples` courts, une `figure` si la notion est géométrique.
4. `entrainement` : les objectifs de la mission (tu peux y ajouter un automatisme).
5. Un défi d'expression, au choix selon la notion — c'est ce qui fait la différence avec un simple exerciseur :
   - `ecrit` : rédiger une explication, une justification, une méthode (avec `attendus`, `amorces` de phrases, `mots` utiles) ;
   - `oral` : présentation d'une minute enregistrée (`grille` d'auto-évaluation) ;
   - `conjecture` : une affirmation à déclarer vraie ou fausse, avec recherche d'un contre-exemple sur deux nombres a et b (`contre`, `essai`) ;
   - `papier` : un travail sur fiche imprimée (tracé, expérience, jeu).
   Sur l'ensemble du chapitre : au moins un `ecrit`, un `oral`, un `papier`, et une `conjecture` si la notion s'y prête.
6. La dernière mission porte sur la résolution de problèmes et se termine par `{ type: 'carte', id }` : la carte d'un savant ou d'une savante lié au chapitre (faits exacts, trois paragraphes courts, une image réelle).

Ton : on tutoie l'élève, phrases courtes, mots simples, pas de jargon pédagogique, pas d'infantilisation. L'humour est bienvenu, jamais aux dépens de l'élève. Chaque mission a un `titre` qui donne envie et une `accroche` d'une ligne.

## Les manipulations (`decouvertes.tsx`)

`export const WIDGETS: Record<string, Manipulation>` ; une manipulation est `({ onFait }) => ReactElement` (type dans `src/contenu/types.ts`).

- Elle fait **agir** l'élève (essayer, déplacer, choisir, prédire puis vérifier) et l'amène à remarquer une régularité. Ce n'est pas un quiz déguisé.
- Elle appelle `onFait()` quand l'élève est allé au bout (trois ou quatre essais réussis, par exemple). Il doit toujours être possible d'y arriver : pas d'impasse.
- Simple et solide : une soixantaine de lignes, états locaux (`useState`), aucun minuteur laissé actif, aucune bibliothèque extérieure, pas d'accès à la mémoire du logiciel.
- Elle doit pouvoir s'afficher sans navigateur (le contrôle l'essaie) : pas de `window` ni de `document` en dehors des gestionnaires d'événements.
- Briques disponibles : `FigureVue` (`src/ui/figures.tsx`, accepte `placer` et `marques` pour les figures cliquables), `Riche`, `Photo`, `DroiteGraduee` (`src/ui/base.tsx`), `sons.juste()`, `sons.faux()`, `sons.clic()` (`src/moteur/sons.ts`).
- Classes communes (thème sombre, voir `src/styles.css`) : `panneau`, `bouton`, `bouton secondaire`, `lien`, `choix`, `choix-btn` (+ `bon`, `mauvais`, `choisi`), `indice`, `retour`, `discret`, `consigne`, `calcul`, `saisie`, `touche`, `jeton`, `pied`, `grand`. Variables : `--cyan`, `--orange`, `--vert`, `--rouge`, `--violet`, `--bord`, `--panneau`, `--texte`, `--doux`.
- Dessins : du SVG pour les objets mathématiques (figures, jetons, barres) ; pas d'illustration décorative en SVG.

## Les fiches (`fiches.tsx`)

`export const FICHES: Record<string, FicheAImprimer>` : une ou deux fiches A4 par chapitre (construction à la règle et au compas, expérience à mener, jeu à découper, fiche de synthèse à compléter). Une fiche s'imprime en noir sur blanc : SVG aux traits `#111`, pas de `FigureVue`. Classes : `fiche-meta`, `fiche-lignes` (lignes pour écrire) ; regarde `relatifs/fiches.tsx`.

## Les images

- Chaque mission a une `image` (vignette) et chaque `recit` une `image`. Photos réelles déjà disponibles (`public/images/reel/`) : `galaxie`, `mars-globe`, `mars-sol` (le rover Curiosity), `saturne`, `terre`, `jupiter`, `iss`, `europe-lune`, `venus`, `lune-terre`, `thermometre-gel`, `mer-morte`, `everest`, `sous-marin-profondeur`, `stade-foot`, `vercingetorix` (statue à Alésia), `manuscrit-bakhshali`, `ascenseur-niveaux`. Illustrations déjà faites : `ia-academie` (la station), `ia-hypatie`, `ia-victoire`, `ia-echauffement` (foot lunaire), `ia-reacteur`, `ia-gardien`, `ia-code`, `ia-miroir`, `ia-mondes`, `ia-droite`, `ia-sous-zero`.
- **Illustrations nouvelles** : tu peux en demander jusqu'à deux par chapitre dans `images.json` (`nom` : `ia-<dossier>-1`, `ia-<dossier>-2` ; `sujet` : la scène en deux phrases, sans texte ni chiffre dans l'image, dans l'univers de l'Académie ; « le jeune explorateur vu de dos » peut y figurer). Elles seront générées ensuite ; utilise leur nom dans les missions.
- **Photos réelles nouvelles** (quatre au plus, surtout pour la carte de savant et les récits) : uniquement depuis Wikimedia Commons ou la NASA, sous licence libre (domaine public, CC0, CC BY, CC BY-SA). Enregistre en JPEG, 1 600 px de large au plus, moins de 500 Ko, sous `public/images/reel/<dossier>-<nom>.jpg` (nom à employer dans le code : `<dossier>-<nom>`), et écris le crédit dans `credits.json` du chapitre, au même format que `public/images/reel/credits.json` (`fichier`, `titre`, `auteur`, `licence`, `source`). Sans licence claire, ne prends pas l'image.

## Contrôles avant de rendre

```bash
node outils/verifier.mjs <dossier>
npx tsc -p tsconfig.app.json --noEmit 2>&1 | grep "maths/<dossier>/"
```

- Le premier doit finir sur **0 erreur** ; traite aussi les alertes (ou explique pourquoi elles n'en sont pas).
- Le second ne doit rien afficher. Les erreurs d'autres dossiers ne te concernent pas.
- Ouvre `outils/echantillons/<dossier>.txt` et **refais de tête chaque question listée** : la réponse et l'explication sont-elles justes ? L'énoncé est-il clair pour un enfant de 12 ans ? C'est le contrôle le plus important.
- Ne lance pas le serveur de développement et n'ouvre pas le navigateur : ils sont partagés.
- N'enregistre rien dans git.
