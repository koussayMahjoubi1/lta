# Documentation Complète du Projet LTA

Cette documentation fournit une vue d'ensemble technique et fonctionnelle du projet LTA, incluant le Backend et le Frontend.

---

## 1. Vue d'Ensemble du Projet
LTA est une plateforme de gestion de services touristiques et académiques, spécialisée dans la gestion des réservations d'Omra, le suivi des clients, et la gestion financière (crédits et traites).

---

## 2. Architecture Backend

### Technologies Utilisées
- **Langage** : Node.js (JavaScript)
- **Framework** : Express.js
- **Base de données** : MongoDB avec Mongoose (ODM)
- **Authentification** : JSON Web Token (JWT) & Passport.js (Google/Facebook)
- **Stockage d'images** : Cloudinary
- **Envoi d'emails** : Nodemailer

### Routes API Principales

#### Authentification (`/api/auth`)
- `POST /register` : Inscription d'un nouvel utilisateur.
- `POST /login` : Connexion et génération de token JWT.
- `POST /forgot-password` : Demande de réinitialisation de mot de passe.
- `GET /verify-email/:token` : Vérification du compte par email.

#### Utilisateurs (`/api/users`)
- `GET /profile` : Récupérer le profil de l'utilisateur connecté.
- `PUT /:id` : Mettre à jour les informations d'un utilisateur.
- `PATCH /:id/block` : Bloquer/Débloquer un utilisateur (Admin).

#### Réservations Omra (`/api/omrabooking`)
- `POST /` : Créer une nouvelle réservation.
- `GET /` : Lister toutes les réservations.
- `GET /stats` : Statistiques sur les réservations.
- `GET /search` : Recherche multicritère de réservations.

#### Gestion Clients (`/api/customer`)
- `GET /` : Liste des clients.
- `POST /` : Ajouter un nouveau client.
- `GET /stats` : Statistiques de la clientèle.

#### Crédits et Traites (`/api/credit` & `/api/kembyel`)
- `POST /credit` : Créer un dossier de crédit.
- `GET /kembyel` : Liste des traites (Kembyels).
- `PATCH /kembyel/kembyel/:id/payment/:paymentIndex` : Enregistrer un paiement d'une traite.

---

## 3. Architecture Frontend

### Technologies Utilisées
- **Framework** : Next.js 16+ (App Router)
- **Styling** : Tailwind CSS
- **Composants UI** : Radix UI & Lucide React
- **Animations** : Framer Motion
- **Gestion de formulaires** : React Hook Form & Zod

### Structure de l'Application
- **App Directory** :
    - `(user)` : Pages destinées aux utilisateurs clients.
    - `admin` : Tableau de bord et outils d'administration.
    - `api` : Routes API Next.js internes.
    - `login` : Interface d'authentification.
- **Composants** : Situés dans `/components`, organisés par fonctionnalité (UI, Formulaires, Layout).

---

## 4. Installation et Configuration

### Prérequis
- Node.js installé.
- Compte MongoDB (Atlas ou local).
- Clés API Cloudinary (pour les images).

### Variables d'Environnement (Backend `.env`)
```env
PORT=5000
MONGODB_URI=votre_uri_mongodb
JWT_SECRET=votre_secret_jwt
CLOUDINARY_CLOUD_NAME=votre_nom
CLOUDINARY_API_KEY=votre_cle
CLOUDINARY_API_SECRET=votre_secret
```

---

## 5. Déploiement
Le projet est configuré pour être déployé sur **Netlify** (frontend) et peut être hébergé sur des services comme Render, Heroku ou un VPS pour le backend.

---
© 2026 LTA Project
