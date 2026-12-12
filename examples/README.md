# Examples

| File | Shows |
|---|---|
| [custom-template.json](custom-template.json) | A template in JSON: `sections` with `component`/`props`, data binding, a repeater, a conditional section, SEO with placeholders |
| [custom-theme.json](custom-theme.json) | A theme that `extends` the dark theme and overrides a few tokens |
| [custom-widget.jsx](custom-widget.jsx) | A widget with content and style controls, responsive CSS mapping, validation, nesting rules and inline editing |
| [render-page.jsx](render-page.jsx) | Registering all three and rendering with `TemplateEngine.render` / `renderToHTML` |

To try them inside the builder, import `registerCountdown`, the theme and the template in
`src/main.jsx` after `setupEngine()`. They are exercised by `tests/integration/examples.test.jsx`.
