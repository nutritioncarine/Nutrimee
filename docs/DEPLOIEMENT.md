# Déploiement Nutrimee — Neon + Vercel (environnement de TEST)

> ⚠️ **Données fictives uniquement.** Vercel et Neon ne sont pas HDS : ne pas y mettre
> de vraies données patients (voir `CLAUDE.md` §6.1). Cet environnement sert à **tester**
> la V1 avant la migration OVH HDS.

Le dépôt est prêt : les tables sont créées automatiquement au déploiement
(`vercel-build` lance `prisma migrate deploy`). Compte ~5 minutes.

---

## 1. Créer la base sur Neon (gratuit)

1. Va sur **https://neon.tech** → **Sign up** (avec GitHub, c'est plus rapide).
2. **Create project** → nom `nutrimee`, région **Europe (Frankfurt)** de préférence.
3. Une fois créé, ouvre **Connect** / **Connection Details**. Neon te donne deux chaînes :
   - une **Pooled connection** (l'hôte contient `-pooler`) → ce sera `DATABASE_URL` ;
   - une **Direct connection** (sans `-pooler`) → ce sera `DIRECT_URL`.
   Coche « Show password » pour avoir l'URL complète (avec `?sslmode=require`).
4. Garde ces deux URLs sous la main pour l'étape 3.

> Si tu ne vois qu'une seule URL, clique sur le sélecteur **Pooled / Direct** ou
> **Connection pooling** pour obtenir les deux variantes. En dépannage, tu peux mettre
> la **même** URL directe dans `DATABASE_URL` et `DIRECT_URL` (moins optimal mais ça marche).
>
> **Astuce Prisma + Neon pooler :** les deux URLs contiennent déjà `?sslmode=require`.
> Si le runtime renvoie une erreur du type *prepared statement already exists*, ajoute
> `&pgbouncer=true` à la fin de `DATABASE_URL` (l'URL pooled uniquement). `DIRECT_URL`
> reste sans ce paramètre.

---

## 2. Importer le projet sur Vercel

1. Va sur **https://vercel.com** → **Sign up / Log in** (avec GitHub).
2. **Add New… → Project** → **Import** le dépôt **`nutritioncarine/Nutrimee`**.
3. Vercel détecte **Next.js** automatiquement. Ne lance pas encore le déploiement :
   d'abord les variables d'environnement (étape 3), sinon le build échoue.
4. Choisis la branche à déployer : **`claude/saas-nextjs-specifications-xd9fyc`**
   (Project → Settings → Git → Production Branch), ou fusionne-la d'abord dans `main`.

---

## 3. Variables d'environnement Vercel

Dans **Project → Settings → Environment Variables**, ajoute (Environnement : *Production*
et *Preview*) :

| Nom | Valeur |
|---|---|
| `DATABASE_URL` | l'URL **pooled** de Neon (hôte avec `-pooler`) |
| `DIRECT_URL` | l'URL **directe** de Neon (sans `-pooler`) |
| `AUTH_SECRET` | une longue chaîne aléatoire (voir ci-dessous) |
| `APP_URL` | l'URL Vercel du projet, ex. `https://nutrimee.vercel.app` |
| `STORAGE_DRIVER` | `local` par défaut ; mettre **`blob`** pour activer les uploads (voir §6) |
| `MAILER_DRIVER` | `console` (voir limite plus bas) |
| `ADMIN_EMAILS` *(optionnel)* | ton email praticien pour accéder au back-office admin |

Génère `AUTH_SECRET` (sur ton ordinateur, ou tout générateur en ligne « base64 48 ») :
```bash
openssl rand -base64 48
```

> `APP_URL` : tu peux le laisser vide au premier déploiement, puis le renseigner avec
> l'URL réelle une fois connue, et redéployer.

---

## 4. Déployer

Clique **Deploy**. Le build va :
1. `prisma generate` → client Prisma,
2. `prisma migrate deploy` → **crée toutes les tables** dans Neon,
3. `next build` → build de l'app.

À la fin, ouvre l'URL fournie. Tu peux **créer un compte praticien** via
**« Créer mon compte »** : l'app te fera **activer la 2FA** (scanne le QR code avec
Google Authenticator / Authy), puis tu arrives sur le tableau de bord.

---

## 5. (Optionnel) Charger les données de démo + modèles standards

Le seed ajoute la **bibliothèque de modèles standards** et un **praticien démo**
(`demo@nutrimee.app` / `Demo123456`). Il n'est pas indispensable pour tester, mais pratique.

Depuis ton ordinateur (Node 18+), une seule fois :
```bash
git clone https://github.com/nutritioncarine/Nutrimee
cd Nutrimee && npm install
# Colle l'URL DIRECTE de Neon :
DATABASE_URL="<url_directe_neon>" DIRECT_URL="<url_directe_neon>" npm run db:seed
```
> Le compte démo a la 2FA désactivée : à la première connexion, l'app te fera l'activer.

---

## 6. Limites connues de cet environnement de test (important)

- **Uploads de fichiers** (documents, justificatifs) : le driver `local` écrit sur le
  disque, or le système de fichiers de Vercel est **éphémère/lecture seule**.
  👉 **Solution incluse : driver Vercel Blob.** Pour activer les uploads sur Vercel :
  1. Dans Vercel : **Storage → Create → Blob**, connecte-le au projet
     (ça crée automatiquement la variable **`BLOB_READ_WRITE_TOKEN`**).
  2. Mets la variable d'env **`STORAGE_DRIVER=blob`**, puis redéploie.
  Les uploads/téléchargements de documents fonctionnent alors.
  ⚠️ Le Blob est en accès « public » (URL non devinable) : OK pour des **données
  fictives de test**, pas pour de vraies données de santé (réservées à OVH HDS).
- **Emails** : driver `console` → les emails (liens magiques, demandes de doc, rappels)
  ne sont **pas envoyés** ; ils sont **écrits dans les logs** Vercel
  (Project → Deployments → Runtime Logs). Le lien magique est donc lisible dans les logs.
  👉 Pour de vrais emails : `MAILER_DRIVER=smtp` + identifiants OVH (à faire à la migration).
- **Stripe** : non configuré → la page Abonnement affiche « Stripe non configuré ».
  Pour tester le paiement : ajoute `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`,
  `STRIPE_WEBHOOK_SECRET` (clés de test Stripe) + configure le webhook vers
  `/api/stripe/webhook`.
- **Cron rappel RDV J-14** : `vercel.json` planifie l'appel quotidien ; ajoute
  `CRON_SECRET` en variable d'env pour sécuriser l'endpoint.

---

## 7. Récapitulatif « ce qui marche sur Vercel + Neon sans rien d'autre »

✅ Auth praticien (mot de passe + 2FA), sessions, appareil de confiance
✅ Clients (liste, recherche/filtre, fiche, santé, IMC)
✅ Suivi (courbes) + protocole
✅ Formulaires (bibliothèque, constructeur, versioning, remplissage, **export PDF**)
✅ Messagerie (les emails sont en logs)
✅ Annuaire public + profil + validation de compte (SIRET/format)
✅ RGPD (consentement, export JSON, purge, journal d'accès)
⚠️ Uploads de fichiers & envoi d'emails réels : nécessitent stockage/SMTP (voir §6)
