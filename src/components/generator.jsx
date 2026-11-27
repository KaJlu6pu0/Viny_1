import { useEffect, useState } from "react";
import SavedPalettes from "./saved.jsx";
import useLocalStorage from "../hooks/Storage.js";
import "./palette_clr.css";

const initialColors = ["#E6B8A2", "#B8C0FF", "#9FC6B3", "#F2D492", "#B8A1D9"];

function createRandomColor() {
  return `#${Math.floor(Math.random() * 0x1000000)
    .toString(16)
    .padStart(6, "0")
    .toUpperCase()}`;
}

function getContrastColor(hex) {
  const channels = hex
    .slice(1)
    .match(/.{2}/g)
    .map((channel) => Number.parseInt(channel, 16) / 255)
    .map((channel) =>
      channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
    );
  const luminance = 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  return luminance > 0.45 ? "#17231D" : "#FFFFFF";
}

export default function ColorPaletteGenerator() {
  const [colors, setColors] = useState(initialColors);
  const [palettes, setPalettes, storageError] = useLocalStorage(
    "color-palette-generator:saved-palettes",
    [],
  );
  const [copiedColor, setCopiedColor] = useState("");
  const [feedback, setFeedback] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    if (!copiedColor) return undefined;
    const timeoutId = window.setTimeout(() => setCopiedColor(""), 1600);
    return () => window.clearTimeout(timeoutId);
  }, [copiedColor]);

  function generatePalette() {
    setColors(Array.from({ length: 5 }, createRandomColor));
    setFeedback("");
    setActionError("");
  }

  async function copyColor(color) {
    try {
      await navigator.clipboard.writeText(color);
      setCopiedColor(color);
      setFeedback(`${color} copied`);
      setActionError("");
    } catch (error) {
      console.error(`Could not copy color "${color}".`, error);
      setActionError("Could not copy the color. Check your browser clipboard permissions.");
      setFeedback("");
    }
  }

  function savePalette() {
    const palette = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      colors: [...colors],
    };
    setPalettes((savedPalettes) => [palette, ...savedPalettes]);
    setFeedback("Palette saved");
    setActionError("");
  }

  function removePalette(paletteId) {
    setPalettes((savedPalettes) =>
      savedPalettes.filter((palette) => palette.id !== paletteId),
    );
  }

  return (
    <main className="page">
      <div className="container">
        <section className="generator" aria-labelledby="generator-heading">
          <div className="generatorHeader">
            <h2 id="generator-heading">Color Generator</h2>
          </div>

          <div className="colorGrid">
            {colors.map((color, index) => (
              <article className="colorCard" key={`${index}-${color}`}>
                <div
                  className="colorBlock"
                  style={{ backgroundColor: color, color: getContrastColor(color) }}
                >
                  <span className="colorIndex">0{index + 1}</span>
                  <span className="colorHex">{color}</span>
                </div>
                <button
                  className="copyButton"
                  type="button"
                  onClick={() => copyColor(color)}
                  aria-label={`Copy HEX code ${color}`}
                >
                  {copiedColor === color ? (
                    <>
                      <svg viewBox="0 0 20 20" aria-hidden="true">
                        <path d="m4 10 4 4 8-8" />
                      </svg>
                      Copied
                    </>
                  ) : (
                    <>
                      <svg viewBox="0 0 20 20" aria-hidden="true">
                        <rect x="7" y="7" width="9" height="10" rx="1.5" />
                        <path d="M13 7V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h2" />
                      </svg>
                      Copy
                    </>
                  )}
                </button>
              </article>
            ))}
          </div>

          <div className="generatorActions">
            <button className="generateButton" type="button" onClick={generatePalette}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M16.5 8A6.7 6.7 0 0 0 4.8 5.2L3.5 6.5M3.5 6.5V3.8m0 2.7h2.7M3.5 12a6.7 6.7 0 0 0 11.7 2.8l1.3-1.3m0 0v2.7m0-2.7h-2.7" />
              </svg>
              Generate
            </button>
            <button className="saveButton" type="button" onClick={savePalette}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M10 3v9m0 0 3-3m-3 3L7 9m-3 5v2a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-2" />
              </svg>
              Save palette
            </button>
          </div>

          {feedback && <p className="successMessage" role="status">{feedback}</p>}
          {(storageError || actionError) && (
            <p className="errorMessage" role="alert">{storageError || actionError}</p>
          )}
        </section>

        <SavedPalettes palettes={palettes} onCopy={copyColor} onRemove={removePalette} />
      </div>
    </main>
  );
}
