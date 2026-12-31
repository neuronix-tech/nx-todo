# Alarms

An alarm rings at a time on one task. A task can have several. They live in the database on
the Mac, ring without internet and are in the backups.

## Setting one

`L` on a task, or `AL01` in `⌘K`, opens the alarm picker. Type when and press `Enter`:

| Typed                                | Rings                                      |
| ------------------------------------ | ------------------------------------------ |
| `10 min`, `in 2 hours`, `1h30m`      | That long from now                         |
| `5pm`, `17:30`, `at 3`               | The next time that hour comes              |
| `tomorrow`, `friday 9am`, `dec 24`   | That day, at 9:00 AM when no time is given |
| `tonight`, `this evening`, `morning` | 8:00 PM, 6:00 PM, 9:00 AM                  |
| `every day 7am`, `weekdays 8:30`     | Again on those days until it is turned off |
| `every mon, wed and fri 6pm`         | Again on those days                        |

A bare hour picks the closest sensible one: `at 3` is 3:00 PM, `tomorrow 8` is 8:00 AM.
Without typing, the picker offers "In 10 minutes" to "Weekday mornings", "On the due date"
when the task has one, and "Choose a date and time..." for the editor. A time that has
passed shows as such and cannot be chosen. Setting an alarm offers Undo.

The new task form has the same picker under "Alarm", here and in quick capture. "Choose a date and
time..." opens the calendar and the time inside the picker: the arrows choose the day, `Enter` goes
to the time, `Enter` sets the alarm and `Esc` goes back to the list. `Tab` goes from the calendar to the
hour, the minutes, AM or PM, the shortcuts to repeat, and each day of the week. `Space` or `Enter` picks
a day, `Space` clears it, and `Enter` on a picked day sets the alarm. The keys pressed in the picker
never create the task. The alarm is saved when the task is created.

The editor has a field that accepts the same text, the calendar, the time, and the days it
repeats on, with Never, Weekdays and Every day as shortcuts. Choosing a day on the calendar
turns repeating off. It says when the alarm rings next before saving. In its own window, `Enter` moves
to the next field and `⌘Enter` saves.

## When it rings

A panel opens above every application and every desktop and stays until it is answered.
There is only ever one panel. Alarms due at the same time, or while it is open, join it as
a list instead of opening more windows, and the panel stays where it is when one joins.

An alarm that comes due while nx-todo is running plays its tone again and again for up to
two minutes. An alarm that was due while the Mac was asleep or closed, or while nx-todo was
not running, waits. It shows in the panel when the Mac is open and nx-todo runs, marked
"Missed" with the time it was due, and makes no sound. Repeating alarms show once, however
many days were missed. Alarms of finished and deleted tasks do not ring.

| Key        | Does                                                                     |
| ---------- | ------------------------------------------------------------------------ |
| `⌘Enter`   | Stop, or stop all when there are several                                 |
| `S`, `Esc` | Snooze for 10 minutes, all of them when there are several                |
| `1` to `6` | Snooze for 5, 10, 15 or 30 minutes, 1 hour, or until tomorrow at 9:00 AM |
| `O`        | Stop and open the task, when there is one alarm                          |
| `D`        | Mark the task done and stop, when there is one alarm                     |

In the list, each alarm has its own Stop, Snooze, Open task and Mark done buttons. Keys
pressed in the first moment after the panel opens or an alarm joins are ignored, so typing
in another application never answers it by accident. When nx-todo starts with alarms
waiting, the panel takes the keyboard from the main window. Once answered, the panel hides
and gives the keyboard back.

Marking a task done here also asks about its worktree. Once no alarm rings, the panel closes and the
main window comes to the front with the question. Keys pressed before the question shows are ignored,
except inside a text field or an open menu. Without a worktree of a connected application, the main
window stays where it is.

Stopping a one-time alarm turns it off. It stays on the task, and turning it on again sets
it for the next time that hour comes. Stopping a repeating alarm sets it for its next day.

## Sound

Settings, Alarms, has three choices. Changing one applies to the next play, also while an
alarm rings.

- **Tone**: the alarm tones of the Mac and its system sounds. Radar is the default. Choosing
  one plays it, and Play plays it again. If a tone is no longer on the Mac, Radar plays, and
  Glass when Radar is missing too.
- **Volume**: from 0 to 100% of the Mac's volume, 50% at first. The scale is finer at the
  quiet end, where earphones need it: 50% plays at a quarter of the loudness of 100%.
  Letting go of the slider plays the tone at that volume. `←` and `→` change it by 1%,
  `Page Up` and `Page Down` by 10%.
- **Start quietly**: on at first. The alarm starts at a fifth of the volume and rises
  smoothly until it reaches it after 15 seconds. It never plays above the chosen volume.

The tone loops without a gap until the alarm is answered or two minutes pass. The preview in
Settings plays at the chosen volume, without the quiet start.

## Where alarms show

- On the board and in the list, next to the due date: the next time, "Ringing", or the
  snooze in amber.
- On the task page, in Alarms, with a switch to turn each one on or off.
- On the Alarms page, `⌘7`, grouped in Ringing, Snoozed, Next and Off. `↑` and `↓` move,
  `Enter` edits, `Space` turns on or off and `⌫` deletes. "Delete all" clears the ones that
  are off.

Deleting alarms offers Undo, and `⌘Z` brings them back.

## Transactions

| Code   | Does                                       |
| ------ | ------------------------------------------ |
| `AL00` | Opens the Alarms page                      |
| `AL01` | Sets an alarm on the task                  |
| `AL02` | Deletes the alarms of the task             |
| `AL03` | Stops the ringing alarm, while one rings   |
| `AL04` | Snoozes the ringing alarm, while one rings |
