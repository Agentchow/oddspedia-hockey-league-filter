# Hockey League Filters

Tampermonkey userscripts that filter the hockey game lists on:

- [Oddspedia Ice Hockey](https://oddspedia.com/ice-hockey) (`oddspedia-hockey-league-filter.user.js`)
- [Flashscore Hockey](https://www.flashscoreusa.com/hockey/) (`flashscore-hockey-league-filter.user.js`)

Each script keeps the selected competitions and hides every other competition
header and its games. The Oddspedia script also automatically clicks `Show more`
for up to one minute to expand the full list.

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. Open `oddspedia-hockey-league-filter.user.js` or `flashscore-hockey-league-filter.user.js`.
3. Copy its contents into a new Tampermonkey script.
4. Save the script and reload the hockey page.

## Included competitions

- NHL
- AHL
- KHL
- SHL
- Liiga
- DEL
- Czech Extraliga
- Swiss NLA / National League
- Champions Hockey League
- IIHF World Championship
- IIHF World Junior Championship (WCH U20 on Oddspedia and flashscore.com,
  WJC on flashscoreusa.com)
- Poland Ekstraliga (Polish Hockey League on Flashscore)
- Ligue Magnus
- NCAA

The allowlists (`ALLOWED_HEADERS` on Oddspedia; `ALLOWED_PATHS` and
`ALLOWED_HEADERS` on Flashscore) match complete competitions, so similarly named
competitions such as DEL 2 and Liiga Women remain hidden.
