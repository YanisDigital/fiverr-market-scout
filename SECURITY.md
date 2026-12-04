# Security policy

## Reporting a vulnerability

Please report security problems **privately**, not in a public issue.

Use GitHub's private reporting: open the **Security** tab of this repository and choose **Report a vulnerability**. You will get a reply as soon as the maintainer can read it. This is a small hobby project, so there is no guaranteed response time.

Examples of what to report:

- a script reading, storing or printing data that is not a public seller or gig field (for example the logged-in viewer's data on a Fiverr page);
- a script sending data anywhere other than the user's own browser tab;
- a way for text inside a gig, profile or review to make the skill run instructions (prompt injection);
- a way to make the scripts request pages beyond Fiverr gig and search pages;
- secrets or personal data committed to the repository.

## What the skill does and does not do

- The scripts run in the user's own browser tab, fetch only fiverr.com search and gig pages, and keep results in that tab's `sessionStorage`. Nothing is sent to any other server.
- The skill only reads. It does not message sellers, place orders or make payments.
- If Fiverr shows a CAPTCHA or blocks access, the scripts stop and do not try to bypass it.

## Supported versions

Only the latest commit on `main` is supported.
