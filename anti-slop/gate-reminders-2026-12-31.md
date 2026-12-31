# Delivery gate: reminders and calendar file (scoped)

Antislop mode: during (session instruction). Design read: a short to-do list for everyday users, in the calm desk-diary style, dial ENERGY 1 / RHYTHM 1 / MOTION 1.

Reasons: the same sheet, heading and buttons as the Add pop-up, so the two feel like one family; peach marks the chosen timing because it already means "selected"; the calendar part has a tinted background because it is about life outside Montra; grouping is "Today" and "Next 7 days" because no reminder starts earlier than 7 days.

- R-02, R-15, R-16, R-36 PASS: no em dashes; the button says "Download calendar file"; the text states that the file must be downloaded again after a change and that Google Calendar may use its own alert times.
- R-03 PASS: no sideways scroll in the Reminders and Add pop-ups at 320, 375, 414 and 1280px, or in Settings at 320 and 375px. Targets are at least 44px, except the Add pop-up's logos, which measured 40px at 320px with the desktop scrollbar taking 15px (44px without it, as measured in the earlier gate).
- R-25 PASS: quiet text on the tinted part is 6.77:1 light, 6.00:1 dark. Other colour pairs were already covered by tests.
- R-26, R-35 PASS: Dismiss removes the row; Change in Settings opens Settings; the timing buttons save per subscription, Off removes it from the bell; ticking the trial box moves to 7 days and unticking moves back; the download made a file with the right name, type and events. No console errors from the finished code.
- R-27 PASS by code: messages for nothing due and for no subscriptions; a failed dismiss shows inside the pop-up. These three were not seen in the browser.
- R-32 PASS: focus goes to the heading after a dismiss, and back to the bell after closing. Timing uses native radio buttons.
- R-34 PASS: seen in light (414px) and dark (1280px).
- R-39 PASS: Dismiss and How to cancel name their subscription for screen readers.
- Not checked: importing the file into a real calendar app, a real phone, the browser's actual save step (the test captured the file instead), Firefox and Safari.
- Untouched blocks (outside this edit): N/A.
