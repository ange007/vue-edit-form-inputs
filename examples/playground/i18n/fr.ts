import type { en } from './en';

/** French texts of the demo chrome; the type makes a missing key a compile error. */
export const fr: Record<keyof typeof en, string> = {
  'brand.demo': 'démo',
  'nav.label': 'Pages de démo',
  'nav.kitchen': 'Tous les champs',
  'nav.validation': 'Validation',
  'nav.structures': 'Structures',
  'nav.formState': 'État du formulaire',
  'nav.remote': 'Données distantes',
  'nav.multilingual': 'Multilingue',
  'nav.theming': 'Thèmes',
  'nav.adapters': 'Adaptateurs',
  'nav.playground': 'Bac à sable',

  'bar.label': 'Paramètres globaux',
  'bar.dark': 'Sombre',
  'bar.rtl': 'RTL',
  'bar.adapter': 'Adaptateur',
  'bar.language': "Langue de l'interface",
  'bar.disabled': 'Désactivé',
  'bar.readonly': 'Lecture seule',
  'bar.loading': 'Chargement de {name}...',
  'bar.unavailable': 'indisponible : {reason}',

  'common.loading': 'Chargement...',
  'common.model': 'Modèle (JSON)',
  'btn.validate': 'Valider',
  'btn.submit': 'Envoyer',

  'kitchen.intro':
    "Un champ par type d'entrée du registre (`INPUT_TYPES`, {n} types). La liste est construite à partir du registre : un type ajouté à la bibliothèque apparaît donc ici tout seul. Choisissez un adaptateur dans l'en-tête pour voir tous les types rendus avec lui.",

  'validation.intro':
    "La validation s'exécute à chaque modification et à la perte du focus ; une erreur s'affiche dès qu'un champ a été touché (quitté), ou après `validate()` / `submit()`. Essayez de laisser un champ vide. Le sélecteur de langue de l'en-tête change les messages.",
  'validation.clear': 'Effacer les erreurs serveur',
  'validation.server': 'Réponses serveur simulées',
  'validation.serverHint': 'Chaque bouton transmet un corps de réponse à `setErrors()`, comme le ferait un bloc catch.',
  'validation.laravel': '422, format Laravel',
  'validation.jsonApi': '422, JSON:API (errorAdapter)',
  'validation.problem': '422, RFC 7807 (errorAdapter)',
  'validation.network': 'Erreur réseau (pas une erreur de validation)',
  'validation.vat':
    "Le corps Laravel nomme aussi `billing.vat`, qu'aucun champ n'affiche : il apparaît comme un message au niveau du formulaire sous les champs, et ne bloque pas le formulaire.",

  'structures.intro':
    'List (ajouter, supprimer, réordonner, `minItems`), Tabs, une Section à clé (données imbriquées), Columns, et des conditions sur `visible` / `disabled` / `required`.',

  'formState.title': "API d'état du formulaire",
  'formState.intro':
    'Le formulaire se pilote via une template ref : `validate()`, `submit()`, `reset()`, et les props `busy` / `disabled` / `readonly`. `fieldMeta` (touched / dirty / valid) et le modèle se mettent à jour en direct.',
  'formState.events': 'Événements',
  'formState.nothing': "Rien pour l'instant.",
  'formState.global':
    "Les commutateurs « Désactivé » et « Lecture seule » de l'en-tête s'appliquent aussi à ce formulaire ; les commutateurs locaux s'y ajoutent.",

  'remote.intro':
    "`optionsSource` et `upload` sont deux petits contrats, de sorte que n'importe quel backend peut se brancher. Ici, le backend est une fausse fonction asynchrone (sans réseau) : un journal des requêtes montre ce que le formulaire a demandé.",
  'remote.log': 'Journal du faux backend',
  'remote.noCalls': "Aucun appel pour l'instant.",

  'theming.intro':
    'Le formulaire lit des propriétés CSS personnalisées (`--efi-*`). Le mode sombre est l\'attribut `data-theme="dark"`, le sens droite-à-gauche est `dir="rtl"` ; les deux sont posés sur `<html>`, donc toute la démo suit.',
  'theming.switches': 'Commutateurs',
  'theming.dark': 'Mode sombre',
  'theming.rtl': 'Droite à gauche',
  'theming.global': "Les mêmes commutateurs se trouvent dans l'en-tête et s'appliquent à chaque page.",
  'theming.tokens': 'Surcharges de tokens',
  'theming.reset': 'Réinitialiser les tokens',

  'adapters.intro':
    "Le même schéma rendu par les quatre adaptateurs à la fois, en quatre colonnes. Chaque colonne est un formulaire distinct ; le modèle est partagé, donc ce que l'on saisit dans l'une apparaît dans toutes (et dans le JSON ci-dessous).",
  'adapters.note':
    "Globalement (sur toutes les autres pages), seule la feuille de style de l'adaptateur choisi dans l'en-tête est chargée ; les autres sont chargées à la demande puis désactivées. Cette page les active tous en même temps, si bien que les frameworks peuvent se perturber visuellement ici (en particulier le reset de Tailwind).",

  'ml.intro1':
    "La bibliothèque a deux modes multilingues, et la page montre chacun dans son propre formulaire. Un formulaire multilingue (`is-multi-lang`) édite une langue à la fois pour tout le formulaire ; les champs traduisibles d'un formulaire ordinaire choisissent chacun leur langue. Un champ traduit a `options: { multi_lang: true }` ; seuls le contenu textuel et les liens ou contacts par langue peuvent être traduits : text, textarea, rich-text, editor, url, email, tel, search, tags. `validateSchema()` signale le drapeau sur tout autre type, et le formulaire l'ignore.",
  'ml.partA.title': 'Un formulaire multilingue (`is-multi-lang`)',
  'ml.partA.text':
    "Une langue pour tout le formulaire, choisie en haut avec le sélecteur « Langue du contenu ». Les champs ne choisissent pas de langue : chaque champ traduit affiche seulement une marque avec la langue en cours d'édition, et le bloc SEO ci-dessous a ses propres onglets de langue.",
  'ml.partB.title': 'Champs traduisibles dans un formulaire ordinaire',
  'ml.partB.text':
    "Pas de langue de formulaire ici : chaque champ traduisible choisit la sienne avec le petit commutateur à côté de son libellé. Le bouton en surbrillance est la langue en cours d'édition (l'allemand est vide partout).",
  'ml.intro2':
    'Le format des données est un objet indexé par code de langue : `{ title: { en: "Hello", uk: "Привіт", de: "Hallo" } }`. Les champs d\'une `MultiLangSection` sont stockés par langue sous la clé de la section : `{ seo: { en: { meta_title }, uk: { ... } } }`.',
  'ml.intro3':
    "Les textes et messages intégrés suivent la langue de l'interface de l'en-tête ; le sélecteur de langue du formulaire choisit la langue du contenu édité. `required:all` vérifie chaque langue de `lang-list`, et le message nomme celles qui manquent, par exemple « (UK, DE) ». Les libellés, placeholders et descriptions peuvent aussi être donnés par langue (`label: { en, uk, de }`) : ils suivent la langue de l'interface de l'en-tête, puis la langue du contenu, puis `en`.",
  'ml.validate': 'Valider',
  'ml.valid': 'validate() : valide.',
  'ml.invalid': 'validate() : invalide - {fields}',

  'pg.title': 'Bac à sable de schémas',
  'pg.intro':
    'Modifiez le schéma en JSON. Le formulaire à droite est construit à partir du dernier schéma valide ; `validateSchema()` indique ce qui ne va pas dans le texte actuel.',
  'pg.schema': 'Schéma (JSON)',
  'pg.form': 'Formulaire',
  'pg.result': 'validateSchema()',
  'pg.valid': 'valide',
  'pg.parseError': 'JSON invalide : {message}. Le formulaire affiche toujours le dernier schéma valide.',
  'pg.errors': '{n} problème(s).',
  'pg.kept': 'Le formulaire affiche le dernier schéma sans problème.',
  'pg.reset': "Revenir à l'exemple"
};
