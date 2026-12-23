# 🕵️ SPY

> *Alle vet lokasjonen. Spionen gjør det ikke. Ingen vet hvem spionen er.*

Et kjapt og intenst sosialt deduksjonsspill for én telefon — perfekt for vennegjenger, familiesammenkomster og alle som liker å lyve med stil.

🌐 **[spionspill.lol](https://spionspill.lol)**

<p>
  <img src="docs/oppsett.png" alt="Oppsett av spillere, spioner og lokasjonspakker" width="260">
  <img src="docs/kort.png" alt="Telefonen gis videre til neste spiller før kortet vises" width="260">
</p>

---

## 🎮 Slik spiller dere

Send telefonen rundt. Alle får vite lokasjonen. Alle, bortsett fra **spionen**.

1. 👥 **Sett opp** spillere (3–12) og velg antall spioner
2. 🃏 **Del ut** hemmelige kort — én spiller av gangen, ingen kikking!
3. 🗣️ **Diskuter** hvem som virker mistenkelig
4. 👉 **Pek ut spionen** — start nedtellingen og pek samtidig
5. 🕵️ **Avslør spionen** — blir spionen tatt, får hen ett siste gjett på stedet
6. 🏆 **Vis lokasjonen** og start en ny runde

> **Avstemning i appen?** Nei. Dere peker i gruppa — det er sånn det gjøres.

---

## 📦 Lokasjonspakker

| Pakke | Innhold |
|-------|---------|
| 🕵️ **Klassisk** | Flyplass, bank, sykehus, kino og mer |
| 🇳🇴 **Norge** | Preikestolen, Bryggen, Holmenkollen og norske landemerker |
| 🎿 **Afterski** | Skibaren, heiskøen, hyttefesten og fjellstemning |
| ⭐ **Kjendis** | Den røde løperen, filmsettet, VIP-losjen og glamour |
| 🇳🇴 **17. mai** | Barnetoget, bunadsbutikken, flaggheisingen og kakebordet |
| 🪩 **Helg** | Escape room, karaokebaren, trampolineparken og moro |
| 🌶️ **Ekspert** | Avhørsrommet, juryrommet, styremøtet og høy spenning |

---

## ✨ Designvalg

SPY er laget for å være **raskt**, **lettfattelig** og **mobilsentrisk**:

- 📱 Mobil-first UI — ingen installasjon, bare åpne i nettleseren
- 🃏 Kortet snus med en 3D-flip, og innholdet fjernes før telefonen gis videre
- 🌍 Norsk og engelsk språk
- 🌙 Mørkt og lyst tema
- ➡️ Tydelig "pass telefonen videre"-flyt
- 🔁 Roterende startspiller mellom runder
- 💾 Spillere, oppsett og pågående runde overlever at siden lastes på nytt

**Bevisst utelatt** (for å holde det enkelt): avstemning i appen, roller/jobbtitler,
diskusjonstimer og poengtavle. Spionen pekes ut i gruppa — appen viser bare fasiten.

---

## 🛠️ Teknologi

- [React 19](https://react.dev/)
- [TypeScript 7](https://www.typescriptlang.org/)
- [Vite 8](https://vite.dev/)
- [Radix UI](https://www.radix-ui.com/) primitives + shadcn-style komponenter

---

## 🚀 Kom i gang

```bash
npm install   # krever Node 22.12+
npm run dev
```

Appen starter på [http://localhost:5173](http://localhost:5173). Inviter venner. Ha det gøy.

```bash
npm run dev      # lokal utvikling
npm run build    # produksjonsbuild
npm run preview  # preview av build
npm test         # enhetstester (Vitest)
```

---

## 📁 Prosjektstruktur

```text
src/
  App.tsx                            # state + spillflyt
  components/game/phase-sections.tsx # setup/deal/point/result UI
  storage.ts                         # lagring av spill i localStorage
  content.ts                         # lokasjonspakker og oversettelser
  copy.ts                            # app-tekst (nb/en)
  styles.css                         # tema + layout
```
