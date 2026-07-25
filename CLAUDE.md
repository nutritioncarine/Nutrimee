# CLAUDE.md — Nutrimee

> Fichier de contexte pour Claude Code. Décrit le projet, la stack, les conventions
> et les décisions en attente. À tenir à jour au fil du développement.

## 1. Le produit en une phrase

**Nutrimee** est un logiciel SaaS **mono-praticien** de gestion de consultations,
à destination des **micronutritionnistes et naturopathes** exerçant en libéral.
Il couvre le cycle de vie d'une consultation : fiche client, anamnèse, suivi de
l'évolution (poids/mesures), protocole de compléments, formulaires de consultation,
gestion documentaire et messagerie praticien → client.

Périmètre actuel = **V1, module « Consultations »** uniquement. Le module IA
(recettes / plans alimentaires, vérification d'interactions) est **hors périmètre V1**.

Référence fonctionnelle : `docs/cahier-des-charges.md` (recodage d'un prototype Lovable).

## 2. Stack technique

| Couche | Choix | Notes |
|---|---|---|
| Framework | **Next.js** (App Router) | Front + back (route handlers / server actions) |
| Hébergement | **Vercel** | ⚠️ voir §6 — tension avec l'exigence HDS du cahier des charges |
| Base de données | **Neon** (PostgreSQL serverless) | ⚠️ voir §6 — Neon standard n'est pas certifié HDS |
| ORM | Prisma (proposé, à confirmer) | |
| Auth | À trancher (praticien + client) | voir §6 |
| Paiement | Stripe (abonnement mensuel) | PCI-DSS délégué, jamais de données bancaires en direct |
| Stockage fichiers | À trancher (Neon ne stocke pas de fichiers) | Vercel Blob / S3-compatible |
| Emails transactionnels | À trancher (Resend / Postmark / …) | rappels RDV, demandes de docs, liens client |
| UI | Tailwind CSS + shadcn/ui (proposé) | responsive web, FR uniquement en V1 (i18n-ready) |

Langue de l'interface : **français** en V1, mais **architecturer i18n dès le départ**.

## 3. Rôles / acteurs

- **Praticien** : seul utilisateur back-office. Paie l'abonnement. Gère ses clients,
  formulaires, documents, profil public (annuaire).
- **Client** : accès limité (remplir formulaires, transmettre documents, lire les
  messages). **Ne peut pas répondre en texte libre.** Modalité d'accès à trancher (§6).
- **Admin plateforme** : évoqué mais non spécifié. Nécessaire au moins pour la
  **validation manuelle des comptes praticiens** (identité + diplômes) en V1. À clarifier (§6).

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

## 6. ⚠️ Décisions ouvertes / points à trancher (BLOQUANT avant dev)

1. **HDS vs Vercel/Neon** — Le cahier des charges impose un **hébergement HDS** (données
   de santé, France). **Ni Vercel ni Neon standard ne sont certifiés HDS.** À arbitrer :
   (a) V1 en bêta sans vraies données patients puis migration HDS, (b) basculer sur un
   hébergeur HDS compatible Next.js (ex. Scaleway), (c) accepter le risque en connaissance
   de cause. **Décision structurante — voir avec un juriste santé.**
2. **Authentification client** : compte + mot de passe, lien magique par email, ou code SMS ?
   (lien non expirant déconseillé vu la sensibilité).
3. **Périmètre V1** : annuaire public (Should) — dedans/dehors ? Module créneaux/réservation
   (Could, orienté V2) — confirmé hors V1 ?
4. **Stockage fichiers** : provider + formats acceptés + taille max + antivirus + rétention.
5. **Emails / SMS** : provider transactionnel ; SMS nécessaire (rappels, auth client) ?
6. **Facturation** : essai gratuit ? grille tarifaire ? factures + TVA via Stripe ?
   Gestion échec de paiement (spec : accès lecture seule 6 mois puis migration à la charge du praticien).
7. **Admin plateforme** : back-office de validation des comptes en V1 ?
8. **Chiffrement des données de santé** : chiffrement au niveau colonne applicatif, ou
   s'appuyer sur le chiffrement au repos de la base ?
9. **Prototype Lovable** : a-t-on l'export/code + les captures d'écran (Figures 1–26) en référence ?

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

## 9. Commandes (à compléter une fois le projet initialisé)

```bash
# npm run dev      # serveur de dev
# npm run build    # build production
# npm run lint     # lint
# npx prisma ...   # migrations
```
