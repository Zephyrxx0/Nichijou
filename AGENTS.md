# Agent Rules for Nichijou

## Impeccable Craft Skill Guidelines
When the user invokes the `impeccable` skill (e.g., using `/impeccable craft`) to design or build trial components:
1. **Component Scope**: Only create specific components, do not create or rewrite entire pages unless explicitly specified by the user.
2. **Scrap Page Grid**: Automatically add/render the created trial components and UI elements into a "scrap page" (e.g., `ScrapGrid` or `ComponentPlayground`). This scrap page should display all trial elements arranged in a proper, neat grid layout for easy viewing and interaction.
3. **Dedicated Run Command**: Ensure there is a dedicated `npm run` command (e.g., `npm run dev:scrap` or `npm run playground`) configured in `package.json` to launch this scrap page/UI environment, keeping it separate from the mainline application execution (e.g., `npm run dev`).
