# Nutrimee

**SaaS mono‑praticien de gestion de consultations** pour les praticiens du bien‑être et
de la nutrition : fiche client, anamnèse, suivi (poids/mesures), protocole de compléments,
moteur de formulaires, gestion documentaire, messagerie praticien → client, annuaire public.

> Stack : **Next.js** (App Router, TypeScript) · **Prisma** / **PostgreSQL** · **Tailwind CSS**
> · **next‑intl** (fr). Voir `CLAUDE.md` pour le contexte produit et `docs/cahier-des-charges.md`
> pour la référence fonctionnelle.

⚠️ **Données de santé.** L'app est prévue pour un hébergement **HDS** en production
(OVH). En dev/test (Vercel/Neon), **n'utiliser que des données fictives** (voir `CLAUDE.md` §6.1).

---

## Sommaire
- [Prérequis](#prérequis)
- [Installation locale (pas à pas)](#installation-locale-pas-à-pas)
- [Variables d'environnement](#variables-denvironnement)
- [Commandes disponibles](#commandes-disponibles)
- [Compte de démonstration](#compte-de-démonstration)
- [Déploiement (Neon + Vercel)](#déploiement-neon--vercel)
- [Structure du projet](#structure-du-projet)
- [Dépannage](#dépannage)

---

## Prérequis

- **Node.js ≥ 18** (testé sur Node 22) et **npm**.
- Une **base PostgreSQL**. Deux options :
  - **Locale** (Docker) : rapide pour développer.
  - **Neon** (gratuit, cloud) : voir [Déploiement](#déploiement-neon--vercel).

Base PostgreSQL locale via Docker (optionnel) :
```bash
docker run --name nutrimee-db -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=nutrimee -p 5432:5432 -d postgres:16
```
L'URL correspondante est alors :
`postgresql://postgres:postgres@localhost:5432/nutrimee?schema=public`

---

## Installation locale (pas à pas)

```bash
# 1. Récupérer le code
git clone https://github.com/nutritioncarine/Nutrimee
cd Nutrimee

# 2. Installer les dépendances
npm install

# 3. Configurer l'environnement
cp .env.example .env
#   → éditer .env : renseigner DATABASE_URL, DIRECT_URL et AUTH_SECRET (voir ci-dessous)

# 4. Créer les tables (migrations Prisma)
npm run prisma:migrate        # en dev : applique/crée la migration initiale
#   (ou, contre une base existante : npm run prisma:deploy)

# 5. (Optionnel) Charger la bibliothèque de modèles + un compte démo
npm run db:seed

# 6. Lancer le serveur de dev
npm run dev
```

L'application est disponible sur **http://localhost:3000**.

Générer un secret d'authentification :
```bash
openssl rand -base64 48        # coller le résultat dans AUTH_SECRET
```

> Premier lancement : crée ton compte via **« Créer mon compte »**. L'app impose ensuite
> l'**activation de la 2FA** — scanne le QR code avec Google Authenticator / Authy, saisis
> le code, et tu arrives sur le tableau de bord.

---

## Variables d'environnement

Toutes les variables sont documentées dans **`.env.example`**. Les essentielles :

| Variable | Rôle | Obligatoire |
|---|---|---|
| `DATABASE_URL` | PostgreSQL (runtime ; URL *pooled* sur Neon) | ✅ |
| `DIRECT_URL` | PostgreSQL (migrations ; URL *directe* sur Neon) | ✅ |
| `AUTH_SECRET` | Signature des sessions/JWT (≥ 16 car., idéalement 48) | ✅ |
| `APP_URL` | URL publique (liens magiques, emails) | ✅ |
| `STORAGE_DRIVER` | `local` (dev) · `blob` (Vercel) · `s3` (OVH HDS) | ✅ (défaut `local`) |
| `BLOB_READ_WRITE_TOKEN` | Token Vercel Blob (si `STORAGE_DRIVER=blob`) | si Blob |
| `MAILER_DRIVER` | `console` (dev) · `smtp` (OVH) | ✅ (défaut `console`) |
| `SMTP_*`, `MAIL_FROM` | SMTP OVH (si `MAILER_DRIVER=smtp`) | si SMTP |
| `ADMIN_EMAILS` | Emails autorisés au back‑office `/admin` (virgules) | optionnel |
| `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`, `STRIPE_WEBHOOK_SECRET` | Abonnement Stripe | si paiement |
| `CRON_SECRET` | Sécurise le cron rappel RDV J‑14 | optionnel |

> **Aucun secret n'est committé.** `.env` est ignoré par git ; seul `.env.example` (sans
> valeurs) est versionné.

---

## Commandes disponibles

```bash
npm run dev             # serveur de développement (http://localhost:3000)
npm run build           # build de production (prisma generate + next build)
npm run start           # démarre le build de production
npm run lint            # ESLint (next/core-web-vitals)
npm run typecheck       # vérification TypeScript (tsc --noEmit)
npm run prisma:migrate  # crée/applique les migrations (dev)
npm run prisma:deploy   # applique les migrations (prod/CI)
npm run db:seed         # modèles standards + praticien démo
```

---

## Compte de démonstration

Après `npm run db:seed` :

- **Email** : `demo@nutrimee.app`
- **Mot de passe** : `Demo123456`

La 2FA est désactivée sur ce compte : à la première connexion, l'app te fera l'activer.
Le seed crée aussi la **bibliothèque de modèles standards** et un client fictif avec
mesures, protocole et anamnèse.

---

## Déploiement (Neon + Vercel)

Guide complet et pas à pas : **[`docs/DEPLOIEMENT.md`](docs/DEPLOIEMENT.md)**.

En résumé :
1. Créer une base **Neon** → récupérer `DATABASE_URL` (pooled) + `DIRECT_URL` (direct).
2. Importer le dépôt sur **Vercel**, renseigner les variables d'env.
3. **Deploy** : le script `vercel-build` lance `prisma migrate deploy` → les tables sont
   créées automatiquement.
4. Pour les uploads sur Vercel : ajouter un **Blob Store** et `STORAGE_DRIVER=blob`.

---

## Structure du projet

```
src/
  app/
    (auth)/            # login, register, 2FA (setup/verify)
    (app)/             # espace praticien protégé
      dashboard/
      clients/         # liste + fiche (vue d'ensemble, protocole, formulaires,
                       #   documents, messagerie) + actions serveur
      library/         # bibliothèque + constructeur de formulaires
      settings/        # profil public, validation, abonnement (Stripe)
    admin/             # back-office validation des comptes (allowlist)
    d/[token]/         # upload client public (lien magique)
    f/[token]/         # remplissage de formulaire public (lien magique)
    praticien/[id]/    # profil public (annuaire)
    api/               # webhook Stripe, cron rappel RDV
  components/          # UI (shadcn-like) + composants métier
  lib/
    auth/              # password (bcrypt), totp, session (jose), magic-link
    tenant.ts          # garde-fou d'isolation multi-tenant (RÈGLE CRITIQUE)
    storage/           # adaptateur fichiers (local | blob | s3)
    mailer/            # adaptateur emails (console | smtp OVH)
    billing.ts         # Stripe + garde essai gratuit
    audit.ts           # journal d'accès RGPD
  i18n/                # next-intl (fr)
prisma/                # schema.prisma + migrations + seed
docs/                  # cahier des charges, screenshots, guide de déploiement
```

**Isolation multi‑tenant** : toute requête sur des données client passe par
`requireTenantId()` / `getTenantClient()` (`src/lib/tenant.ts`). Un praticien ne peut
jamais accéder aux données d'un autre — critère de recette bloquant.

---

## Dépannage

- **`prisma migrate` échoue / base injoignable** : vérifier `DATABASE_URL` et que la base
  tourne. En local Docker, l'URL est `postgresql://postgres:postgres@localhost:5432/nutrimee`.
- **Erreur *prepared statement already exists* (Neon)** : ajouter `&pgbouncer=true` à la fin
  de `DATABASE_URL` (URL *pooled* uniquement) ; laisser `DIRECT_URL` sans ce paramètre.
- **Uploads qui échouent sur Vercel** : le driver `local` ne marche pas (FS éphémère) →
  passer à `STORAGE_DRIVER=blob` + Blob Store (voir `docs/DEPLOIEMENT.md`).
- **Pas d'email reçu** : en dev/test `MAILER_DRIVER=console` → les emails (liens magiques,
  rappels) sont écrits dans la console / les *Runtime Logs* Vercel, pas envoyés.
- **`AUTH_SECRET` manquant ou trop court** : générer avec `openssl rand -base64 48`.
