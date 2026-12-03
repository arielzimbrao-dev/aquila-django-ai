// The package identity read by the shared code (generated; technology-specific values live here).
export const PROFILE = {
  "pkg": "aquila-django-ai",
  "stack": "Django",
  "id": "django",
  "preset": "python-django",
  "version": "0.7.0",
  "ecosystem": "python",
  "cli": "node .aquila/bin/aquila.mjs",
  "install": "npx -y aquila-django-ai@latest sync",
  "framework": "django",
  "frameworkRange": ">=4.2",
  "lintPeers": {},
  "lint": {
    "engine": "ruff",
    "plugins": {},
    "jsx": false,
    "envAccess": [
      "os.environ",
      "os.getenv"
    ],
    "envHint": "read it in the settings/config module",
    "decoratorMetadata": false
  },
  "qa": {
    "apiCollection": null,
    "environment": "dev",
    "appUrl": null,
    "database": null,
    "correlationHeader": null
  }
};
