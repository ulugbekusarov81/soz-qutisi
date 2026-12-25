# STM A1 va A2 testlar

11 ta unit testi va 2 ta aralash test, har biri 30 savol. Muallif: ulugbek_english1 · t.me/actual_english0

| Fayl | Vazifasi |
|---|---|
| `index.html`, `style.css`, `app.js` | Sayt |
| `scene.js`, `img/` | 3D archa: Blender'da chizilgan rasmlar va ularni jonlantiradigan kod |
| `3d/` | Archaning Blender (Python) sahnasi |
| `data.json` | Savollar. Har savolda `t` – unit va mavzu raqami (`3.2` = 3-unit, 2-mavzu; `3.v` = lug‘at) |
| `config.js` | Natijalar boradigan manzil |
| `server/apps-script.gs` | Natijani Google Sheets'ga yozadi, Telegram'ga xabar yuboradi |

## Telegram xabarlarini ulash (bir marta)

1. Telegram'da botingizni oching, **Start** bosing va `USTOZ-A2` deb yozing.
2. sheets.new – yangi jadval oching. Nomi: `A2 natijalar`.
3. **Extensions → Apps Script**. Ichidagini o‘chirib, `server/apps-script.gs` ni to‘liq joylang va saqlang.
4. **Project Settings → Script Properties → Add script property**: nomi `BOT_TOKEN`, qiymati – @BotFather bergan token.
5. Tepada `sozlash` funksiyasini tanlab **Run** bosing, ruxsat bering. Botdan “Ulandi” xabari keladi.
6. **Deploy → New deployment → Web app**. *Execute as*: **Me**, *Who has access*: **Anyone**. `/exec` bilan tugaydigan manzilni nusxalang.
7. Manzilni `config.js` dagi `NOTIFY_URL` ga yozing.

Token hech qachon GitHub'ga yoki chatga yozilmaydi.
