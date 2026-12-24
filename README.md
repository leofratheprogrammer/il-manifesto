# Manifesto del Sistema Politico Ideale

Riforma Radicale dello Stato, dell'Economia e della Società — edizione web navigabile, sorgenti LaTeX e PDF stampabili.

## Sito online

Il sito è pubblicato automaticamente tramite **GitHub Pages** all'indirizzo:

https://leofratheprogrammer.github.io/il-manifesto/

La pagina principale `index.html` nella radice reindirizza a `html/index.html`, così tutti i collegamenti relativi ai PDF (`../pdf/manifesto_*.pdf`) funzionano sia in locale sia online.

## Struttura del progetto

- `html/` — Edizione web completa (home, 13 capitoli, fogli di stile, script e immagini).
- `latex/` — Sorgenti LaTeX in italiano (`manifesto_it.tex`), inglese (`manifesto_en.tex`) e spagnolo (`manifesto_es.tex`).
- `pdf/` — PDF compilati (`manifesto_it.pdf`, `manifesto_en.pdf`, `manifesto_es.pdf`) e script locale `aggiorna pdf.bat` per ricompilarli da LaTeX.
- `index.html` — Redirect automatico a `html/index.html` per GitHub Pages.
- `.nojekyll` — Disattiva l'elaborazione Jekyll su GitHub Pages.

## Come aggiornare il sito automaticamente

Dopo aver modificato i file HTML, LaTeX o PDF (se modifichi i `.tex`, esegui prima `pdf\aggiorna pdf.bat`), invia le modifiche su `main`:

```powershell
git add .
git commit -m "Aggiornamento contenuti"
git push
```

Ad ogni push sul branch `main`, GitHub Pages aggiorna automaticamente il sito pubblicato.
