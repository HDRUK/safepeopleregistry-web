# Organisation projects list

The Organisation profile's Projects section splits projects into two tabs, each with its own page:

| Tab                    | Path                                       | Shows                                                   |
| ---------------------- | ------------------------------------------ | ------------------------------------------------------- |
| **Projects**           | `/organisation/profile/projects`           | Projects where the Organisation's Users have been added |
| **Sponsored Projects** | `/organisation/profile/projects/sponsored` | Projects the Organisation has been requested to sponsor |

The tabs need the `sponsorship` feature flag. When it is off, the Projects page shows its list without tabs, and the Sponsored Projects page redirects to it.

## How it works

- [`Projects`](../../src/organisms/Projects/Projects.tsx) renders both lists. `currentTab` selects which one to show and request. Only the Organisation pages pass `includeSponsorship`, so the Custodian and User lists have no tabs.
- Search, sort, filters and pagination apply to the list being shown, and reset when switching tab.
- `sponsored` sits next to the `projects/[id]` pages. The rewrite in [`next.config.js`](../../next.config.js) that sends `/projects/{id}` to `/projects/{id}/safe-project` only matches numeric IDs (`:id(\\d+)`). Without that, `/projects/sponsored` would be treated as a project ID and return a 404.
