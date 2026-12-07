# Correctif : `<Composant>`

> Statut : à faire · en cours · commité · reporté sur `feat/navigation` · joué sur téléphone — mis à jour le AAAA-MM-JJ
>
> Fiche d'un composant partagé. Le pourquoi et les règles sont dans [INTENT.md](../INTENT.md), le patron dans [CORRECTIF.md](../CORRECTIF.md) : ne pas les répéter. Une page : ce qui est propre à ce composant.

## 1. Le composant

Chemin, ce qu'il affiche, qui en hérite.

Écart `dev/1.17.10` → `feat/navigation` (commande de CORRECTIF « Avant de commencer », date) : …

## 2. Constats

| # | Défaut | WCAG 2.2 | Gravité | Source |
| --- | --- | --- | --- | --- |
| | | | bloquant · majeur · mineur | audit, test, revue |

## 3. Appels

Commande de comptage (à rejouer après) :

```bash
```

| Appels | Passent un nom | Dans un module en bascule ou non basculé | Non vérifiables (`{...props}`) |
| ---: | ---: | ---: | ---: |
| | | | |

Appels concernés par un bloquant : liste ou renvoi.

## 4. Le correctif

- Gestes de [CORRECTIF.md](../CORRECTIF.md) qui s'appliquent.
- Appels complétés dans le commit ; appels laissés (avertissement en développement) et pourquoi.
- Textes lus : clé, texte, existante ou nouvelle.

## 5. Hors du correctif

Vu, pas touché : défaut d'un appel, autre composant, décision de design. Ce qui dépasse le composant va dans [later.md](../journal/later.md).

## 6. Décisions

Date, décision, raison en une ligne.

### Questions ouvertes

Numérotées, avec options et recommandation.

## 7. Vérification

| Contrôle | Avant | Après |
| --- | --- | --- |
| `tsc` (comparé fichier par fichier) | | |
| ESLint (dossier du composant, appels touchés) | | |
| Appels qui passent un nom | | |
| `testID` (seulement des ajouts) | | |
| Diff avec `feat/navigation` (seulement le correctif) | | |
| Parcours joué, Android (qui, téléphone) | KO attendu | |
| Parcours joué, iOS (qui, téléphone) | KO attendu | |

## 8. Mesure

Temps passé : lecture, décisions, écriture, vérification, test sur téléphone. Questions posées par l'agent. Ce que le skill ou les conventions doivent apprendre de ce composant.
