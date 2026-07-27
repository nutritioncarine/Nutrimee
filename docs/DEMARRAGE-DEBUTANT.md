# Mettre Nutrimee en ligne et l'utiliser — guide pas à pas (débutant)

> Objectif : partir du code sur GitHub et arriver à une **adresse web** où tu crées ton
> compte et utilises le logiciel. Aucune compétence technique requise. ~10 minutes.

## Comprendre en 30 secondes

Le code est rangé sur **GitHub**. Pour t'en servir, il faut 2 services **gratuits** :

- **Neon** = la **base de données** (là où le logiciel range les infos : clients, etc.).
- **Vercel** = l'**hébergeur** (il transforme le code en vrai site web avec une adresse).

À la fin, tu auras une adresse du type `https://nutrimee-xxxx.vercel.app` : tu l'ouvres,
tu crées ton compte praticien, et tu utilises Nutrimee. **Tu ne te connectes pas “dans
GitHub” ** : GitHub ne sert qu'à stocker le code.

⚠️ Pendant cette phase de test, **n'utilise que des données inventées** (pas de vrais
patients) : Vercel/Neon ne sont pas certifiés pour les données de santé.

---

## Étape 1 — Créer la base de données (Neon)

1. Va sur **https://neon.tech** et clique **Sign up**.
2. Choisis **Continue with GitHub** puis **Authorize** (ça réutilise ton compte GitHub).
3. Neon propose de créer un projet (**Create project**) :
   - **Project name** : `nutrimee`
   - **Region** : choisis **Europe (Frankfurt)**
   - Clique **Create project**.
4. Une fenêtre **Connection string** (ou **Connect**) s'affiche avec une longue adresse qui
   commence par `postgresql://…`.
   - **Décoche** la case **“Connection pooling”** si elle est cochée (on veut la version simple).
   - Clique sur l'icône **copier**. **Colle cette adresse dans un bloc-notes** : tu en auras
     besoin à l'étape 2. On l'appellera « **l'adresse Neon** ».

> Si tu ne retrouves plus cette adresse plus tard : dans Neon, ouvre ton projet →
> **Connect** (en haut à droite) → elle réapparaît.

---

## Étape 2 — Mettre le site en ligne (Vercel)

1. Va sur **https://vercel.com** et clique **Sign Up** → **Continue with GitHub** → **Authorize**.
2. Clique **Add New…** (en haut à droite) → **Project**.
3. Dans la liste des dépôts, trouve **`Nutrimee`** et clique **Import**.
   - S'il n'apparaît pas : clique **Adjust GitHub App Permissions** (ou **Configure GitHub App**),
     autorise Vercel à voir le dépôt **Nutrimee**, puis reviens.
4. Une page **Configure Project** s'ouvre. Vercel reconnaît **Next.js** tout seul — n'y touche pas.
5. Déplie la section **Environment Variables** et ajoute ces lignes **une par une**
   (nom à gauche = *Key*, valeur à droite = *Value*, puis **Add**) :

   | Key (nom) | Value (valeur à coller) |
   |---|---|
   | `DATABASE_URL` | **l'adresse Neon** (copiée à l'étape 1) |
   | `DIRECT_URL` | **la même adresse Neon** (oui, colle-la une 2ᵉ fois) |
   | `AUTH_SECRET` | le secret que je t'ai donné dans le chat |
   | `STORAGE_DRIVER` | `local` |
   | `MAILER_DRIVER` | `console` |

6. Clique le gros bouton **Deploy**. Patiente ~2 minutes (des barres avancent).
7. Quand tu vois **“Congratulations”** / des confettis, clique **Continue to Dashboard**,
   puis **Visit** (ou l'aperçu du site). Note l'adresse, du type
   `https://nutrimee-xxxx.vercel.app`.

> Si le déploiement **échoue en rouge** : c'est presque toujours une variable mal collée
> (souvent l'adresse Neon). Va dans **Settings → Environment Variables**, corrige, puis
> **Deployments → (les trois points ⋯) → Redeploy**.

---

## Étape 3 — Créer ton compte et utiliser le logiciel

1. Ouvre l'adresse `https://nutrimee-xxxx.vercel.app`. Tu arrives sur la **page d'accueil
   publique** (l'annuaire).
2. En haut à droite, clique **Espace praticien** → tu arrives sur la page de connexion.
3. Clique **Créer mon compte** et remplis :
   - Prénom, Nom, Email.
   - Mot de passe : **au moins 10 caractères**, avec **une majuscule, une minuscule et un chiffre**
     (ex. `Bienetre2026`).
   - Clique **Créer mon compte**.
4. Le logiciel affiche un **QR code** (sécurité en 2 étapes). Sur ton téléphone :
   - installe l'appli gratuite **Google Authenticator** (ou **Authy**),
   - dans l'appli, **scanne le QR code**,
   - l'appli affiche un **code à 6 chiffres** ; tape-le sur le site et valide.
5. 🎉 Tu es dans ton **tableau de bord**. Tu peux commencer :
   - **Mes clients** → **+ Ajouter un client** (nom, prénom, email).
   - Ouvre une fiche → renseigne infos, santé, ajoute une **mesure de poids** (la courbe et
     l'IMC se calculent), un **protocole**, crée un **formulaire**, etc.

> **À chaque reconnexion**, tu entres ton email + mot de passe, puis le code à 6 chiffres de
> l'appli. Si tu coches **“Faire confiance à cet ordinateur”**, on ne te redemandera pas le
> code pendant 30 jours sur cet appareil.

---

## (Optionnel, plus tard) Deux réglages pour aller plus loin

- **Renseigner l'adresse du site** (utile pour les liens envoyés aux clients) : dans Vercel →
  **Settings → Environment Variables**, ajoute `APP_URL` = ton adresse
  `https://nutrimee-xxxx.vercel.app`, puis **Redeploy**.
- **Activer l'envoi de fichiers par les clients** (upload de documents) : dans Vercel →
  **Storage → Create → Blob**, connecte-le au projet, puis ajoute la variable
  `STORAGE_DRIVER` = `blob` et **Redeploy**. (Sans ça, tout le reste fonctionne, sauf
  l'upload de fichiers.)

---

## Petites choses à savoir pendant le test

- **Les emails ne partent pas** encore (mode test) : les liens (formulaire à remplir,
  demande de document) sont **écrits dans les journaux** de Vercel plutôt qu'envoyés. Ce
  n'est pas une erreur — c'est normal tant que l'email OVH n'est pas branché.
- **Rien n'est cassé si tu te trompes** : tu peux supprimer un client, refaire un test, etc.
- **Besoin d'aide ?** Reviens me voir avec une capture de l'écran qui bloque, je te débloque.
