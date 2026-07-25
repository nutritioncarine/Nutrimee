# Cahier des charges — Nutrimee (V1)

> Source : prototype Lovable, recodage. Version 1.0 — 20 juillet 2026.
> Extrait automatiquement du .docx original (référence, non normatif pour la mise en forme).



CAHIER DES CHARGES

Logiciel de gestion de consultations

à destination des micronutritionnistes et naturopathes

Module V1 — Consultations & suivi client

Recodage depuis prototype Lovable → hébergement HDS



Version 1.0 — Document de travail

20 juillet 2026



1. Contexte et objectifs

1.1 Contexte du projet

Le logiciel actuel a été prototypé avec l'outil no-code Lovable. L'objectif de ce projet est de recoder ce prototype pour obtenir une application de production, hébergée sur un serveur certifié HDS (Hébergeur de Données de Santé) — les pistes envisagées étant OVH Healthcare ou Scaleway — afin de répondre aux exigences légales françaises applicables aux logiciels traitant des données de santé.

Le prototype Lovable sert de base de référence pour la V1 : certains écrans seront repris à l'identique, d'autres simplifiés (fonctionnalités retirées de la V1) et d'autres complétés (fonctionnalités absentes du prototype mais nécessaires). Ce document liste explicitement, pour chaque module, ce qui est repris, ce qui change, et ce qui est ajouté.

1.2 Objectifs du produit

Permettre à un praticien en micronutrition/naturopathie de gérer l'ensemble du cycle de vie d'une consultation : création de la fiche client, recueil de l'anamnèse, suivi de l'évolution, prescription d'un protocole de compléments, échanges documentaires avec le client.

Garantir un niveau de sécurité et de conformité réglementaire conforme au traitement de données de santé en France (hébergement HDS, RGPD).

Poser une base technique et fonctionnelle robuste, sur laquelle pourra se greffer en V2 un module IA de génération de plans alimentaires/recettes.

1.3 Utilisateurs cibles

Profil

Description

Besoins principaux

Praticien

Micronutritionniste ou naturopathe, exerçant en libéral, seul utilisateur "back-office" du logiciel

Gérer ses clients, ses consultations, ses formulaires et documents, sa visibilité (annuaire)

Client

Personne suivie par le praticien, accès limité

Recevoir et remplir des formulaires, transmettre des documents, consulter les messages du praticien

Futur : administrateur plateforme

Non décrit dans le draft — à clarifier (cf. point à trancher ci-dessous)

Supervision multi-praticiens, support, facturation



Le logiciel est prévu pour un usage mono-praticien (chaque praticien paie et exploite sa propre instance/compte, sans lien entre eux, à l'exception de l'annuaire public).

1.4 Périmètre de la V1

Cette version couvre uniquement le module « Consultations ». Le module « Recettes / plans alimentaires » basé sur l'IA est explicitement hors périmètre et fera l'objet d'un cahier des charges séparé une fois la V1 livrée.

Inclus en V1

Création de compte praticien et profil public (annuaire)

Gestion des clients (création, fiche, informations personnelles)

Anamnèse / onglet santé

Suivi & évolution (poids, masse grasse, masse maigre, IMC)

Protocole de compléments

Formulaires de consultation (moteur de questionnaires + bibliothèque de modèles)

Gestion documentaire (demandes de documents, upload, partage)

Messagerie praticien → client (basique, à sens unique + réponses encadrées)

Exclu de la V1

Module recettes / plans alimentaires par IA

Vérification automatique des interactions (IA sur anamnèse/traitement/protocole) — cf. section 2

Système de réservation en ligne (créneaux, disponibilités, synchronisation iCal) — statut à trancher, voir ci-dessous

2. Cadre réglementaire et sécurité des données de santé

2.1 Qualification juridique des données traitées

Les données saisies dans les onglets « Santé/Anamnèse » et « Protocole » (antécédents médicaux, traitements, compléments) constituent des données concernant la santé au sens de l'article 9 du RGPD — catégorie de données "sensibles" soumise à un régime de protection renforcé. Cela s'applique même si le praticien n'est pas médecin : la nature de la donnée prime sur la qualité du collecteur.

⚑ POINT À TRANCHER

Les micronutritionnistes et naturopathes ne sont pas des professions de santé réglementées en France (contrairement aux médecins, diététiciens-nutritionnistes ou infirmiers). Le logiciel doit donc intégrer des mentions légales et disclaimers clairs indiquant que le praticien n'exerce pas la médecine et que les protocoles proposés ne remplacent pas un avis médical — à faire valider par un juriste spécialisé en droit de la santé avant mise en production, pour éviter tout risque de qualification en exercice illégal de la médecine ou de la pharmacie (le module protocole/compléments est le plus exposé à ce risque).



