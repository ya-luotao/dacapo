// Entry for the static site's dedicated external stylesheet (`assets/site-<hash>.css`):
// bundles the shared fonts, design tokens, base/content styles and static-site additions,
// leaving app-only session styles (heatmap, metronome, sidebar, score UX, print) out.
import '../ui/fonts/fonts.css';
import '../ui/styles/tokens.css';
import '../ui/styles/base.css';
import '../ui/styles/content.css';
import './site.css';
