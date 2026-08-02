class WebSaveManager {
    save() {
        if (!this.data) {
            console.error("No data to save!");
        }
        localStorage.setItem("saveData", this.data);
    }

    fetch() {
        return localStorage.getItem("saveData");
    }
}