2.2 Hébergement HDS

L'hébergeur retenu (OVH Healthcare ou Scaleway) doit disposer de la certification HDS en cours de validité pour l'ensemble de la chaîne : hébergement physique, infrastructure virtualisée, et le cas échéant infogérance/PaaS utilisé.

Un contrat de sous-traitance RGPD (article 28) doit être signé avec l'hébergeur, précisant la localisation des données (UE), les sous-traitants ultérieurs autorisés, et les garanties de sécurité.

Chiffrement des données au repos (base de données, fichiers/documents uploadés) et en transit (TLS 1.2+ sur toutes les communications, y compris les webhooks de paiement).

2.3 RGPD — droits des personnes et gouvernance des données

Consentement explicite du client à la collecte de ses données de santé, recueilli lors de la création de sa fiche ou de son premier accès (à formaliser dans un écran dédié, absent du draft).

Registre des traitements et analyse d'impact (AIPD/DPIA) — quasi-obligatoire ici vu la nature des données et le volume potentiel de patients suivis.

Droit d'accès, de rectification, d'effacement ("droit à l'oubli") et de portabilité pour le client : le logiciel doit permettre au praticien d'exporter ou de supprimer intégralement une fiche client sur demande.

Durée de conservation des données définie et documentée (ex : durée de la relation + délai de prescription applicable), avec purge automatique ou alerte de purge.

Journal d'accès (logs) : qui a consulté/modifié quelle fiche patient et quand — recommandé pour tout logiciel de données de santé, même hors obligation légale stricte pour les professions non réglementées.

Procédure de notification de violation de données à la CNIL sous 72h en cas d'incident (article 33 RGPD).

2.4 Sécurité applicative

Authentification robuste : mot de passe avec règles de complexité minimales, option d'authentification à deux facteurs (2FA) fortement recommandée vu la sensibilité des données — à minima proposée au praticien.

Isolation stricte des données entre praticiens (multi-tenant) : un praticien ne doit jamais pouvoir accéder, même par erreur applicative, aux clients d'un autre praticien.

Sauvegardes régulières et testées (RPO/RTO à définir) avec restauration possible en cas de sinistre.

Politique de gestion des mots de passe oubliés, verrouillage de compte après tentatives infructueuses, déconnexion automatique après inactivité (session timeout) — point sensible pour un logiciel santé consulté potentiellement sur des postes partagés en cabinet.

2.5 Cadre professionnel et responsabilité

La fonctionnalité "vérification des interactions par IA" mentionnée en fin de draft mérite un traitement à part :

⚑ POINT À TRANCHER

Le draft pose lui-même la question sans trancher ("quid des data santé et d'une IA... il faudrait que ça tourne en local"). Trois options existent : (1) reporter cette fonctionnalité en V2/V3 le temps de clarifier l'architecture, (2) utiliser un modèle IA hébergé localement/on-premise sur l'infrastructure HDS (coût et complexité technique significatifs, mais conforme), (3) utiliser une API IA externe avec anonymisation préalable des données envoyées (complexe à garantir de façon fiable pour des données de santé, risque juridique si mal fait). Recommandation : traiter ce point séparément avec un avis technique/juridique dédié plutôt que de l'intégrer à la V1 — => classer explicitement ce point en "Won't have (V1)" dans la priorisation (section 7).



3. Parcours utilisateurs

