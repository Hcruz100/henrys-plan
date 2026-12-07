# Henry's Plan

Henry's daily habits, workouts, food, and schedule, as an app that runs on his iPhone Home Screen. It's free, works with no internet, and keeps everything on the phone.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app |
| `manifest.webmanifest` | Lets the iPhone install it as an app |
| `sw.js` | Keeps a copy on the phone so it works offline |
| `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | App icons |
| `README.md` | This file |

Upload all of them, side by side, in the same folder.

---

## 1. Put it on GitHub Pages (free)

You can do this on a phone or a computer.

1. Create a free GitHub account at **github.com** if you don't have one.
2. Click **New repository**. Name it `henrys-plan`. Keep it **Public** (needed for free GitHub Pages). Don't add a README yet if you're about to upload files; if you already added one, that's fine too.
3. Click **Add file → Upload files**. Upload `index.html`, `manifest.webmanifest`, `sw.js`, the three icon files, and `README.md`. Click **Commit changes**.
4. Open the repo's **Settings → Pages**. Under "Build and deployment," set Source to **Deploy from a branch**, branch **main**, folder **/ (root)**. Click **Save**.
5. Wait a minute or two, then refresh that page. Your site will be at
   `https://YOUR-USERNAME.github.io/henrys-plan/`. Open it and make sure the app loads.
6. The repo is public, so don't put private notes, bank info, or the Google Sheets web app URL into the code. You paste the Sheets URL into **Settings** inside the app on your phone, and it stays there.
7. **To update later:** upload the new `index.html` (and any other changed files) to the repo. Also open `sw.js` and raise the number in `henrys-plan-v2` by one (v3, then v4, and so on) so the phone picks up the new version. The live site updates after a short wait. Close the app fully and reopen it, maybe twice, to see the change.

## 2. Add it to your iPhone Home Screen

1. On the iPhone, open the GitHub Pages link in **Safari** (not Chrome).
2. Tap the **Share** button, then **Add to Home Screen**.
3. Name it **Henry's Plan**. Tap **Add**.
4. Open it from the Home Screen icon. It runs full screen.
5. Log a test item (tap **Wake up** or a checkbox), close the app, and reopen it to confirm it saved.

If the icon looks generic, make sure `apple-touch-icon.png` is in the same folder as `index.html`.

**Important:** use the Home Screen app, not a Safari tab. The iPhone keeps their data separate, so anything you log in Safari won't show up in the Home Screen app.

## 3. Backups

Your data lives only on your phone. Once a week or so, go to **Settings → Backup → Export** and choose **Save to Files** (iCloud Drive is a good spot). If you get a new phone or delete the app, use **Import** to restore it.

## 4. Reminders (7:00 am, 12:30 pm, 8:45 pm)

When you open the app around or after those times, a **Kickoff**, **Midday**, or **Recap** card shows at the top of Today. You can also tap **Settings → Turn on notifications** (this needs iOS 16.4 or newer and the Home Screen app).

iPhone web apps can't always send a notification while they're closed. To make sure you get a reminder every time, also set three repeating iPhone alarms or Reminders:

- **Kickoff**: 7:00 am, every day
- **Midday**: 12:30 pm, every day
- **Recap**: 8:45 pm, every day

## Suggestions, videos, and Ask Claude

- **Ideas for right now** (Food tab): three picks from your meal list for the current meal, matched to the protein you still need, skipping what you've already had. If sodium is already over 1,500 mg, saltier picks move down. **Use** fills in the form; **▶ How** opens recipe videos.
- **▶ Form** buttons on every exercise and leg stretch open YouTube videos for that move. **Read and watch** on the Food tab has short reading and video links. All of these open a fresh search, so they never go stale.
- **💬 Ask Claude** (Today, Food, and on each logged food) opens Claude with your numbers and goals filled in and also copies the question. If the box opens empty, paste. You need to be signed in to Claude. These buttons are off from 9:00 pm to 7:00 am, to match "AI off at 9:00."
- Ideas, videos, and Ask Claude need internet. Everything else works offline.

---

## 5. Optional: Google Sheets sync

The app works fully without this. Once it's set up, every new or changed habit and food entry is also sent to a Google Sheet. If you're offline, the row waits on the phone and goes out later. Only habit and food rows are ever sent: no settings, no backups, nothing about money.

### Set up the sheet

