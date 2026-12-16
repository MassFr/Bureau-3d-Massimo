# Le bureau de Massimo

**Voir le site : [massfr.github.io/Bureau-3d-Massimo](https://massfr.github.io/Bureau-3d-Massimo/)**

Portfolio interactif en 3D. On tourne autour d'un petit bureau posé sur une île flottante, et on clique sur les objets pour ouvrir les différentes parties : à propos, compétences, diplômes, tech et IA, jeux vidéo, football, contact. Le bouton « Mon CV » télécharge le CV en PDF.

## Lancer le site en local

```bash
npm install
npm run dev
```

Pour générer la version en ligne dans `dist/` :

```bash
npm run build
```

Chaque push sur `main` publie le site sur GitHub Pages (voir `.github/workflows/pages.yml`).

## Organisation

- `index.html`, `src/` : le site (Three.js et GSAP, chargés depuis cdn.jsdelivr.net)
  - `main.js` : scène, caméra, chargement du modèle, clics, jour/nuit, intro
  - `content.js` : textes des objets et des fiches
  - `robot.js` : déplacements du robot (il contourne les meubles)
  - `nature.js` : nuages, cascade, oiseaux, papillons, lucioles
  - `screens.js` : écrans animés (code et match de foot)
  - `audio.js` : musique et bruitages générés dans le navigateur
- `public/` : le modèle 3D (`chambre.json`), les textures de nuit et de la pièce vide, le CV
- `blender/` : les scripts Python qui construisent la scène dans Blender, font le baking des lumières et exportent le modèle

## Refaire le modèle 3D

Avec Blender 4 ou plus récent (ou le module Python `bpy`), depuis le dossier `blender/` :

1. `build_v2.py` construit la scène et l'enregistre dans `chambre_massimo.blend`
2. `bake.py` regroupe les objets et fait le baking de jour, `bake_night.py` celui de nuit
3. `denoise.py` et `denoise_night.py` nettoient les textures
4. `export.py` exporte `public/chambre.glb`
5. Compression avec `npx gltfpack -i ../public/chambre.glb -o chambre_q.glb -kn -km -ke`, puis `python3 glb_to_json.py chambre_q.glb ../public/chambre.json`
