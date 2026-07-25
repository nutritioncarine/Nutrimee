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
| Hébergement | **OVH (HDS)** — cible | ⚠️ voir §6.1 : incohérence Vercel↔HDS à confirmer. Cible cohérente = tout OVH HDS |
| Base de données | **PostgreSQL** | ⚠️ voir §6.1 : Neon n'est **pas** HDS → la base (qui contient les données santé) doit être HDS → PostgreSQL managé OVH |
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

### 6.1 ⚠️ À CONFIRMER — bloquant : où héberger l'app + la base ?
Contradiction restante : la demande initiale était **Next.js sur Vercel + Neon**, mais
les données de santé (anamnèse, protocole) vivent **dans la base**. Stocker seulement les
*fichiers* en HDS OVH **ne suffit pas** : la base doit aussi être HDS. Neon n'est pas HDS.
→ Chaîne cohérente = **tout OVH HDS** (app Next.js + PostgreSQL managé + fichiers).
Vercel/Neon ne resteraient possibles que pour une **bêta sans vraies données patients**.
**Décision à confirmer avant tout dev applicatif.**

### 6.7 ⚠️ À CADRER — validation « automatisée » des comptes praticiens
Automatiser la vérification **identité + diplômes** est partiellement réalisable
(vérif. format/SIRET, upload de justificatifs, contrôles automatiques) mais
l'authenticité d'un diplôme de naturopathe n'est pas vérifiable via un registre officiel.
Prévoir vraisemblablement un **fallback revue manuelle** pour les cas non concluants.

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
