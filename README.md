# CalisTree

A calisthenics skill tree that runs locally in a browser. 139 skills in six branches, each unlocked by hitting a rep or hold target on its prerequisites.

## Run it

Open `index.html`. There is no install, server or account, and it works offline. Only the video links need internet.

### On an iPhone

Open the hosted page in Safari, tap **Share → Add to Home Screen**, and open it from that icon. It runs full screen and progress stays in local storage between launches.

iOS keeps the Home Screen app's storage separate from Safari's, so progress logged in a Safari tab does not appear there. Move it with a backup. Safari also deletes a site's storage after 7 days of use without a visit; Home Screen apps are [exempt](https://webkit.org/tracking-prevention/). Removing the icon can erase its progress.

### Saved progress

Progress is stored in that browser's local storage. It is lost if you clear site data, and it does not carry over to another browser. Use **Save → Download backup** occasionally; **Restore backup** loads it anywhere.

## How it works

- **Unlocking:** every link has a gate, such as 15 hanging knee raises → hanging leg raise. Log your best single clean set. A skill unlocks when all its gates are met.
- **First target / mastery:** the first target is where to start once a skill unlocks. Reaching the goal marks it mastered. Gates are often lower than mastery, so you can move on first.
- **Training:** each skill lists three exercises with sets and reps, plus rest.
- **Create workout:** builds a session from the skills you are on now, one per branch for a full-body day. It favours skills that still hold back another skill, then the least recently trained. You can change the focus, swap a skill, tick off sets and log results. It lasts for the day.
- **How-to videos:** 137 of 139 skills link to a YouTube video, kept in `js/videos.js`. They were matched by title and channel, not watched in full. A link marked as related covers a wider progression or close variation.
- **Dashed lines** (shown when a skill is selected) are links to other branches.

## Equipment

Only pull-up bar, floor mat, dip bars, ab wheel, parallettes and a 1–10 lb vest. A wall is also assumed for wall handstand work. Skills in the source chart that need rings, bands, ankle weights, a vertical pole or an anchor for the feet or hands (human flag, Nordic curl, dragon flag, iron cross) are left out.

Muscle-ups, pullovers and straight bar dips need clear space above a fixed bar. Levers and skin the cat need clearance below it. Do not do these on a doorway bar.

## Sources and limits

Progressions follow the [Bodyweight Fitness Progressions chart v5.4](https://docs.google.com/spreadsheets/d/1a8tlZ-zbF695HA3Lmm20OIYeYYxo1lmUOczUXKLoL4s/edit). The chart gives order, not rep counts. Gates and prescriptions are estimates informed by the [r/bodyweightfitness Recommended Routine](https://redditbwf.github.io/wiki/recommended_routine.html) (advance at 3 × 8), published [muscle-up](https://www.boxrox.com/how-strong-do-i-need-to-be-for-muscle-ups/) and [front lever](https://fitnessvolt.com/front-lever-guide/) benchmarks, and common practice. They are not medical advice.

## Change it

All skills, gates and prescriptions are in `js/skills.js`; the format is documented at the top. Check edits with `node --test`.

Font: Barlow Condensed, SIL Open Font License (`css/BARLOW-FONT-LICENSE.txt`).
