# Private stakeholder review — deployment and security gate

This first implementation is separate from public service discovery. No stakeholder data, credentials, invitations or exports belong in this public Git repository. Do not publish the API or invite Ministry reviewers until hosting/data-governance approval and the acceptance tests below are complete.

## Provisioning (authorised Cloudflare administrator only)

1. Create a dedicated D1 database in the approved Cloudflare account. Apply schema.sql to it. Keep campaign active=0.
2. Create a Worker from worker.mjs; bind the D1 database as REVIEW_DB and set REVIEW_ORIGIN to https://socialsupport.beginningconcepts.org. Disable public workers.dev/preview routes. Configure only the same-origin route socialsupport.beginningconcepts.org/review-api/* and explicitly bypass caching for that route and /review.html. Confirm DNS is proxied and that the route is compatible with the current static host. Review plan usage and approved data location/retention first.
3. Bootstrap the first administrator offline using a cryptographically random 32-byte invitation code (64 lowercase hexadecimal characters); insert only its SHA-256 hex hash into D1. For example generate code and hash locally with a trusted tool, without logging either or putting either in Git. Execute parameterised SQL to insert reviewers(id,name,organisation,role) with an independently generated UUID, role admin; insert invitations(hash,reviewer_id,expires) with the hash, UUID and Unix expiry (seconds). Securely deliver the plaintext to the designated administrator only. Each person's code is reusable until revoked or replaced; reviewer codes are disabled on campaign closure. Admin session duration is eight hours; use a second independently invited admin for account recovery. Reissue revokes old invitations and sessions. This is bearer-code authentication, not email verification or MFA; obtain approval before using it for real stakeholder identities.
4. Deploy the branch frontend and updated service worker together before enabling the API. Confirm old service workers cannot make review requests. Everyone receives the existing hub URL https://socialsupport.beginningconcepts.org/. While the campaign is open, a temporary Stakeholder Review entry appears after the header. It opens the internal /review.html portal; do not distribute a second URL to stakeholders. The reviewer signs in using a privately delivered invitation code, then selects Review the live hub, which returns to the same original URL. The contextual button opens the form with the current page preselected. Public availability returns only {active:boolean}; no comments or identities. When the campaign ends, the entry disappears on refresh/focus and within 30 seconds in an active visible hub tab. Admins retain private access to /review.html for archive and controlled reopening, even after the public entry is gone. Closing invalidates all reviewer sessions and unused reviewer invitations. Issue fresh codes for any future campaign. The reviewer may choose a different subsection manually. The admin can close submissions instantly; closing is enforced by the database insert condition.
5. Configure appropriate platform rate limits on login and mutation endpoints, monitoring without recording secrets/comments, backups, restore test, retention/deletion, approved administrator access, and incident response. Do not use real patient information. Never put stakeholder comments, identities or exports in GitHub issues; only sanitised implementation references may be stored there.
6. Validate with synthetic accounts and comments. Do not invite real stakeholders before approval. Remove test records through authorised database administration before opening the campaign.

## Acceptance tests (not yet executed against a deployed service)

- Public browsing: closed or unavailable campaign shows no review button. Open campaign shows the single sign-in entry on the existing hub URL, but no contextual submission control until authenticated. Unauthenticated availability response contains only active; no feedback or identity. Test offline, backend outage, closure with open tabs, refresh/focus and 30-second refresh. After closure, old reviewer codes/sessions fail and administrator archive remains available.
- Unauthenticated GET feedback, audit, reviewers and POST feedback, campaign, update, invite: rejected. Cross-origin writes: rejected. Cache headers: no-store/private. Old service worker: private calls blocked; current worker never caches review API or review portal. Test browser back, offline, sign out and account switching.
- Campaign defaults closed; reviewer login and new feedback are rejected. Admin can view the register and toggle campaign. Verify shutdown while an existing reviewer has an open form; attempted submission must fail.
- Individual access codes have no automatic expiry and support repeated sign-in; revoked users cannot sign in or access private endpoints; reissue invalidates previous sessions. Admin and reviewer permissions tested separately.
- Submit addition, removal, adjustment and correction for each section. Confirm reference, persistent storage, own-record isolation, search/filter, assignment, response, PR reference, Ready for verification, verification/reopen and export. Test simultaneous submissions and close/submit race. Check text is rendered as text, not HTML; CSV formula injection protection.
- Validate keyboard navigation, screen reader announcements, zoom, high contrast, mobile layouts, and all existing public hub functions. Conduct security/privacy review before launch.

## Current scope and limitations

Implemented source: campaign switch, invitation-only accounts, own feedback, contextual section preselection, admin register, assignment/status/response/PR references, verification, account revoke/reissue, CSV export, basic audit records. CSV opens in Excel or can be imported to an approved private Google Sheet. No automatic Google Docs/Sheets sync, Word/PDF generation, attachment upload, email notifications, formal Ministry contractual sign-off, automated GitHub issue creation, independent security audit or accessibility conformance claim. The initial version uses a single campaign, simple roles, and a limited section taxonomy; the data version is supplied by the client and not a signed release attestation. Status changes are admin-managed, not a formal approval state machine. No real production deployment, database creation or live acceptance tests have been performed.

Production acceptance requires Ministry-approved access and hosting, tested recovery and security controls. Keep the feature off until those gates are met.

## Single-link sharing instructions

Share only https://socialsupport.beginningconcepts.org/ with stakeholders, plus their individual codes delivered privately. The first administrator uses the internal review page to activate the campaign. At official launch choose End development review, export the authorised register if needed, and verify the shared hub has no consultation controls. The administrative route remains private for records; it is not a public feedback feature.

## Prepared provisioning shortcut (requires authorised Cloudflare login)

The new `wrangler.example.json` restricts the Worker to the existing host's `/review-api/*` route. The public origin stays unchanged. Do not create a Worker Custom Domain for the entire hub. Confirm the domain already uses a suitable proxied DNS record and the route does not conflict with an existing Worker. Create a dedicated D1 database only after the Ministry's data governance approval and verification of the account's plan/limits.

On an authorised administrator's computer with Node.js 22+ and Git:

```sh
git clone -b feature/private-stakeholder-review https://github.com/glenroygriffiths876-collab/MOHW-SOCIAL-PROTECTION-SERVICES-SUPPORT.git
cd MOHW-SOCIAL-PROTECTION-SERVICES-SUPPORT/stakeholder-review
npm install --no-save --no-package-lock wrangler
npx wrangler login
node provision.mjs YOUR_DEDICATED_D1_DATABASE_UUID
````

The helper applies the schema, refuses to bootstrap an administrator if the reviewer table is not empty, generates a reusable administrator code on the local computer, deploys the scoped route, and checks the closed campaign and unauthenticated endpoints. Keep the terminal private and save the generated code securely. Do not run this helper in a public or shared CI log. No secrets are committed. It never opens the campaign or merges the frontend PR. If interrupted after bootstrap, do not rerun against an existing populated database; copy the example config locally, supply the same database ID and approved account ID, and run `npx wrangler deploy --config <local-config>` after checking the existing database and route. The helper has not been executed against the live account. Complete the security/browser acceptance checklist before activating the campaign.
