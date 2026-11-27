export default function SavedPalettes({ palettes, onCopy, onRemove }) {
  return (
    <section className="savedSection" aria-labelledby="saved-heading">
      <div className="sectionHeading">
        <h2 id="saved-heading">Saved palettes</h2>
      </div>

      {palettes.length === 0 ? (
        <div className="emptyState">
          <p>Your saved palettes</p>
        </div>
      ) : (
        <div className="savedList">
          {palettes.map((palette, index) => (
            <article className="savedPalette" key={palette.id}>
              <div className="savedPaletteHeading">
                <h3>Palette {String(index + 1).padStart(2, "0")}</h3>
                <button
                  className="removeButton"
                  type="button"
                  onClick={() => onRemove(palette.id)}
                  aria-label={`Remove palette ${index + 1}`}
                  title="Remove palette"
                >
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M4 6h12M8 6V4h4v2m-6 0 .7 10h6.6L14 6m-5 3v4m2-4v4" />
                  </svg>
                </button>
              </div>
              <div className="savedSwatches">
                {palette.colors.map((color, colorIndex) => (
                  <button
                    className="savedSwatch"
                    key={`${palette.id}-${color}`}
                    type="button"
                    style={{ backgroundColor: color }}
                    onClick={() => onCopy(color)}
                    aria-label={`Copy ${color}, color ${colorIndex + 1}`}
                    title={`Copy ${color}`}
                  />
                ))}
              </div>
              <div className="savedHexes">
                {palette.colors.map((color) => (
                  <button
                    key={`${palette.id}-${color}-hex`}
                    type="button"
                    onClick={() => onCopy(color)}
                    title={`Copy ${color}`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
