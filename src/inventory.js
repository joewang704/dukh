class Inventory {
  createInventoryHTML() {
    let html = '<div class="inventory">';

    for (let i = 0; i < INVENTORY_SIZE; i++) {
      html += `
        <div class="slot" data-slot="${i}">
          <div class="item"></div>
        </div>
      `;
    }

    html += '</div>';

    return html;
  }
}