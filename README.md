# TPAP MQTT Bridge portfolio

A static engineering portfolio by Fady W Hanna. It includes a browser-only demonstration with fictional devices and simulated MQTT events.

## Preview locally

From this directory, run:

```shell
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/`. On Windows, use `py -3` in place of `python` if needed.

## GitHub Pages

In this website repository, open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/(root)`, and select **Save**. The root contains `index.html` and `.nojekyll` and needs no build step. Once Pages reports a successful deployment, use the **Visit site** link. The canonical and social image URLs assume the default Pages URL. Update those metadata URLs if a custom domain is used.

The website has no backend, device connections, analytics, or external runtime assets. The project software remains private and is undergoing validation.
