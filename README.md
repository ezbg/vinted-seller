<div align="center">
  <picture><source media="(max-width: 600px)" srcset="assets/readme/banner-mobile.svg"><img src="assets/readme/banner.svg" alt="Vinted Phone Margin: La marge de revente estimée, sur chaque téléphone Vinted" width="100%"></picture>
</div>

<br>

<p align="center">
  <picture><img src="assets/readme/step-1.svg" alt="1. Construis, npm install, npm run build" width="260"></picture>
  <picture><img src="assets/readme/step-2.svg" alt="2. Charge dist, Dans chrome://extensions" width="260"></picture>
  <picture><img src="assets/readme/step-3.svg" alt="3. Ouvre Vinted, La marge s’affiche" width="260"></picture>
</p>

<p align="center">
  <picture><img src="assets/readme/preview.svg" alt="Aperçu animé: Vinted Phone Margin" width="440"></picture>
</p>

L’extension Chrome compare le prix d’un iPhone ou d’un Samsung aux estimations de reprise publiques d’Easy Cash et de Cash Express. Elle garde la meilleure, après déduction du prix, de la protection acheteur et de 5 € de livraison.

## Lire les badges

| Badge | Signification |
| --- | --- |
| **Vert** | La marge estimée est positive ou nulle |
| **Rouge** | La marge estimée est négative |
| **`?` gris** | Pas d’estimation fiable : modèle inconnu, infos manquantes ou marge anormale |
| **`Scam` rouge** | La description contient « virement bancaire », aucune estimation n’est faite |

## Installation

Il faut [Node.js](https://nodejs.org/) 20 ou plus récent.

```sh
git clone https://github.com/ezbg/vinted-seller.git
cd vinted-seller
npm install
npm run build
```

1. Ouvre `chrome://extensions` et active le **Mode développeur**.
2. Clique sur **Charger l’extension non empaquetée** et choisis le dossier `dist`.
3. Ouvre ou actualise une annonce Vinted.

## Bon à savoir

- **Les marges sont indicatives.** Ce n’est pas une offre d’achat.
- **L’extension ne fait que lire** : elle n’achète rien et n’envoie aucun message.
- Seules les caractéristiques du téléphone partent vers Easy Cash et Cash Express. Jamais ton compte, tes paiements ou tes messages.
- Appareils : iPhone et Samsung Galaxy S, Note, A, Z Flip et Z Fold.

## Plus de détails

<details>
<summary><b>Développement</b></summary>
<br>

```sh
npm ci
npm test
npm run typecheck
npm run build
```

Pour créer une archive destinée au Chrome Web Store :

```sh
npm run package:chrome
```

L’archive est générée dans `release/vinted-phone-margin-extension.zip`.

`npm run check:providers` est une vérification facultative en lecture seule des métadonnées des sources. Elle n’est pas incluse dans les tests ordinaires.

Une intégration continue GitHub Actions (`.github/workflows/ci.yml`) lance les tests, le build et le packaging à chaque push et pull request. L’archive prête pour le Chrome Web Store est téléchargeable dans l’onglet **Actions**, section *Artifacts* du run.

</details>

<details>
<summary><b>Annonces ignorées</b></summary>
<br>

Les accessoires, téléphones pour pièces, emballages seuls et annonces excluant le téléphone ne sont pas valorisés.

</details>

<details>
<summary><b>Publication sur le Chrome Web Store</b></summary>
<br>

Les textes et réponses de confidentialité sont dans [docs/chrome-web-store-listing.fr.md](docs/chrome-web-store-listing.fr.md).

</details>

---

<div align="center">
  <sub>Projet indépendant de Vinted, Easy Cash et Cash Express · Fork de <a href="https://github.com/iimraane/vinted-seller">iimraane/vinted-seller</a></sub>
</div>
