import Phaser from "phaser";

export class Player {
    constructor(playerState) {
        this.state = playerState;
    }

    calculateDamage() {
        const min = 1;
        const max = 2;
        return [min, max];
    }

    hit() {
        const [min, max] = this.calculateDamage();
        return Phaser.Math.Between(min, max);
    }
}