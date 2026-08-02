export const settingsWindowHtml = `
  <div class="settings-panel">
    <div id="close-button">x</div>
    <h2>SETTINGS</h2>

    <div class="setting-row">
        <label for="resolution">Display Size</label>

        <select id="resolution">
            <option value="1480x720">1480 x 720</option>
            <option value="1080x960">1080 x 960</option>
            <option value="1920x1080">1920 x 1080</option>
        </select>
    </div>


    <div class="setting-row">
        <label for="sensitivity">Aim Sensitivity</label>

        <div class="slider-container">
            <input 
                id="sensitivity"
                type="range"
                min="0.1"
                max="2"
                step="0.1"
                value="1"
            />

            <span id="sensitivity-value">1.0</span>
        </div>
    </div>

    <button>APPLY</button>
</div>
`;