1. Go to Google Sheets and start a new spreadsheet. Name it **Henry Logs**.
2. Make two tabs, named exactly `habits` and `food` (lowercase). Once those two exist, delete any extra tab, such as Sheet1.
3. In `habits`, row 1 must be: `date,time,habit,done,notes`
4. In `food`, row 1 must be: `date,time,meal,food,serving,calories,protein_g,carbs_g,fat_g,sugar_g,sodium_mg,fiber_g,notes`
5. Open **Extensions → Apps Script**. Delete any starter code. Paste the script below. Click **Save**. Name the project **Henry Log Sync**.
6. Pick `setupSheets` from the function dropdown and click **Run** once. Google will ask you to review permissions; allow them for your Google account.
7. Click **Deploy → New deployment**. Choose type **Web app**. Description: Henry log sync. Execute as: **Me**. Who has access: **Anyone**. The "Anyone" setting is required so the phone app can send a row without a Google login. Don't post that web app URL anywhere public. Click **Deploy**, then copy the web app URL.
8. In Henry's Plan, open **Settings**, paste the web app URL, tap **Save**, then tap **Test**. You should see a confirmation, or at least no error after the request is sent.
9. From then on, each habit and food save is also sent to the sheet. If you're offline, the app keeps the row on the phone and sends it later.

Good to know:
- Only entries logged **after** you save the URL are sent. To get older entries into the sheet, use **Settings → CSV → Habits CSV / Food CSV** and paste those rows into the sheet.
- The sheet only ever adds rows. If you change an entry or uncheck a habit, a new row is added (`done` = `no` for an uncheck; food rows get `edited` in notes). Deleting a food in the app doesn't remove it from the sheet.
- With this script, a value of `0` shows as an empty cell in the sheet (the script writes `data.calories || ""`).

### Apps Script (paste this)

```javascript
function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, message: "Henry log sync is running" }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    var data = JSON.parse(raw);
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    if (data.type === "habit") {
      var habits = getOrCreateSheet_(ss, "habits", [
        "date", "time", "habit", "done", "notes"
      ]);
      habits.appendRow([
        data.date || "",
        data.time || "",
        data.habit || "",
        data.done || "",
        data.notes || ""
      ]);
    } else if (data.type === "food") {
      var food = getOrCreateSheet_(ss, "food", [
        "date", "time", "meal", "food", "serving",
        "calories", "protein_g", "carbs_g", "fat_g",
        "sugar_g", "sodium_mg", "fiber_g", "notes"
      ]);
      food.appendRow([
        data.date || "",
        data.time || "",
        data.meal || "",
        data.food || "",
        data.serving || "",
        data.calories || "",
        data.protein_g || "",
        data.carbs_g || "",
        data.fat_g || "",
        data.sugar_g || "",
        data.sodium_mg || "",
        data.fiber_g || "",
        data.notes || ""
      ]);
    } else {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: false, error: "unknown type" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function setupSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  getOrCreateSheet_(ss, "habits", ["date", "time", "habit", "done", "notes"]);
  getOrCreateSheet_(ss, "food", [
    "date", "time", "meal", "food", "serving",
    "calories", "protein_g", "carbs_g", "fat_g",
    "sugar_g", "sodium_mg", "fiber_g", "notes"
  ]);
}

function getOrCreateSheet_(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  var first = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
  var empty = first.every(function (cell) { return cell === ""; });
  if (empty) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}
```

### Publish CSV links for your assistant (after the sheet is working)

This is how your assistant reads the logs. Money does not go in this sheet.

1. In the Henry Logs spreadsheet, go to **File → Share → Publish to web**.
2. Publish **only** the `habits` tab, as **CSV**. Copy that link.
3. Publish **only** the `food` tab, as **CSV**. Copy that link.
4. Don't publish the whole workbook if you can choose a single tab. Don't publish any other tab.
5. Send those two CSV links to your assistant so they can read the habit and food logs.
6. If you add rows by hand later, that's fine, as long as you keep the same column order.

---

## What gets saved (for the assistant)

**Habits** (`date,time,habit,done,notes`). Dates are `YYYY-MM-DD`, times are 24-hour Eastern, and `done` is `yes` or `no`.

- Core 5: `bible`, `gym_or_walk`, `protein_every_meal`, `phone_down`, `lights_out`
- Bonus: `posture`, `reading`, `photos_videos`, `water`, `screen_time`
- Events: `wake`, `shower`, `gym_start`, `gym_end`
- Saturday choice: `saturday_training`, with notes `lower` or `long_run`
- When Reading is checked and the chapter is changed, its notes say `through chapter N`.

**Food** (`date,time,meal,food,serving,calories,protein_g,carbs_g,fat_g,sugar_g,sodium_mg,fiber_g,notes`). `meal` is `breakfast`, `lunch`, `dinner`, or `snack`. Notes can include `mid-morning` / `mid-afternoon`, `has sugar alcohols`, and `seed-oil fried`. A nutrition number left blank stays blank.
