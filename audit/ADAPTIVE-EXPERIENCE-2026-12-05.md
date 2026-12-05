# Adaptive citizen and professional experience — 5 December 2026

Implemented on flagship/adaptive-experiences-20261205, based on merged main 2edeea12c5bacf8e219e1d0e669a5b5a4426bc79.

- First-time homepage: two illustrated role choices, optional spoken guidance and browse-all escape. Reuses approved artwork and preserves optional GIA video.
- Citizen: six everyday needs, GIA guided entry, additional needs and support plan, simplified menu.
- Professional: task-focused homepage for screening, services, referrals, pathways, contacts and guide; existing workflow functions retained.
- Role preference is tab-session-only. GIA synchronises role. Confirmed experience switch reloads the page to clear in-memory drafts; saved copies and browser history are not erased.
- My Support Plan: four short citizen steps with progressive disclosure and listen controls; professional screening view; shared evidence engine; published emergency contacts available without completing plan.
- Offline shell updated; offline operation not yet browser-tested.
- Existing accessibility and urgent routes preserved; no new account, AI subscription or analytics. Directory blob unchanged.

Commits: 8bbd44d, 50c4561, 1fdd2c1, 5bd7ba5, efc5727, 3784c71, 0dae352, e28025d.

Exact-file checks: 4 JS scripts parsed; 11 static integration/data checks passed; 50/50 existing support-plan matching scenarios passed. These are not new end-to-end browser tests and do not establish real-world literacy/accessibility outcomes.

Earlier main-branch directory evidence, Gia regression, rendered hub and referral document workflows all passed for merge 2edeea12c5bacf8e219e1d0e669a5b5a4426bc79. They precede this adaptive change.

Outstanding: actual browser rendering, role switching with existing forms and GIA, deep links, mobile screen reader, contrast/text enlargement, offline refresh, speech and protected emergency pathways, professional multi-referral integration, real low-literacy usability testing, 100-scenario expanded acceptance suite, Ministry approval and live deployment. Keep main unchanged until validation or explicit merge direction. No claim of perfection, certified accessibility or formal Ministry acceptance.
