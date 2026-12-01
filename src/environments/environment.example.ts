// Modèle de configuration : les vrais fichiers ne sont pas sur GitHub (ils contiennent les clés).
// 1. Copier ce fichier en environment.ts (production: false) et en environment.prod.ts (production: true)
// 2. Remplacer les valeurs : config Firebase (console → Paramètres du projet → Application Web)
//    et clé TMDB (themoviedb.org → Paramètres → API → « Clé d'API »)
export const environment = {
  production: false,
  tmdbApiKey: 'A_REMPLACER',
  firebaseConfig: {
    apiKey: 'A_REMPLACER',
    authDomain: 'A_REMPLACER',
    projectId: 'A_REMPLACER',
    storageBucket: 'A_REMPLACER',
    messagingSenderId: 'A_REMPLACER',
    appId: 'A_REMPLACER',
  },
};
