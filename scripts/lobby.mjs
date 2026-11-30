// Build-time HTML keeps the lobby usable without JavaScript. The game HUD and
// build entry points read this same manifest.
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

// A game marked "hidden" in games.json is left out: its page still builds and opens
// from a direct link or QR code, but no menu offers it.
export function renderRoster(games) {
  return games.filter((game) => !game.hidden).map((game, index) => {
    const info = game.lobby || {};
    const art = info.image
      ? `<img src="${escapeHtml(info.image)}" alt="${escapeHtml(info.imageAlt || game.title)}" width="600" height="600" ${index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" />`
      : `<span class="dino-icon" aria-hidden="true">${escapeHtml(game.emoji)}</span>`;
    return `<a class="game-card" href="${escapeHtml(game.path)}" style="--accent:${escapeHtml(game.accentDark)};--tint:${escapeHtml(info.tint || '#e9ecff')}" aria-labelledby="title-${escapeHtml(game.id)}">
      <div class="game-art">${art}</div>
      <div class="game-content">
        <div class="game-meta"><span class="genre">${escapeHtml(info.genre || '')}</span></div>
        <h2 id="title-${escapeHtml(game.id)}">${escapeHtml(game.title)}</h2>
        <p class="description">${escapeHtml(info.description || '')}</p>
        <span class="play">${escapeHtml(info.action || 'בואו נשחק')}<span class="play-arrow" aria-hidden="true">←</span></span>
      </div>
    </a>`;
  }).join('\n');
}
