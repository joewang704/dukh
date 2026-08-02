import Phaser from "phaser";
import { Player } from './player.js';
import * as text from "./strings.js";
import * as data from "./data.js";
import * as html from "./html.js";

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

  preload() {
    this.load.image('coin', 'assets/coin.png');
    this.load.image('settings', 'assets/settings.png');
    this.load.image('green', 'assets/green.png');
    this.load.image('forest', 'assets/forest.png');
  }

  create() {
    this.state.gold = 0;
    this.config.diameter = 40;

    // UI elements

    // Background
    this.bg = this.add.image(0, 0, 'forest')
      .setOrigin(0, 0);
    this.bg.setDisplaySize(
      this.config.width,
      this.config.height
    );
    this.bg.setAlpha(0.1);

    // Top right
    this.goldIcon = this.add.sprite(25, 36, 'coin').setScale(0.25)
    this.goldText = this.add.text(45, 20, text.gold(this.state.gold), FONT_STYLE);

    // Top middle
    this.levelText = this.add.text(this.config.width / 2, 20, text.level(this.state.level), FONT_STYLE).setOrigin(0.5, 0);
    this.levelProgressText = this.add.text(this.config.width / 2, 70, text.levelProgress(0, data.calculateLevelTotal(this.state.level)), FONT_STYLE)
      .setOrigin(0.5, 0);
    this.startChallengeBtn = this.add.text(this.config.width / 2, 70, "Start Challenge", FONT_STYLE)
      .setOrigin(0.5, 0).setInteractive({ useHandCursor: true }).on("pointerdown", () => this.startChallenge()).setVisible(false);
    this.timeText = this.add.text(this.config.width / 2, 120, "", FONT_STYLE)
      .setOrigin(0.5, 0).setVisible(false);

    // Top right
    this.settingsIcon = this.add.sprite(this.config.width - 20, 30, 'settings').setScale(0.25).setOrigin(1, 0).setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.toggleSettings());

    // Bottom right
    this.inventoryBtn = this.add.text(this.config.width - 20, this.config.height - 20, "Inventory", FONT_STYLE)
      .setOrigin(1, 1).setInteractive({ useHandCursor: true }).on("pointerdown", () => this.toggleInventory());
    const dmgRange = this.player.calculateDamage();
    this.totalDmgText = this.add.text(this.config.width - 200, this.config.height - 20, text.totalDmg(dmgRange), FONT_STYLE)
      .setOrigin(1, 1);

    this.updateUI();
    this.spawn();
  }

  spawn() {
    // this.target = this.add.circle(
    //   400,
    //   300,
    //   this.config.diameter,
    //   YELLOW
    // );
    this.target = this.add.sprite(
      400,
      300,
      "green"
    ).setScale(this.config.diameter / 100);

    this.target.setInteractive();

    this.target.on("pointerdown", () => {
      this.hitTarget();
    });
  }

  updateUI() {
    const levelTotal = data.calculateLevelTotal(this.state.level);

    if (this.state.levelProgress >= levelTotal) {
      if (this.challenge.inChallenge) {
        this.finishChallenge(true);
      } else {
        this.startChallengeBtn.setVisible(true);
        this.levelProgressText.setVisible(false);
      }
    }

    this.goldText.setText(text.gold(this.state.gold));
    this.levelProgressText.setText(text.levelProgress(Math.min(this.state.levelProgress, levelTotal), levelTotal))
  }

  hitTarget() {
    const damage = this.player.hit();
    this.state.gold += 1;
    this.state.levelProgress += damage;

    this.updateUI();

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

    // this.tweens.add({
    //   targets: this.target,
    //   scale: 1.3,
    //   duration: 50,
    //   yoyo: true
    // });
  }

  startChallenge() {
    this.startChallengeBtn.setVisible(false);
    this.levelProgressText.setVisible(true);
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

  toggleInventory() {
    this.inventoryOpen = !this.inventoryOpen;
    if (this.inventoryOpen) {
      this.inventoryWindow = this.add.dom(100, 100, 'div', 'background: lime; width: 200px;', 'Hello Phaser');
    } else if (this.inventoryWindow) {
      this.inventoryWindow.destroy();
      this.inventoryWindow = null;
    }
  }

  toggleSettings() {
    this.settingsOpen = !this.settingsOpen;
    if (this.settingsOpen) {
      this.backdrop = this.add.dom(0, 0)
        .createFromHTML(`
          <div class="backdrop"></div>
        `);
      this.backdrop.node.addEventListener('click', () => {
        this.closeSettings();
      });
      this.settingsWindow = this.add.dom(this.config.width / 2, this.config.height / 2).createFromHTML(html.settingsWindowHtml)
      const sensitivity = this.settingsWindow.getChildByID("sensitivity");
      const sensitivityValue = this.settingsWindow.getChildByID("sensitivity-value");
      sensitivity.addEventListener("input", () => {
        sensitivityValue.innerText = Number(sensitivity.value).toFixed(1);
      });

      const closeButton = this.settingsWindow.getChildByID("close-button");
      closeButton.addEventListener("click", () => {
        this.closeSettings();
      });
    } else if (this.settingsWindow) {
      this.closeSettings();
    }
  }

  closeSettings() {
    if (this.settingsWindow) {
      this.settingsWindow.destroy();
      this.settingsWindow = null;
    }
    if (this.backdrop) {
      this.backdrop.destroy();
      this.backdrop = null;
    }
    this.settingsOpen = false;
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

// TODO: figure out how to properly wait for font to load
window.addEventListener('load', () => {
  new Phaser.Game(config);
});