3.1 Parcours praticien (vue d'ensemble)

Création de compte et paramétrage du profil public (annuaire)

Paramétrage des créneaux de disponibilité (si conservé en V1 — voir décision section 1.4)

Création d'une fiche client

Recueil de l'anamnèse lors du premier rendez-vous

Envoi d'un formulaire pré-consultation au client (en amont du rendez-vous)

Consultation : remplissage/complément du formulaire, mise à jour du suivi (poids/mesures), définition ou ajustement du protocole

Suivi entre les rendez-vous : échanges via la messagerie, demandes de documents

Consultations suivantes : mise à jour de la fiche, nouvelle mesure de suivi, ajustement du protocole



Figure 1 — Écran d'accueil (tableau de bord) du praticien après connexion.

3.2 Parcours client (vue d'ensemble)

Réception d'un email/notification pour remplir un formulaire ou transmettre un document

Remplissage du formulaire ou upload du document demandé, sans création de compte complexe (accès simplifié — modalité à définir, cf. manque ci-dessous)

Réception de messages du praticien (lecture seule, sauf réponses encadrées : upload de pièce ou remplissage de formulaire)

⚠ MANQUE IDENTIFIÉ DANS LE DRAFT

Le draft ne précise pas comment le client accède au logiciel : a-t-il un compte avec mot de passe, ou un lien magique/token envoyé par email à chaque sollicitation ? C'est une décision structurante pour l'UX et la sécurité (un compte persistant est plus sécurisé mais demande un onboarding ; un lien à usage unique est plus fluide mais pose la question de la durée de validité du lien et de sa robustesse contre l'interception).



⚑ POINT À TRANCHER

Quel niveau d'authentification pour le client : compte avec mot de passe, lien magique par email (sans mot de passe), ou code envoyé par SMS ? Vu la sensibilité des données (santé), un simple lien non expirant est déconseillé.



4. Spécifications fonctionnelles par module

4.1 Authentification et compte praticien

Un nouveau praticien crée son compte en ligne et renseigne ses informations de paiement pour un prélèvement mensuel (abonnement SaaS).

Formulaire de création de compte : identité, coordonnées professionnelles, moyen de paiement (intégration Stripe ou équivalent PCI-DSS pour ne jamais stocker les données bancaires en direct).

Gestion du cycle de vie de l'abonnement : essai gratuit éventuel, échec de prélèvement (relance automatique, période de grâce avant suspension du compte), résiliation, export des données avant clôture du compte.



Figure 2 — Écran de connexion au logiciel.

⚠ MANQUE IDENTIFIÉ DANS LE DRAFT

1)  la grille tarifaire => à construire en fonction des coûts d’hébergement, au volume de data

2) les modalités de facturation : génération de factures conformes, TVA (via Stripe?)

3) a gestion des échecs de paiement (que se passe-t-il pour les clients du praticien si son abonnement expire ?=> accès en lecture à ses datas uniquement pendant 6 mois, la gestion de la migration sera à sa charge). 



4.2 Annuaire public et profil praticien

La page d'accueil publique permet à un visiteur de rechercher un praticien par localisation (fonction annuaire).

Chaque praticien dispose d'un profil public : présentation, spécialités, localisation, éventuellement tarifs.

Moteur de recherche géographique (par ville/code postal, rayon de recherche).



Figure 3 — Page d'accueil publique — annuaire des praticiens avec recherche par localisation.



Figure 4 — Création du profil public du praticien (renseigné à l'inscription).

✎ PROPOSITION (expertise micronutrition / produit)

Puisque le profil est public, prévoir un contrôle éditorial minimal (validation manuelle ou charte d'engagement à la création du profil) pour éviter la publication d'allégations santé non conformes (ex. promesses de guérison), qui exposeraient à la fois le praticien et l'éditeur du logiciel à un risque réglementaire (DGCCRF / ARPP sur les allégations santé) => oui, chaque compte sera validé manuellement en V1 (vérification d'identité, diplômes). 

Dans le profil, il y a une option qui permet de choisir « apparaître dans l’annuaire OUI/NON)



4.3 Gestion des créneaux et réservation

Pour la V2 (voir section 1.4). Si conservé, trois modes sont décrits dans le draft :

Définition manuelle de plages horaires récurrentes

Gestion de disponibilités ponctuelles

Synchronisation avec un calendrier iCal existant



Figure 5 — Mode 1 — Définition manuelle de plages horaires récurrentes.



Figure 6 — Mode 2 — Gestion des disponibilités ponctuelles.



Figure 7 — Mode 3 — Synchronisation avec un calendrier iCal existant.

⚠ MANQUE IDENTIFIÉ pour la V2

Pour la V2, il manque : la gestion des fuseaux horaires, la politique d'annulation/reprogrammation (délai minimum, pénalités éventuelles), les rappels automatiques (email/SMS) avant le rendez-vous, la gestion des rendez-vous en présentiel vs. à distance (lien de visioconférence ?), et le sens de la synchronisation iCal (import seul, export seul, ou bidirectionnel — un sync bidirectionnel est significativement plus complexe à fiabiliser).



4.4 Gestion des clients — liste et création

Le menu "Mes clients" affiche la liste des clients du praticien. Le bouton "Ajouter un client" ouvre une pop-up de création avec les informations personnelles ; seuls nom, prénom et email sont obligatoires.



