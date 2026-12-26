# Stickman Animation

A browser-based stickman animation editor with WebM video export.

**GitHub Pages URL:** https://klickstudiomarketing-lang.github.io/stickman-animation/ (available after enabling Pages once in the repository settings)

## Enable GitHub Pages

The repository includes a GitHub Actions deployment workflow. In **Settings → Pages**, set the build and deployment source to **GitHub Actions**. The workflow will then deploy the app on every push to `main`.

## Use the app

Choose Walk, Wave, Jump, or Dance, then adjust the duration, loop, speed, and scale. Click **Create video** to render a WebM clip, then **Download video** to save it.

## Run locally

Open `index.html` in a modern browser, or serve this folder with any static web server. Video export requires browser support for `MediaRecorder` and canvas capture.
