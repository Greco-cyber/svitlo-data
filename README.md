# svitlo-data

Власна копія графіка відключень ДТЕК для **Київської області** (черга GRECO — GPV3.2),
щоб кухонний дашборд kdb.grecoua.com не залежав від чужого репозиторію.

- Кожні ~10 хв GitHub Actions відкриває `dtek-krem.com.ua/ua/shutdowns` безголовим браузером,
  витягує `DisconSchedule.fact` / `preset` і текст «Шановні клієнти!» і кладе їх у
  [`data/kyiv-region.json`](data/kyiv-region.json) у тому ж форматі, що й outage-data-ua.
- Якщо ДТЕК не віддав сторінку — старі дані лишаються, змінюється лише `lastUpdateStatus`.
- Ручний запуск: вкладка Actions → Update schedule → Run workflow.

Метод і парсер `scripts/parse_fact.js` узято з
[outage-data-ua](https://github.com/uapowerguardkit/outage-data-ua) (MIT, © Alexander Tartmin).
Первинні дані належать ДТЕК.
