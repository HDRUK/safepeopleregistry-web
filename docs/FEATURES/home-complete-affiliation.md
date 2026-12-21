# Complete your affiliation (user home page)

When any of a user's affiliations still needs something from them, the **Add your affiliations** action moves from Completed Actions back to the to-do list on their home page. While it's there it reads **Complete your affiliation**.

An affiliation needs something from the user when it is:

- **missing details** (`affiliation_info_required`). Only the backend creates these, for example from an invite or an ORCID import, because the form won't save without every required field. They are shown first, since only the form can fix them. The **Complete affiliation** button opens that affiliation's edit form on the Affiliations page.
- **waiting on email verification** (`affiliation_email_verify`). This is how an affiliation the user adds as their current employer starts out. The description asks them to verify their professional email address. The **Verify email** button goes to the Affiliations page without opening a form: every field is already filled in, and the page's warning has the **Resend verification email** button.

Affiliations waiting on the Organisation (`affiliation_pending`) don't count: the user has nothing to do.

## Why it doesn't use the action log

The home page's to-do list comes from the API's action log. The API marks `affiliations_complete` as complete as soon as **any** of the user's affiliations is complete (`AffiliationCompletionManager::updateActionLog` in the API). Every user completes an affiliation when they sign up, so the action stays complete, and an affiliation added later that needs completing never brings it back to the to-do list.

The frontend can't fix this by setting the action log back to incomplete (`PUT /action_log/{id}?incomplete`): the API recalculates it whenever any affiliation changes, which overwrites the frontend's value. So the home page works out from the user's affiliations whether to move the action back.

If the API changes `affiliations_complete` to mean "every affiliation is complete", the action log will move the action back itself. The frontend's override can then go, though `useCompleteAffiliationAction` would still need to supply the link to the specific affiliation.

## How it works

- [`useIncompleteAffiliations`](../../src/services/affiliations/useIncompleteAffiliations.ts) fetches all of the user's affiliations and picks out those missing details and those waiting on email verification. The warnings at the top of the Affiliations page use the same hook, so the two always agree.
- [`useCompleteAffiliationAction`](../../src/app/%5Blocale%5D/%28logged-in%29/user/profile/components/Home/useCompleteAffiliationAction.tsx), next to `Home`, builds the to-do item from the first affiliation that needs something and passes it to `ActionLogs` as the content for `affiliations_complete`. When more need the same, the description says how many. The description reuses the Affiliations page warnings' copy.
- [`ActionLogs`](../../src/organisms/ActionLogs/ActionLogs.tsx) takes `reopenedActions`, keyed by action name. A reopened action is listed as to-do with the content given, even when the action log has it complete, and is left out of Completed Actions.
- For missing details, the button links to `/user/profile/affiliations?completeAffiliation={id}` (`COMPLETE_AFFILIATION_PARAM` in [`consts/user.ts`](../../src/consts/user.ts)). For email verification, it links to `/user/profile/affiliations`.
- [`AffiliationsPage`](../../src/app/%5Blocale%5D/%28logged-in%29/user/profile/components/AffiliationsPage/AffiliationsPage.tsx) opens that affiliation's edit form once it has loaded, then removes the parameter from the address bar so a refresh doesn't open the form again. If the affiliation no longer needs anything, it opens nothing.
