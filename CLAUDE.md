# CLAUDE.md — Nutrimee

> Fichier de contexte pour Claude Code. Décrit le projet, la stack, les conventions
> et les décisions en attente. À tenir à jour au fil du développement.

## 1. Le produit en une phrase

**Nutrimee** est un logiciel SaaS **mono-praticien** de gestion de consultations,
pour des **praticiens du bien-être et de la nutrition** exerçant en libéral.
Il couvre le cycle de vie d'une consultation : fiche client, anamnèse, suivi de
l'évolution (poids/mesures), protocole de compléments, formulaires de consultation,
gestion documentaire et messagerie praticien → client.

> **Cible volontairement ouverte.** Le cahier des charges s'appuie sur le cas
> micronutrition/naturopathie, mais le produit **ne doit pas figer** une profession
> ni un pays précis (ni dans l'UI, ni dans le marketing). Garder les libellés
> (professions, spécialités), la marque et la locale **configurables / i18n-ready**,
> pour pouvoir élargir l'audience plus tard. Ne pas hardcoder « France » / une niche.

Périmètre actuel = **V1, module « Consultations »** uniquement. Le module IA
(recettes / plans alimentaires, vérification d'interactions) est **hors périmètre V1**.

Référence fonctionnelle : `docs/cahier-des-charges.md` (recodage d'un prototype Lovable).

## 2. Stack technique

| Couche | Choix | Notes |
|---|---|---|
| Framework | **Next.js** (App Router) | Front + back (route handlers / server actions) |
| Hébergement — **dev/test** | **Vercel** | phase actuelle : **données fictives uniquement, pas de vraies données patients** |
| Hébergement — **cible prod** | **OVH (HDS)** | migration prévue avant toute vraie donnée de santé (voir §6.1) |
| Base de données | **PostgreSQL** (Neon en dev → PostgreSQL managé OVH en prod) | Neon n'est **pas** HDS → migration de la base avec le reste (voir §6.1) |
| ORM | **Prisma** ✅ | confirmé |
| Auth praticien | Email + mot de passe + **2FA** ✅ | « faire confiance à cet ordinateur » ; sinon déconnexion auto après **8 h** |
| Auth client | **Lien magique expirant** par email ✅ | pas de compte/mot de passe ; lien à usage unique, expiration courte |
| Paiement | **Stripe** ✅ | abonnement mensuel ; **essai gratuit = jusqu'à 3 clients** ; grille tarifaire **au volume de clients** ; factures + TVA via Stripe |
| Stockage fichiers | **Stockage HDS OVH** ✅ | S3-compatible OVH dans le périmètre HDS |
| Emails transactionnels | **OVH** ✅ | rappels RDV, demandes de docs, liens magiques client. **Pas de SMS** en V1 |
| Chiffrement | **Au repos (base + fichiers) + TLS en transit** ✅ | pas de chiffrement applicatif par colonne (choix perf) ; s'appuyer sur le chiffrement au repos HDS |
| UI | Tailwind CSS + shadcn/ui (proposé) | responsive web, FR uniquement en V1 (i18n-ready) |

Langue de l'interface : **français** en V1, mais **architecturer i18n dès le départ**.

Référence graphique : `docs/screenshots/` (prototype Lovable, marque « nutrimelo » →
à réadapter). Ne pas reprendre les écrans hors périmètre V1 (agenda/réservation, etc.).

## 3. Rôles / acteurs

- **Praticien** : seul utilisateur back-office. Paie l'abonnement. Gère ses clients,
  formulaires, documents, profil public (annuaire).
- **Client** : accès limité (remplir formulaires, transmettre documents, lire les
  messages). **Ne peut pas répondre en texte libre.** Modalité d'accès à trancher (§6).
- **Admin plateforme** : validation des comptes praticiens (identité + diplômes)
  prévue **automatisée** en V1 (voir §6.7 — réalisme à cadrer). Profil praticien avec
  option « apparaître dans l'annuaire OUI/NON ».

## 4. Isolation multi-tenant — RÈGLE CRITIQUE

Chaque praticien est **strictement isolé**. Un praticien ne doit **jamais** accéder aux
données d'un autre praticien, ni un client aux données d'un autre client, **même en cas
de bug applicatif**. Toute requête sur des données client DOIT être filtrée par le
`practitioner_id` du praticien authentifié. C'est un critère de recette bloquant.

## 5. Modèle de données (entités principales)

- **Practitioner** : identité, coordonnées pro, profil public, statut abonnement, moyen de paiement.
- **Client** : nom, prénom, email (obligatoires), taille, date de naissance, statut de suivi
  (actif / en pause / terminé), rattaché à 1 praticien.
- **HealthRecord (Anamnèse)** : allergies, antécédents médicaux, traitements en cours,
  antécédents familiaux. 1 par client. **Donnée de santé sensible (RGPD art. 9).**
- **FollowUpMeasure (Mesure de suivi)** : date, poids, masse grasse, masse maigre,
  tour de taille, IMC calculé. N par client, historisées (3 courbes).
- **ProtocolLine (Ligne de protocole)** : complément, marque, posologie, date début,
  date fin/en cours, objectif. Historique complet conservé. **Donnée sensible.**
- **FormTemplate (Modèle de formulaire)** : structure des champs, version, statut
  (standard/personnel). Versionné.
- **FormInstance (Instance de formulaire)** : réponses, version du modèle utilisée,
  statut (brouillon/partagé/rempli). Rattachée à 1 client + 1 modèle.
- **Document** : type (identité/autre), statut (demandé/reçu), fichier. 1 par client.
- **Message** : contenu, date, sens (praticien→client), pièce jointe. Sens unique.

### Règles métier importantes
- **IMC** = poids(kg) / taille(m)². Calculé auto à partir du **dernier poids** + taille.
- **Versioning des formulaires** : modifier un modèle déjà utilisé n'affecte QUE les
  futures instances ; les instances déjà générées restent figées sur leur version.
- **Bibliothèque standard** : modèles fournis non modifiables, seulement **copiables**.
- **Rappel RDV** : mail au client 2 semaines avant la date « prochain RDV » (praticien en Cci),
  incluant le champ « à voir au prochain RDV ».

## 6. Décisions

### 6.0 Tranchées ✅
- **Auth client** : lien magique **expirant** par email (usage unique).
- **Auth praticien** : email + mot de passe + **2FA**, option « faire confiance à cet
  ordinateur », déconnexion auto après **8 h** sinon.
- **Périmètre V1** : annuaire public **DANS** la V1 ; **export PDF** formulaire **DANS** la V1 ;
  module créneaux/réservation **HORS** V1 ; **pas de logique conditionnelle** de formulaire en V1.
- **Paiement** : Stripe ; **essai gratuit jusqu'à 3 clients** ; tarification **au volume de
  clients** ; factures + TVA via Stripe ; échec de paiement → lecture seule 6 mois puis
  migration à la charge du praticien.
- **Emails** : provider **OVH**. **Pas de SMS** en V1.
- **Stockage fichiers** : **HDS OVH** (S3-compatible).
- **Chiffrement** : au repos (base + fichiers) + TLS en transit ; **pas** de chiffrement
  applicatif par colonne (priorité performance).
- **ORM** : Prisma.
- **Captures d'écran** du prototype disponibles dans `docs/screenshots/` (référence graphique).

### 6.1 ✅ Hébergement — tranché : Vercel/Neon en dev, migration OVH HDS ensuite
Phase actuelle : **dev/test sur Vercel + Neon avec données FICTIVES uniquement**
(aucune vraie donnée patient tant qu'on n'est pas HDS). Migration prévue vers **OVH HDS**
(app + PostgreSQL managé + fichiers) avant toute mise en prod avec de vraies données.

→ **Impératif d'architecture : garder la migration facile.** Isoler les dépendances
d'infrastructure derrière des adaptateurs / variables d'env, ne rien coupler à des API
propriétaires Vercel :
- **Stockage fichiers** : interface `Storage` (S3-compatible) → impl. dev (ex. Vercel Blob
  ou bucket S3-compatible) puis impl. **OVH Object Storage HDS** en prod. Pas d'appel direct
  à un SDK propriétaire dans le code métier.
- **Base** : PostgreSQL standard via Prisma, `DATABASE_URL` en env. Éviter les extensions
  spécifiques Neon. Pas de logique dépendant du serverless driver.
- **Emails** : abstraction `Mailer` → SMTP **OVH** (fonctionne depuis n'importe quel host).
- **Secrets** : uniquement via variables d'env (`.env.local` en dev, config Vercel en test).
- **Pas de vraies données de santé sur Vercel/Neon** : garder un jeu de données de démo.

### 6.7 ✅ Validation des comptes praticiens — tranché
Flux : **upload de justificatifs (identité + diplômes) + contrôles automatiques**
(format, SIRET/cohérence) **avec fallback revue manuelle** pour les cas non concluants.
L'authenticité d'un diplôme n'étant pas vérifiable via un registre officiel, la revue
manuelle reste le filet de sécurité. Un **back-office admin** minimal est donc nécessaire.

## 7. Priorisation MoSCoW (rappel)

- **Must** : compte praticien + paiement, fiche client (infos + taille/IMC), bloc santé,
  suivi & évolution, protocole, moteur de formulaires + bibliothèque, gestion documentaire,
  messagerie praticien→client, conformité RGPD/HDS (consentement, export, purge, logs).
- **Should** : annuaire public, statut client + recherche/filtre, alerte nouveau RDV,
  historique protocoles, 2FA praticien.
- **Could** : export PDF formulaire, logique conditionnelle formulaires, créneaux/réservation.
- **Won't (V1)** : vérification IA des interactions, module recettes/plans IA.

## 8. Conventions de développement

- Branche de travail : `claude/saas-nextjs-specifications-xd9fyc`.
- Commits clairs et descriptifs. Push sur la branche désignée uniquement.
- **Jamais** de secret en dur : variables d'environnement (`.env.local`, config Vercel).
- Toute requête base filtrée par tenant (voir §4).
- Tests d'acceptation : voir section 8 du cahier des charges.

## 9. Commandes

```bash
npm run dev            # serveur de dev (http://localhost:3000)
npm run build          # prisma generate + build production
npm run start          # serveur production
npm run lint           # eslint (next/core-web-vitals)
npm run typecheck      # tsc --noEmit
npm run prisma:migrate # migrations (nécessite DATABASE_URL joignable)
npm run db:seed        # modèles standards + praticien démo (demo@nutrimee.app / Demo123456)
```

### État d'avancement
- **Lot 1 ✅** : scaffold Next.js (App Router, TS) + Tailwind + next-intl (fr) ;
  schéma Prisma complet (toutes entités du §5 + auth + RGPD) ; adaptateurs d'infra
  (`lib/storage`, `lib/mailer`, `lib/db`, `lib/env`) ; garde-fou tenant (`lib/tenant`) ;
  **auth praticien** (mot de passe + 2FA TOTP + sessions 8 h + « appareil de confiance » 30 j) ;
  pages login/register/2FA + dashboard protégé ; seed (modèles standards + démo).
- **Lot 2 ✅** : liste clients (recherche + filtre statut, pop-up création) ;
  fiche client « Vue d'ensemble » (infos perso, santé/anamnèse, objectifs & nutrition,
  bloc « à venir ») ; IMC affiché ; actions filtrées tenant + validation zod.
- **Lot 3 ✅** : onglets fiche client ; bloc Suivi & évolution (mesures, graphe SVG
  3 courbes, IMC calculé auto) ; onglet Protocole (en cours + historique complet).
- **Lot 4 ✅** : moteur de formulaires — bibliothèque `/library` (modèles perso +
  standards copiables), constructeur de champs (7 types), **versioning** (modif d'un
  modèle utilisé → nouvelle version, instances figées) ; onglet Formulaires du client
  (créer/remplir une instance, statuts) ; **export PDF** (pdf-lib).
- **Lot 5 ✅** : liens magiques client (`lib/auth/magic-link`) + emails (`lib/emails`,
  driver console→SMTP OVH) ; onglet Documents (demande + email, upload praticien via
  `lib/storage/upload`, corbeille, download protégé) ; page publique `/d/[token]`
  (upload client sans compte) ; onglet Messagerie (sens unique + notif email) ;
  partage d'un formulaire au client + page publique `/f/[token]` (remplissage sans compte).
- **Lot 6 ✅** : annuaire public (`/` recherche par ville/CP, praticiens validés + opt-in) +
  profil public `/praticien/[id]` ; paramètres praticien (`/settings/profile` avec toggle annuaire,
  `/settings/verification`) ; validation de compte (upload justificatifs + SIRET, contrôle auto →
  AUTO_APPROVED / MANUAL_REVIEW) ; back-office admin `/admin/verifications` (allowlist `ADMIN_EMAILS`).
- **Lot 7 ✅ (V1 complète)** : Stripe (abonnement, **essai gratuit ≤ 3 clients** appliqué à la
  création, page `/settings/billing`, webhook `/api/stripe/webhook` → statut + lecture seule 6 mois) ;
  **RGPD** : consentement client, **export JSON** (`/clients/[id]/export`), **purge/droit à l'oubli**
  (suppression fiche + fichiers), **journal d'accès** (`lib/audit`, table `AuditLog`) ;
  **rappel RDV J‑14** (`/api/cron/appointment-reminders`, Vercel Cron quotidien, praticien en Cci).

> **V1 fonctionnellement complète.** Reste avant prod réelle : migration OVH HDS (§6.1),
> branchement des drivers prod (SMTP OVH, stockage S3 OVH), clés Stripe + prix, migrations
> Prisma sur la base cible, jeu de tests d'acceptation (§8 du cahier des charges).

### Architecture — repères
- `src/lib/tenant.ts` : **toute** requête sur données client passe par `requireTenantId()` /
  `getTenantClient()` (isolation multi-tenant, §4).
- `src/lib/storage`, `src/lib/mailer` : interfaces portables (dev local → OVH HDS en prod, §6.1).
- `src/lib/auth/*` : `password` (bcrypt), `totp` (otplib), `session` (jose, cookies httpOnly),
  `current-user` (`requirePractitioner`). Middleware : protection edge légère (`src/middleware.ts`).
- i18n : `src/i18n/` (next-intl, locale unique `fr` en V1, sans routing d'URL).
