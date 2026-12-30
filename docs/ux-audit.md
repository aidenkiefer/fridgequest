# Kitchen UX audit

Scope covers Home, Cooking entry, Pantry and staple setup, Grocery, Friends, Profile and meal history, quests and cosmetics, Help, account entry, and Settings. The Recipe overhaul has its own workstream. The audit used the live signed-out app and signed-in browser sessions on a disposable local Supabase instance.

| Finding | Change |
| --- | --- |
| Account controls lived at the sign-in URL, and the Settings dialog was available only to signed-in cooks. | The header gear opens a dedicated Settings page. Everyone can control sound in their browser. Account, pantry reminders, and privacy have separate sections. Help links to Settings. |
| Sign-in from a task could leave the cook at a generic account screen. | Sign-in and same-browser email confirmation carry a validated destination for Pantry, staple setup, Grocery, Friends, Profile, meal history, the Graveyard, quests, and the shop. |
| Profile put account management and several unrelated destinations in one row above the avatar. | Profile groups the cooking log, quests, and cosmetics under chef activities. Insights sit above the chef editor, and account management is in Settings. |
| Adding a friend could require scrolling through the feed. The friend-code form could also exceed its tablet column. | Friends puts Add a friend and My friend code at the top. The form follows its card width. Settings links directly to the open blocked-cooks panel. |
| The reminder control could imply that expiry push was enabled when only browser notification permission was available. | Settings shows whether pantry reminders can be set up. Help explains that cooking timers keep running during in-app navigation. |

## Follow-up

- Production pantry reminders and beta feedback still need configuration and device checks. See [push rollout](https://github.com/aidenkiefer/fridgequest/issues/14) and [beta feedback](https://github.com/aidenkiefer/fridgequest/issues/55).
- The existing Back-after-Skip behavior and physical-device accessibility QA remain in [the accessibility review](https://github.com/aidenkiefer/fridgequest/pull/109).
