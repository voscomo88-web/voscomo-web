# VOSCOMO — Digital Flagship

**HIGH-TIER CINEMA. ELITE PHOTOGRAPHY. AVANT-GARDE DIGITAL DESIGN.**

## Architecture Overview

- **Introductory Experience (`/src/three/`, `/src/components/statue-intro/`)**: Three.js PBR marble sculpture gallery opening with a 180-degree vertical rotation, chiaroscuro lighting rig, RoomEnvironment reflections, procedural Web Audio gallery drone, software-WebGL protection, and a 2.5D photographic reference fallback (`SceneFallback.tsx`).
- **Horizontal Division Navigation (`/src/context/RouterContext.tsx`, `/src/components/transitions/`)**: GSAP-choreographed horizontal page transitions with native browser History API support, direct URL routing, and the signature diagonal VOSCOMO wipe inspired by the brand geometry.
- **Central Portfolio & CMS Data (`/src/data/`, `/src/lib/media.ts`)**: All portfolio items, journal articles, and fashion venture architecture read from a central data structure backed by `/api/content` and a protected Studio CMS (`/admin`).

## Replacing 3D Models & Media Assets

1. **3D Statue GLB**: Export a classical Greek bust `.glb` (Y-up, pedestal origin, `<= 60k` triangles), place it in `/public/models/voscomo-statue.glb`, and set `STATUE_MODEL_URL = '/models/voscomo-statue.glb'` in `src/lib/media.ts`. Until provided, `StatueScene.tsx` renders a multi-part procedural sculpted marble bust with Carrara veining and zero external 404 requests.
2. **Portfolio Photos & Videos**: Update image/video URLs in `src/data/portfolioData.ts` (look for `// INSERT VOSCOMO VIDEO URL HERE` and `// INSERT VOSCOMO PHOTO HERE`) or manage published entries through `/admin`.

## Admin Authentication

- Set `VOSCOMO_ADMIN_PASSCODE` in server environment variables, or visit `/admin` on first launch to claim an admin password stored via salted `scrypt` hashing.
