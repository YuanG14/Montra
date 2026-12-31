# Delivery gate: Add and Edit subscription pop-up (scoped)

Antislop mode: during (session instruction). Design read: a quick-entry form for everyday users, in the calm desk-diary style, dial ENERGY 1 / RHYTHM 1 / MOTION 1.

Reasons: logos because people recognise a service faster than they read its name; one sheet from the bottom on phones to match the day popup and keep the button by the thumb; rare fields folded so the common ones fit one screen; peach for the chosen period because it already means "selected" on the calendar.

- R-02, R-15, R-16 PASS: no em dashes; buttons say "Add subscription" and "Save changes".
- R-03 PASS: no sideways scroll at 320, 360, 375, 430, 600, 601, 768 and 1280px. Targets are at least 44px (at 320px with the browser's overlay scrollbar).
- R-25 PASS: chosen period 11.93:1 light, 9.76:1 dark; quiet text 7.87:1 light, 7.28:1 dark.
- R-26, R-35 PASS: a logo fills name, category and colour; an empty form is blocked and focuses the name; a bad cancel link opens its closed section and focuses the field; the trial box changes the date label; saving stored every field; Edit opens filled in; Escape closes. No console errors.
- R-32 PASS: native dialog, radios, checkbox and details; focus returns to the button that opened it.
- R-34 PASS: seen in light and dark.
- R-39 PASS: every logo, colour and icon button has a name; every field has a visible label.
- Not checked: a real phone with its keyboard open, a failed save shown in the footer, Firefox and Safari, currencies other than PHP.
- Untouched blocks (outside this edit): N/A.