Figure 8 — Menu Activités — seule l'entrée « Mes clients » est conservée en V1.



Figure 9 — Liste des clients du praticien.



Figure 10 — Pop-up de création d'un nouveau client (nom, prénom et email obligatoires).

✎ PROPOSITION (expertise micronutrition / produit)

Ajouter un champ recherche/filtre sur la liste des clients (par nom, par statut de suivi actif/inactif, par date de dernier rendez-vous) dès que la patientèle dépasse quelques dizaines de clients — fonctionnalité quasi indispensable à l'usage quotidien mais absente du draft.



⚠ MANQUE A COMBLER

La liste de clients ne mentionne pas de statut (actif / en pause / terminé / archivé). Sans ce statut, la liste va s'alourdir indéfiniment avec d'anciens clients ; c'est un besoin classique en gestion de patientèle.



4.5 Fiche client — Informations personnelles

Toutes les informations de la fiche personnelle sont visibles et modifiables depuis la fiche client.



Figure 11 — Pop-up de saisie des informations personnelles du client.



4.6 Onglet Vue d’ensemble



Figure 12 — Onglet vue d'ensemble avec les informations personnelles. + le bloc santé (à garder, sauf suppléments). ⚠ Écran à retravailler : sert de base ergonomique, ne correspond pas exactement à la cible.

Champs — Bloc Informations personnelles

Identité : nom, prénom, date de naissance, sexe 

Coordonnées : email, téléphone, adresse postale

Taille (cm) — nécessaire au calcul automatique de l'IMC

Profession / activité (facultatif, utile en micronutrition pour évaluer le niveau d'activité physique et de stress)

Médecin traitant

Spécialistes (séparés par des virgules)

Statut du suivi : actif / en pause / terminé

Champ notes libres (mémo interne au praticien, non transmis au client)

Champs — Bloc Santé

Allergies/intolérances

Antécédents médicaux

Traitements médicaux en cours

Antécédents familiaux

L'onglet "Suppléments" du prototype est supprimé de cet onglet (les compléments sont gérés dans l'onglet Protocole, section 4.8).

Champs — Bloc Suivi et évolution

Permet de saisir manuellement les informations du poids. Trois courbes de suivi se dessinent au fur et à mesure des saisies. L'IMC est calculé automatiquement à partir du dernier poids renseigné. + tour de taille en cm



Figure 13 — Onglet Vue d’ensemble. Bloc Suivi et Evolution du poids

⚠ ANAMNÈSE complète

L’anamnèse complète est gérée par chaque praticien dans un formulaire qu’il aura personnalisé au besoin.



Champs — Bloc Objectifs et Nutrition

Objectifs du client : perte de poids, gain d'énergie, amélioration du sommeil, performance sportive, etc.

Poids cible

Préférences alimentaires

Restrictions

Notes (praticien)

Figure 13 bis— Onglet Vue d’ensemble. Bloc Objectif et Nutrition

Champs — Bloc A venir

Ce bloc permet au praticien de se rappeler les points à regarder lors de la prochaine consultation. 

Prochain rdv : une liste déroulante permet de choisir une date dans le futur. Le Client recoit un mail de rappel 2 semaines avant cette date pour reprendre rdv avec le praticien (le praticien reçoit en cci).

A voir ensemble au prochain rdv : ce champs est récupérer dans le mail de rappel automatique.

Notes praticien pour le futur

4.8 Fiche client — Onglet Protocole

L'onglet "Suivi" du prototype est remplacé par "Protocole". Il permet de saisir un complément, sa marque, sa posologie, une date de début et de fin (ou traitement en cours) + l’objectif du complément  (pourquoi il est prescrit — ex. "soutien immunitaire", "gestion du stress") pour que l'historique du protocole raconte une histoire cohérente au fil du temps plutôt qu'une simple liste de compléments. Conserver également l'historique complet des anciens protocoles (pas seulement le protocole en cours) pour pouvoir analyser ce qui a été essayé et avec quel résultat.

4.9 Fiche client — Onglet Documents

Permet de visualiser deux types de documents : les formulaires de consultation et les autres documents (pièces transmises par le client). Le bouton "Ajouter" propose de créer un formulaire ou de demander un document.

Formulaire : à partir d'un modèle personnel ou d'un modèle standard fourni (la 3ᵉ option du prototype est supprimée)

Document : demande envoyée par email au client, ex. carte d'identité ; la demande apparaît en statut "brouillon" jusqu'à réception, avec possibilité d'upload manuel si le document a été reçu par un autre canal, et suppression via la corbeille



