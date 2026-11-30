# Quality gates and acceptance tests

## Required after EVERY phase
1. Install/build using repository-supported commands.
2. Typecheck, lint and format check.
3. Execute relevant unit/integration tests.
4. Manually or automatically smoke-test changed routes and interactive controls.
5. Check console/server errors, uncaught exceptions, broken links and accessibility regressions.
6. Fix newly introduced blocking errors and relevant warnings before marking complete.
7. Record commands, date, environment, results, failures and fixes in `docs/test-results.md`.
8. Commit only reviewed phase changes; do not merge main.

## End-to-end scenarios
- Desktop and mobile: header, navigation, menu open/close, keyboard Escape, active links.
- All published pages load without 404/500 and show correct title/meta.
- Empty games/news content does not render fabricated cards or broken sections.
- Content draft filtering and slug validation.
- Search only appears when it returns correct results.
- No dead CTA or fake contact submission.
- Images retain aspect ratio and accessible alt text.
- Keyboard-only and screen-reader-friendly navigation.
- Reduced-motion preference honored.
- Responsive checks at 360, 768, 1024 and 1440 CSS px.
- Production build and preview work.
- Lighthouse/accessibility audit findings documented and high-severity issues fixed.

## Completion status
`COMPLETE`: requirements implemented, verified, documented. `BLOCKED`: external input/SDK/credential missing or check fails. `PARTIAL`: explicitly approved reduced scope; never imply full completion.

## Do not hide failures
Never disable checks, blanket-ignore TypeScript errors, suppress console warnings, or remove tests just to pass a gate. Differentiate pre-existing failures from regressions and record both.
