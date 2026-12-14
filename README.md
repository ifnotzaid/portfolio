# portfolio

My AI video portfolio: spec ads and brand films, plus how they are made.

Plain HTML, CSS and JavaScript with no build step. Videos are 720p H.264 web encodes; full-quality files are linked from the page.

Run locally:

```
python -m http.server 8000
```

To add a video, put `name.mp4` and `name.jpg` in `media/` and add an entry to `ADS` or `FILMS` in `app.js`.