Figure 14 — Onglet Documents de la fiche client (formulaires de consultation + autres documents).



Figure 15 — Bouton « Ajouter » — choix entre un formulaire et un document.



Figure 16 — Ajout d'un formulaire — modèle personnel ou modèle standard proposé (la 3ᵉ option du prototype est supprimée).



Figure 17 — Demande d'un document au client.



Figure 18 — Exemple : demande de carte d'identité, générée en brouillon dans l'onglet Documents.



Figure 19 — Mail pré-rempli et personnalisable envoyé au client pour la demande de document.

⚠ MANQUE IDENTIFIÉ DANS LE DRAFT

Le draft ne précise pas les formats de fichiers acceptés en upload, ni la taille maximale par fichier, ni la politique de rétention (les documents sont-ils conservés indéfiniment, ou purgés après la durée légale de conservation mentionnée section 2.3 ?). Un antivirus/scan des fichiers uploadés est également recommandé pour tout logiciel acceptant des pièces jointes de tiers.



4.10 Moteur de formulaires (questionnaires)

Les formulaires sont configurables sans compétence technique. Une fois ouvert, un formulaire peut être rempli lors de la consultation, modifié ultérieurement, ouvert dans plusieurs fenêtres, ou partagé au client pour un remplissage en amont.

Versioning des modèles : si un modèle déjà utilisé est modifié, seules les futures instances suivent la nouvelle version ; les instances déjà générées restent inchangées (règle claire et à conserver telle quelle — bonne pratique).



Figure 20 — Partage d'un formulaire au client pour un remplissage en amont de la consultation.



Les types de champs disponibles dans le constructeur de formulaire :  texte court, texte long, choix unique, choix multiple, échelle numérique (0-10, utile pour objectiver des symptômes comme la fatigue), case à cocher, date.

Un formulaire peut à tout moment être transformé en pdf.

4.11 Bibliothèque de documents et modèles (menu Gestion)

Deux types de contenus dans "Documents et ressources" : les fiches de connaissance envoyées en pièce jointe aux clients, et les modèles de formulaires de consultation construits par le praticien. Actions disponibles : ouvrir/modifier, supprimer, dupliquer (pour créer un nouveau modèle).

Le logiciel doit être livré avec une bibliothèque de modèles de questionnaires standards, non modifiables directement mais copiables pour créer un modèle personnel (dans le but de facilité l’onboarding).



Figure 22 — Menu Gestion — seule l'entrée « Documents et ressources » est disponible en V1.



Figure 23 — Fiches de connaissance envoyées en pièce jointe aux clients.



Figure 24 — Modèles de questionnaires de consultation constitués par le praticien.



Figure 25 — Actions disponibles sur un modèle : ouvrir/modifier, supprimer, dupliquer.

4.12 Messagerie

L'onglet "Messages" est renommé "Messagerie" et permet au praticien de contacter le client. Les clients ne peuvent pas répondre en texte libre : ils peuvent uniquement envoyer les pièces demandées ou remplir un formulaire envoyé.



Figure 26 — Messagerie praticien → client (les clients ne peuvent pas répondre en texte libre).

La messagerie doit rester strictement à sens unique (praticien → client) pour la V1, le client reçoit les informatiosn par email uniquement lorsqu'une action lui est demandée.

+ un message clair côté client : "pour toute question, contactez votre praticien par téléphone/email")

5. Modèle de données (résumé des entités principales)

Cette vue n'est pas un schéma technique définitif mais un résumé destiné à vérifier que toutes les entités et relations nécessaires sont bien anticipées avant le chiffrage du développement.

Entité

Champs clés

Relations

Praticien

identité, coordonnées pro, profil public, statut abonnement, moyen de paiement

1 praticien → N clients ; 1 praticien → N modèles de formulaires ; 1 praticien → N documents ressources

Client

nom, prénom, email, taille, date de naissance, statut de suivi

1 client → 1 praticien ; 1 client → N mesures de suivi ; 1 client → N lignes de protocole ; 1 client → N documents/formulaires

Santé

champs santé (structure proposée section 4.6)

1 client → 1 anamnèse 

Mesure de suivi

date, poids, masse grasse, masse maigre, (tour de taille), IMC calculé

1 client → N mesures, ordonnées dans le temps

Ligne de protocole

complément, marque, posologie, date début, date fin/en cours, objectif

1 client → N lignes de protocole, historisées

