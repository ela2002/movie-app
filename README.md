# MovieApp – Mini-projet Ionic

Application mobile de gestion de films : inscription avec photo, playlist de films favoris,
espace administrateur et matching entre utilisateurs selon leurs préférences.

## Technologies
- Ionic + Angular (composants standalone)
- Capacitor (Camera)
- Firebase (Authentication, Firestore)
- API TMDB

## Lancer le projet
Les clés (Firebase, TMDB) ne sont pas sur GitHub : copier `src/environments/environment.example.ts`
en `environment.ts` et `environment.prod.ts`, puis remplir les valeurs (voir les commentaires du fichier).
```bash
npm install
ionic serve
```
