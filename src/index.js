import Phaser from "phaser";
import { Player } from './player.js';
import * as text from "./strings.js";
import * as data from "./data.js";

// const WIDTH = 1080;
const WIDTH = 1480;
const HEIGHT = 720;
const GREEN = 0x5CE65C;
const RED = 0xFA5053;
const BLUE = 0x4682B4;
const YELLOW = 0xFFFFC5;

const FONT_STYLE = {
  fontFamily: "Maplestory",
  fill: "#ffffff",
  fontSize: "32px",
}

class AimGame extends Phaser.Scene {
  constructor() {
    super("AimGame");
    // TODO: initialize from save state using SaveManager
    this.player = new Player({});
    this.state = {
      gold: 0,
      level: 1,
      levelProgress: 0,
    };
    this.challenge = {};
    this.config = {
      width: WIDTH,
      height: HEIGHT,
    };
  }

  create() {
    this.state.gold = 0;
    this.config.diameter = 40;

    this.goldText = this.add.text(20, 20, text.gold(this.state.gold), FONT_STYLE);
    this.levelText = this.add.text(this.config.width / 2, 20, text.level(this.state.level), FONT_STYLE).setOrigin(0.5, 0);
    this.levelProgressText = this.add.text(this.config.width / 2, 70, text.levelProgress(0, data.calculateLevelTotal(this.state.level)), FONT_STYLE)
      .setOrigin(0.5, 0);
    this.startChallengeBtn = this.add.text(this.config.width / 2, 120, "Start Challenge", FONT_STYLE)
      .setOrigin(0.5, 0).setInteractive().on("pointerdown", () => this.startChallenge()).setVisible(false);
    this.timeText = this.add.text(this.config.width / 2, 120, "", FONT_STYLE)
      .setOrigin(0.5, 0).setVisible(false);
    this.inventoryBtn = this.add.text(this.config.width - 20, this.config.height - 20, "Inventory", FONT_STYLE)
      .setOrigin(1, 1).setInteractive().on("pointerdown", () => this.openInventory());
    const dmgRange = this.player.calculateDamage();
    this.totalDmgText = this.add.text(this.config.width - 200, this.config.height - 20, text.totalDmg(dmgRange), FONT_STYLE)
      .setOrigin(1, 1);

    this.spawn();
  }

  spawn() {
    this.target = this.add.circle(
      400,
      300,
      this.config.diameter,
      YELLOW
    );

    this.target.setInteractive();

    this.target.on("pointerdown", () => {
      this.hitTarget();
    });
  }
  
  hitTarget() {
    const damage = this.player.hit();
    this.state.gold += 1;
    this.state.levelProgress += damage;

    const levelTotal = data.calculateLevelTotal(this.state.level);

    if (this.state.levelProgress >= levelTotal) {
      if (this.challenge.inChallenge) {
        this.finishChallenge(true);
      } else {
        this.startChallengeBtn.setVisible(true);
      }
    }

    this.goldText.setText(text.gold(this.state.gold));
    this.levelProgressText.setText(text.levelProgress(Math.min(this.state.levelProgress, levelTotal), levelTotal))

    const damageText = this.add.text(this.levelProgressText.x + 200, this.levelProgressText.y, `+${damage}`, {
      fontSize: "32px",
      fill: "#ffffff",
    });
    this.tweens.add({
      targets: damageText,
      alpha: 0,
      duration: 800,
      ease: 'Power2',
      onComplete: () => {
          damageText.destroy();
      }
    });

    this.target.x = Phaser.Math.Between(this.config.diameter, WIDTH - this.config.diameter);
    this.target.y = Phaser.Math.Between(this.config.diameter + 50, HEIGHT - this.config.diameter);

    this.tweens.add({
      targets: this.target,
      scale: 1.3,
      duration: 50,
      yoyo: true
    });
  }

  startChallenge() {
    this.startChallengeBtn.setVisible(false);
    this.challenge.inChallenge = true;
    this.challenge.totalTime = 20;
    this.state.levelProgress = 0;
    this.challenge.timer = this.time.addEvent({
      delay: 1000,
      callback: this.updateTimer,
      callbackScope: this,
      loop: true
    });
    this.timeText.setText(this.challenge.totalTime);
    this.timeText.setVisible(true);
    const levelTotal = data.calculateLevelTotal(this.state.level);
    this.levelProgressText.setText(text.levelProgress(0, levelTotal));
  }

  finishChallenge(win) {
    this.challenge.timer.remove();
    this.challenge.inChallenge = false;
    this.timeText.destroy();
    console.log("WIN? " + win);
    if (win) {
      this.state.level += 1;
      this.levelText.setText(text.level(this.state.level));
      const levelTotal = data.calculateLevelTotal(this.state.level);
      this.levelProgressText.setText(text.levelProgress(Math.min(this.state.levelProgress, levelTotal), levelTotal))
      this.state.levelProgress = 0;
    } else {
      this.state.levelProgress = data.calculateLevelTotal(this.state.level);
    }
  }

  updateTimer() {
    this.challenge.totalTime--;
    if (this.challenge.totalTime < 0) this.challenge.totalTime = 0;
    
    this.timeText.setText(`${this.challenge.totalTime.toString().padStart(2, '0')}`);
    
    if (this.challenge.totalTime === 0) {
      this.finishChallenge(false);
    }
  }

  openInventory() {
    this.inventoryOpen = true;
    this.add.dom(100, 100, 'div', 'background: lime; width: 200px;', 'Hello Phaser');
  }
}

const config = {
  type: Phaser.AUTO,
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: "#202020",
  parent: 'body',
  dom: {
    createContainer: true,
  },
  scene: AimGame
};

// new Phaser.Game(config);
window.addEventListener('load', () => {
  new Phaser.Game(config);
});