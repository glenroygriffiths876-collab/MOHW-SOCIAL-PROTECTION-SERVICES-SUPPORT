# Gia routing and disclosure checks

The 28 November 2026 scenario suite submits synthetic questions to the same handler used by the browser form and captures the rendered text. Each scenario starts a fresh case. The JSON includes the input, expected route, actual selection, three highest-ranked candidates, parish, response and result. The 113 cases consist of 80 named-service requests across four intents and 14 parishes, 22 needs expressed without naming the relevant programme, eight urgent disclosures and three multi-need requests. Passing denotes the specified routing assertion. It does not certify eligibility, actual service availability, agency phone operation or general conversational accuracy.

An initial execution passed 94 of 113. The 19 failures comprised four missed JADEP direct lookups, four NCDA Drug Counselling requests overridden by the parent agency alias, eight NIS benefit requests overridden by the NIS alias and three enquiries where Hanover in a facility name overrode the user's requested parish. Giving full catalogue names precedence and distinguishing an explicit destination parish corrected all 19 in the next run. The pre-existing smoke harness also stopped at its first render due to an incomplete DOM mock. Its updated checks cover referral consent, maps, changing services, private follow-ups, document barriers and parish uncertainty.

A synthetic request to the Universal Gia social-protection staging route from the shell returned HTTP 403. End-to-end availability of that remote ranking service remains unconfirmed. Its optional client integration transmits only broad need categories and public candidate names with an empty history. It accepts a complete permutation of candidate positions and applies it only to similarly scored alternatives. Free-form replies are discarded. When unavailable, the results already displayed remain usable. Dictation uses a separately activated browser-provided speech service.

Run from the repository root with Node:

    node tests/gia-scenarios.cjs --report
    node tests/gia-smoke.js

The browser and accessibility reports cover interaction with the live DOM. This suite uses an isolated JS runtime and does not place calls or send referrals.
