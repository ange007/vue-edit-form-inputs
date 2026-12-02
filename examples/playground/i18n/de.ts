import type { en } from './en';

/** German texts of the demo chrome; the type makes a missing key a compile error. */
export const de: Record<keyof typeof en, string> = {
  'brand.demo': 'Demo',
  'nav.label': 'Demoseiten',
  'nav.kitchen': 'Alle Felder',
  'nav.validation': 'Validierung',
  'nav.structures': 'Strukturen',
  'nav.formState': 'Formularstatus',
  'nav.remote': 'Remote-Daten',
  'nav.multilingual': 'Mehrsprachigkeit',
  'nav.theming': 'Themes',
  'nav.adapters': 'Adapter',
  'nav.playground': 'Playground',

  'bar.label': 'Globale Einstellungen',
  'bar.dark': 'Dunkel',
  'bar.rtl': 'RTL',
  'bar.adapter': 'Adapter',
  'bar.language': 'Oberflächensprache',
  'bar.disabled': 'Deaktiviert',
  'bar.readonly': 'Schreibgeschützt',
  'bar.loading': '{name} wird geladen...',
  'bar.unavailable': 'nicht verfügbar: {reason}',

  'common.loading': 'Wird geladen...',
  'common.model': 'Modell (JSON)',
  'btn.validate': 'Prüfen',
  'btn.submit': 'Absenden',

  'kitchen.intro':
    'Ein Feld pro Eingabetyp der Registry (`INPUT_TYPES`, {n} Typen). Die Liste wird aus der Registry erzeugt, ein neuer Typ der Bibliothek erscheint hier also von selbst. Wählen Sie im Kopfbereich einen Adapter, um alle Typen damit darzustellen.',

  'validation.intro':
    'Die Validierung läuft bei jeder Änderung und beim Verlassen des Felds; ein Fehler wird angezeigt, sobald ein Feld berührt wurde (verlassen), oder nach `validate()` / `submit()`. Lassen Sie einmal ein Feld leer. Die Sprachauswahl im Kopfbereich ändert die Meldungen.',
  'validation.clear': 'Serverfehler zurücksetzen',
  'validation.server': 'Simulierte Serverantworten',
  'validation.serverHint':
    'Jede Schaltfläche übergibt einen Antwort-Body an `setErrors()`, so wie es ein catch-Block täte.',
  'validation.laravel': '422, Laravel-Format',
  'validation.jsonApi': '422, JSON:API (errorAdapter)',
  'validation.problem': '422, RFC 7807 (errorAdapter)',
  'validation.network': 'Netzwerkfehler (kein Validierungsfehler)',
  'validation.vat':
    'Der Laravel-Body nennt auch `billing.vat`, das kein Feld darstellt: Es erscheint als Meldung auf Formularebene unter den Feldern und blockiert das Formular nicht.',

  'structures.intro':
    'List (hinzufügen, entfernen, neu ordnen, `minItems`), Tabs, eine Section mit Schlüssel (verschachtelte Daten), Columns sowie Bedingungen für `visible` / `disabled` / `required`.',

  'formState.title': 'Formularstatus-API',
  'formState.intro':
    'Das Formular wird über eine Template-Ref gesteuert: `validate()`, `submit()`, `reset()` und die Props `busy` / `disabled` / `readonly`. `fieldMeta` (touched / dirty / valid) und das Modell aktualisieren sich live.',
  'formState.events': 'Ereignisse',
  'formState.nothing': 'Noch nichts.',
  'formState.global':
    'Die Schalter „Deaktiviert“ und „Schreibgeschützt“ im Kopfbereich gelten auch für dieses Formular; die lokalen kommen hinzu.',

  'remote.intro':
    '`optionsSource` und `upload` sind zwei kleine Verträge, sodass sich jedes Backend anbinden lässt. Hier ist das Backend eine gefälschte asynchrone Funktion (ohne Netzwerk): Ein Anfrageprotokoll zeigt, was das Formular angefragt hat.',
  'remote.log': 'Protokoll des gefälschten Backends',
  'remote.noCalls': 'Noch keine Aufrufe.',

  'theming.intro':
    'Das Formular liest CSS-Variablen (`--efi-*`). Der dunkle Modus ist das Attribut `data-theme="dark"`, Rechts-nach-links ist `dir="rtl"`; beide werden auf `<html>` gesetzt, sodass die gesamte Demo folgt.',
  'theming.switches': 'Schalter',
  'theming.dark': 'Dunkler Modus',
  'theming.rtl': 'Rechts-nach-links',
  'theming.global': 'Dieselben Schalter befinden sich im Kopfbereich und gelten für jede Seite.',
  'theming.tokens': 'Token-Überschreibungen',
  'theming.reset': 'Token zurücksetzen',

  'adapters.intro':
    'Dasselbe Schema, von allen vier Adaptern gleichzeitig dargestellt, in vier Spalten. Jede Spalte ist ein eigenes Formular; das Modell wird geteilt, eine Eingabe in einer Spalte erscheint daher in allen (und im JSON darunter).',
  'adapters.note':
    'Global (auf allen anderen Seiten) wird nur das Stylesheet des im Kopfbereich gewählten Adapters geladen; die anderen werden bei Bedarf geladen und wieder abgeschaltet. Diese Seite schaltet alle gleichzeitig ein, daher können sich die Frameworks hier gegenseitig das Aussehen verändern (insbesondere der Reset von Tailwind).',

  'ml.intro1':
    'Die Bibliothek kennt zwei mehrsprachige Modi, und die Seite zeigt jeden in einem eigenen Formular. Ein mehrsprachiges Formular (`is-multi-lang`) bearbeitet jeweils eine Sprache für das ganze Formular; übersetzbare Felder in einem gewöhnlichen Formular wählen ihre Sprache jeweils selbst. Ein übersetztes Feld hat `options: { multi_lang: true }`; übersetzt werden können nur Textinhalte sowie Links oder Kontakte pro Sprache: text, textarea, rich-text, editor, url, email, tel, search, tags. `validateSchema()` meldet das Flag bei jedem anderen Typ, und das Formular ignoriert es.',
  'ml.partA.title': 'Ein mehrsprachiges Formular (`is-multi-lang`)',
  'ml.partA.text':
    'Eine Sprache für das ganze Formular, oben mit der Auswahl „Inhaltssprache“ gewählt. Die Felder wählen keine Sprache: Jedes übersetzte Feld zeigt nur eine Markierung mit der Sprache, die gerade bearbeitet wird, und der SEO-Block darunter hat eigene Sprach-Tabs.',
  'ml.partB.title': 'Übersetzbare Felder in einem gewöhnlichen Formular',
  'ml.partB.text':
    'Hier gibt es keine Formularsprache: Jedes übersetzbare Feld wählt seine eigene über den kleinen Schalter neben der Bezeichnung. Die hervorgehobene Schaltfläche ist die bearbeitete Sprache (Deutsch ist überall leer).',
  'ml.intro2':
    'Das Datenformat ist ein Objekt nach Sprachcode: `{ title: { en: "Hello", uk: "Привіт", de: "Hallo" } }`. Felder in einer `MultiLangSection` werden pro Sprache unter dem Schlüssel der Section gespeichert: `{ seo: { en: { meta_title }, uk: { ... } } }`.',
  'ml.intro3':
    'Die eingebauten Texte und Meldungen folgen der Oberflächensprache im Kopfbereich; die Sprachauswahl des Formulars wählt die Inhaltssprache, die bearbeitet wird. `required:all` prüft jede Sprache aus `lang-list`, und die Meldung nennt die fehlenden, zum Beispiel „(UK, DE)“. Bezeichnungen, Platzhalter und Beschreibungen können ebenfalls pro Sprache angegeben werden (`label: { en, uk, de }`): Sie folgen der Oberflächensprache im Kopfbereich, dann der Inhaltssprache, dann `en`.',
  'ml.validate': 'Prüfen',
  'ml.valid': 'validate(): gültig.',
  'ml.invalid': 'validate(): ungültig - {fields}',

  'pg.title': 'Schema-Playground',
  'pg.intro':
    'Bearbeiten Sie das Schema als JSON. Das Formular rechts wird aus dem letzten gültigen Schema erzeugt; `validateSchema()` meldet, was am aktuellen Text nicht stimmt.',
  'pg.schema': 'Schema (JSON)',
  'pg.form': 'Formular',
  'pg.result': 'validateSchema()',
  'pg.valid': 'gültig',
  'pg.parseError': 'Ungültiges JSON: {message}. Das Formular zeigt weiterhin das letzte gültige Schema.',
  'pg.errors': '{n} Problem(e).',
  'pg.kept': 'Das Formular zeigt das letzte Schema ohne Probleme.',
  'pg.reset': 'Auf Beispiel zurücksetzen'
};