Modèle de formulaire

structure des champs, version, statut (standard/personnel)

1 modèle → N instances générées

Instance de formulaire

réponses, version du modèle utilisée, statut (brouillon/partagé/rempli)

1 instance → 1 client, 1 modèle

Document

type (identité, autre), statut (demandé/reçu), fichier

1 document → 1 client

Message

contenu, date, sens (praticien→client), pièce jointe éventuelle

1 message → 1 client, 1 praticien

6. Exigences non fonctionnelles

6.1 Compatibilité et accessibilité

Plateformes cibles : application web responsive (éventuellement une application mobile en V2, pour que le client remplisse un formulaire depuis son téléphone)

Navigateurs supportés : dernières versions de Chrome, Safari, Firefox, Edge

Langue : français uniquement pour la V1 (prévoir des extensions de langue dès le départ)

6.2 Performance et volumétrie

Ordre de grandeur visé : quelques centaines de praticiens la première année, chacun avec quelques dizaines à quelques centaines de clients.

6.3 Disponibilité

Objectif de disponibilité du service à définir (ex : 99,5%) et fenêtre de maintenance communiquée à l'avance

Plan de sauvegarde et de reprise après sinistre (cf. section 2.4)

6.4 Accessibilité numérique

Appliquer les bonnes pratiques de base d'accessibilité (contrastes suffisants, navigation clavier, labels de formulaires).

7. Priorisation (méthode MoSCoW)

Priorisation proposée

Fonctionnalité

Priorité

Compte praticien + paiement abonnement

Must

Fiche client (création, infos personnelles, taille/IMC)

Must

Bloc Santé

Must

Bloc Suivi & évolution (poids, masse grasse/maigre, IMC, courbes)

Must

Protocole (compléments)

Must

Moteur de formulaires + bibliothèque de modèles

Must

Gestion documentaire (demande, upload, partage)

Must

Messagerie praticien → client

Must

Conformité RGPD / HDS (consentement, export, purge, logs)

Must

Annuaire public / profil praticien

Should

Statut du suivi client (actif/pause/terminé) + recherche/filtre liste clients

Should

Alerte pour la prise d’un nouveau rdv

Should

Historique complet des anciens protocoles avec objectif de chaque complément

Should

2FA pour le praticien

Should

Export PDF d'un formulaire rempli

Could

Logique conditionnelle dans les formulaires

Could

Gestion des créneaux / réservation (3 modes + iCal)

Could

Vérification IA des interactions anamnèse/traitement/protocole

Won't (V1)

Module recettes / plans alimentaires IA

Won't (V1, périmètre V2 séparé)

8. Critères de recette (tests d'acceptation)

Proposition de critères de recette de haut niveau, à décliner en cas de test détaillés une fois le développement lancé.

Un praticien peut créer son compte, paramétrer son profil et apparaître dans l'annuaire (si en V1)

Un praticien peut créer une fiche client avec les seuls champs obligatoires (nom, prénom, email) et compléter les informations personnelles, l'anamnèse et le protocole ultérieurement

Une mesure de suivi saisie met à jour correctement les trois courbes (poids, masse grasse, masse maigre) et l'IMC affiché

Un modèle de formulaire modifié n'affecte pas les instances déjà générées avant la modification

Un client peut remplir un formulaire partagé et transmettre un document demandé sans pouvoir accéder aux autres données du praticien ou d'autres clients

Un praticien A ne peut en aucun cas accéder aux données d'un client du praticien B (test d'isolation multi-tenant, critique du point de vue sécurité)

Un client peut exercer son droit à l'export ou à l'effacement de ses données (test de conformité RGPD)

Les données de santé sont chiffrées au repos et en transit (vérification technique avec l'hébergeur HDS11. Annexes

9.1 Glossaire

Terme

Définition

HDS

Hébergeur de Données de Santé — certification obligatoire en France pour héberger des données de santé à caractère personnel

RGPD

Règlement Général sur la Protection des Données — cadre européen de protection des données personnelles

Anamnèse

Recueil des antécédents et informations de santé d'un patient/client en début de suivi

IMC

Indice de Masse Corporelle — poids (kg) / taille² (m)

MoSCoW

Méthode de priorisation Must/Should/Could/Won't have

2FA

Authentification à deux facteurs

9.2 Références visuelles

Les captures d'écran du prototype Lovable restent une référence utile pour l'équipe de développement en termes d'ergonomie générale — à utiliser comme base d'inspiration et non comme spécification figée.
