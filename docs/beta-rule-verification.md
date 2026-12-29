# Issue #52 beta product rules

Local implementation on `codex/issue-52-beta-rules`. [Issue #52](https://github.com/aidenkiefer/fridgequest/issues/52)

| Rule | Implementation | Tester check |
| --- | --- | --- |
| Cooking timers survive navigation | A timer session is keyed by recipe and step and uses absolute deadlines. Running and paused timers survive in-app navigation in the current tab. A running timer can notify off the cooking page when the browser permits it. | Start a timer, leave for Pantry, and return before and after its deadline. Pause, leave, and return again. Try a locked phone and record whether the platform delivers the alert. |
| Expiration follows the cook’s local date | Pantry and recipe views share a local-calendar day calculation. Open recipe views recheck at local midnight, on focus, and when the document becomes visible. | Leave Cook Now and a recipe detail open across midnight in a timezone whose day differs from UTC. The lot should stay eligible on its expiry day and disappear from usable stock the next local day. |
| Scallions and green onions share one catalog identity | In the pantry catalog, either name finds the `scallions` item. The recipe editor displays both names for that same ID. The explicit custom-item workflow remains separate. | Add from the catalog using either search term and confirm that both lots satisfy the same Scallions requirement. Spring Onions remain a separate catalog entry pending a decision about that existing ingredient. |
| Starter recipes can be saved as editable templates | “Save to My Recipes” reuses the cloning transaction for global starters. It makes a private copy with the original credit, ingredient requirements, steps, and timer values. Saving again opens the same copy. | Save a starter from its Pantry Check, save it again, and edit the resulting personal copy. Verify that the original and its source credit are still available. |

Timer sessions use the current tab’s app runtime. Locked-phone alerts are scheduled for the next beta QA run. Tester feedback can also establish expectations for reloads and closing the tab. The starter-template migration was applied to an isolated local Supabase instance for verification. The hosted project and the four Claude branches stayed outside this change.

## Verification

- Node tests cover off-route timer expiry and one completion alert, pause and reset, canonical scallion matching, and the local-date boundary.
- Local pgTAP passed 252 assertions across 11 files, including starter copy permissions, credit, deduplication, editability, and existing friend cloning.
- The timer change and Claude’s current keyboard-focus change for Reset were checked with a clean three-way merge. Each change remains in its own worktree.
- The mobile Chromium smoke test passed for timer navigation, pause and reset, both pantry alias searches, and saving a credited starter twice into the same editable copy.
- All 96 Node tests passed. Lint, type checking, and the production build also passed.
