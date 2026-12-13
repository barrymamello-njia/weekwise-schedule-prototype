# Weekwise

A student-built prototype that makes choosing a college schedule more visual. Select a major, choose a semester of courses, and compare different ways the same courses could fit into a week.

[Try the live demo](https://barrymamello-njia.github.io/weekwise-schedule-prototype/) · [Privacy and security](SECURITY.md)

## What you can try

- Start with the animated Weekwise welcome, then choose major, degree, campus, and term on separate focused pages. The original cream/green palette, serif headings, and card styling stay consistent. Gentle blur dissolves respect reduced-motion settings, and browser Back preserves choices.
- Choose a fictional Summer or Fall 2027 term, then build one shortlist across major foundations and core areas, including arts, writing, math, science, and languages.
- Compare Early finish, Slow mornings, and Friday free calendars built from fixed fictional sections. Only complete options with open seats, sample eligibility, linked labs, and sufficient campus-transfer time are shown.
- Choose Rose Hill or Lincoln Center early in setup. Active first-year sections are in person on that campus; online classes and format choices are unavailable. Inspect invented instructors, feedback, seats/waitlists, attributes, and meeting details, or lock a section without repeating the course search.
- A red sidebar notice shows credits still needed for the 12-credit planning minimum. It disappears at 12+ credits and returns when removing courses takes the selection below that threshold. Exploring with fewer credits remains possible.
- Conflicting section choices are disabled before selection and name the class/time they clash with. A one-click time lock keeps a class fixed; courses with no section that fits around locked classes become unavailable until a time is freed. Linked labs and campus transfers count too.
- Save exact section sets as independent Plan A/B/C snapshots. Reopen, add sample advisor questions, and download or print an advisor copy with the saved registration details.
- Optionally remember choices in your browser, or clear the demo data.

## Run it yourself

Download this repository and open `index.html` in a modern browser. No installation, account, API key, or server is needed. All styling and application logic are inside this one file.

## Privacy by default

Choices last for the current visit unless you turn on **Remember my demo choices on this browser**. The application does not send course selections or advisor notes to a server. Use sample information only, particularly on shared computers. Downloaded and printed copies include any advisor notes you enter.

The hosting provider may process technical access logs. Public repository code and GitHub profile information are visible to others.

## Prototype limits

This is an independent student project, not affiliated with or endorsed by Fordham University. All interactive academic and section data is fictional: course eligibility, requirement labels, credits, term dates, instructors, ratings, seats, identifiers, and meeting times. Familiar course titles and historical catalogue links provide context, not verified current offerings. DEMO references cannot be used to register. Credit caps, the 12-credit target, and the 60-minute campus-transfer buffer are demonstration rules, not verified Fordham policies.

The example profile is a first-year undergraduate with writing/math placement met and no previous psychology/statistics credit. It does not read DegreeWorks. Active plans use in-person sections on the chosen campus. Online, asynchronous, hybrid, and split-session summer options are outside this version. Historical saved online/mixed-campus copies remain available for reference and export; opening them generates new in-person options for review before updating. Generation is a bounded search, not every possible schedule or a guarantee of registration. The app cannot reserve seats, obtain advisor approval, or submit registrations.

Existing saved plans from the older demo remain available as legacy snapshots. Opening one carries its course choices into the revised section system for review; updating it explicitly replaces the legacy version. New saved plans retain exact sections and term.

## Editing and checks

After changing the inline JavaScript in `index.html`, run:

```sh
python3 refresh-policy.py
node check.cjs
```

The first command updates the script hash in the browser security policy. Without that update, browsers block a modified script. Checks cover startup/privacy and section combinations across four degree paths and two terms, eligibility, conflicts, travel, preferences, lock recovery, exact saved sections, legacy plans, and export metadata. They use DOM test doubles; they are not a full browser test or penetration test.

## GitHub Pages

In repository **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/(root)**, and save. The `.nojekyll` marker serves the static files without Jekyll processing. Use the HTTPS demo link once GitHub reports the deployment is ready.

## Feedback

Try it with sample courses and share usability feedback through this repository. Keep personal academic information, advisor communications, credentials, and student IDs out of issues and pull requests.
