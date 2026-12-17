// Run from the project root with playwright-core, Chrome and ffmpeg.
const { chromium } = require("playwright-core"),
  fs = require("node:fs"),
  { execFileSync } = require("node:child_process");
const out = "site/assets/work/",
  tmp = ".check/render/";
fs.mkdirSync(tmp, { recursive: true });
fs.mkdirSync(out, { recursive: true });
function soundtrack(name, length) {
  const hz = 44100,
    b = Buffer.alloc(2 * hz * length),
    tau = 2 * Math.PI;
  let seed = 211;
  for (let i = 0; i < hz * length; i++) {
    let t = i / hz,
      d = t % 0.5,
      q = t % 0.25,
      k = Math.floor(t * 2),
      n = (seed = (seed * 16807) % 2147483647) / 1073741824 - 1;
    let f = (
      name === "pulse" ? [55, 55, 65.406, 49] : [65.406, 49, 55, 43.654]
    )[Math.floor(k / 4) % 4];
    const note = (r, time) => Math.sin(tau * r * time);
    let kick =
      0.52 *
      Math.sin(tau * (49 * d + 2.6 * (1 - Math.exp(-45 * d)))) *
      Math.exp(-14 * d);
    let perc =
      n * (0.11 * Math.exp(-108 * q) + (k % 2 ? 0.15 * Math.exp(-28 * d) : 0));
    let bass =
      0.26 *
      (note(f, d) + 0.25 * note(2 * f, d)) *
      Math.min(1, d * 14) *
      Math.exp(-5 * d);
    let chime =
      note(f * [8, 12, 16, 19, 12, 16, 24, 16][Math.floor(t * 4) % 8], q) *
      0.12 *
      Math.exp(-14 * q);
    let pad =
      [4, 6, 9].reduce((v, r) => v + note(r * f, t) * 0.048, 0) *
      Math.sin((Math.PI * (t % 2)) / 2);
    b.writeInt16LE(
      32000 *
        Math.tanh(kick + bass + chime + perc + pad) *
        Math.min(1, (length - t) * 5),
      2 * i,
    );
  }
  fs.writeFileSync(tmp + name + ".pcm", b);
}
(async () => {
  let browser = await chromium.launch({ channel: "chrome" });
  try {
    let page = await browser.newPage();
    await page.route("http://localhost/**", (route) => {
      let file = "site" + new URL(route.request().url()).pathname;
      if (file === "site/")
        return route.fulfill({
          contentType: "text/html",
          body: '<link rel="stylesheet" href="/assets/fonts.css"><canvas width="720" height="1280"></canvas>',
        });
      return route.fulfill({ path: file });
    });
    await page.goto("http://localhost/");
    await page.evaluate(async () => {
      let cv = document.querySelector("canvas"),
        x = cv.getContext("2d");
      await Promise.all(
        ["500", "620", "800"].map((w) =>
          document.fonts.load(w + ' 48px "Manrope Variable"', "Минск AI"),
        ),
      );
      await document.fonts.load('italic 700 60px "Playfair Display"', "Аромат");
      let perfume = new Image();
      perfume.src = "/assets/perfume.jpg";
      await perfume.decode();
      const fill = (c, a, b, w, h) => {
        x.fillStyle = c;
        x.fillRect(a, b, w, h);
      };
      const type = (
        s,
        a,
        b,
        size,
        c = "#fff6e8",
        w = 800,
        align = "left",
        max = 650,
      ) => {
        x.font =
          w === "i"
            ? "italic 700 " + size + 'px "Playfair Display"'
            : w + " " + size + 'px "Manrope Variable"';
        x.textAlign = align;
        x.fillStyle = c;
        x.letterSpacing = (size > 45 ? -0.048 * size : 0) + "px";
        x.fillText(s, a, b, max);
      };
      const fade = (a, b, c) => {
        let g = x.createLinearGradient(0, a, 0, b);
        g.addColorStop(0, c);
        g.addColorStop(1, "transparent");
        fill(g, 0, 0, 720, 1280);
      };
      window.draw = (name, frame) => {
        cv.height = name === "aroma" ? 900 : 1280;
        const t = frame / 24;
        if (name === "aroma") {
          const dark = "#2a100d",
            cream = "#fff0d6";
          fill(cream, 0, 0, 720, 900);
          if (!frame || frame === 3) {
            x.drawImage(perfume, 0, -184, 720, 1280);
            fade(900, 510, "#130200");
            fade(0, 200, "#130200dd");
          } else {
            x.save();
            x.beginPath();
            x.rect(0, 105, 720, 355);
            x.clip();
            x.drawImage(
              perfume,
              frame === 1 ? -55 : -430,
              frame === 1 ? -956 : -296,
              1200,
              2133,
            );
            x.restore();
          }
          const col = frame === 0 || frame === 3 ? cream : dark;
          type("ПАРФЮМЕРНАЯ ЛАВКА", 38, 63, 21, col, 620);
          type("0" + (frame + 1) + "   /   04", 680, 63, 21, col, 620, "right");
          if (!frame) {
            type("Как выбрать", 38, 736, 76);
            type("свой аромат", 38, 825, 85, cream, "i");
          }
          if (frame === 1 || frame === 2) {
            type(
              frame === 1 ? "Начни с бумаги" : "Попробуй на коже",
              36,
              570,
              69,
              dark,
              "i",
            );
            const l =
              frame === 1
                ? [
                    "Нанеси разные ароматы на отдельные",
                    "полоски бумаги. Подпиши каждую,",
                    "чтобы потом сравнить впечатления.",
                  ]
                : [
                    "Выбери один аромат и нанеси его",
                    "на запястье. Вернись к нему через час.",
                    "Что изменилось?",
                  ];
            l.forEach((s, i) => type(s, 40, 663 + i * 50, 32, dark, 500));
            fill(dark, 40, 821, 640, 1);
            type("Дальше  →", 680, 865, 22, dark, 620, "right");
          }
          if (frame === 3) {
            type("Найдём твой", 38, 650, 77);
            type("вместе?", 38, 735, 84, cream, "i");
            type("Напиши «Аромат» в директ,", 40, 806, 32, cream, 620);
            type("чтобы записаться на подбор", 40, 851, 32, cream, 620);
          }
        }
        if (name === "reel") {
          const [start, a, b] =
            t < 2
              ? [0, "Сними", "на телефон"]
              : t < 3.5
                ? [2, "Опиши монтаж", "в чате"]
                : t < 5
                  ? [3.5, "Добавь", "титры и ритм"]
                  : [5, "Создай свой", "первый Reels"];
          const f = 1 - Math.pow(Math.max(0, 1 - (t - start) * 4), 3);
          fade(1280, 555, "#180800fa");
          fade(0, 260, "#16060194");
          type("AI", 44, 97, 46);
          fill("#ff591b", 105, 61, 4, 36);
          type("SMM", 124, 97, 46);
          type("В ТОПе", 674, 92, 25, "#fff6e8", 800, "right");
          fill("#ff591b", 46, 829, 100 * f, 7);
          x.globalAlpha = f;
          type(a, 42, 940 + 50 * (1 - f), 88);
          type(b, 42, 1040 + 75 * (1 - f), 91, "#ffb380", "i");
          x.globalAlpha = 1;
          if (t >= 5.35)
            type("8 занятий в Минске   ↗", 46, 1130, 33, "#fff6e8", 620);
          fill("#ff591b", 0, 1268, (720 * t) / 7, 12);
        }
        if (name === "pulse") {
          fill("#14091a", 0, 0, 720, 1280);
          const beat = Math.exp(-9 * (t % 0.5)),
            tau = 2 * Math.PI,
            phase = (t * tau) / 8;
          x.save();
          x.translate(346, 612);
          x.rotate(phase * 0.5 - 0.6);
          x.globalCompositeOperation = "lighter";
          for (let j = 0; j < 145; j++) {
            let u = j / 144,
              angle = u * 3.1 + phase,
              r = 234 + 91 * Math.sin(phase * 2 + u * 5) + beat * 17;
            x.beginPath();
            x.ellipse(
              80 * Math.cos(angle),
              102 * Math.sin(angle * 2),
              r,
              84 + 51 * Math.cos(u * 6 + phase),
              angle,
              0,
              tau,
            );
            x.lineWidth = 1.65;
            x.strokeStyle =
              "rgba(255," +
              Math.floor(25 + u * 115) +
              "," +
              Math.floor(160 - 130 * u) +
              ",.40)";
            x.stroke();
          }
          x.restore();
          type("НОЧЬ ЭЛЕКТРОНИКИ", 40, 76, 23, "#ffd9cf", 620);
          type("МИНСК", 680, 76, 23, "#ffd9cf", 620, "right");
          const row = Math.floor(t / 2),
            ease = 1 - Math.pow(Math.max(0, 1 - (t % 2) * 3), 3);
          x.save();
          x.beginPath();
          x.rect(0, 93, 720, 207);
          x.clip();
          type(
            ["ПУЛЬС", "ЖИВОЙ", "12 / 07", "ПУЛЬС"][row],
            355,
            265 + 202 * (1 - ease),
            172,
            "#fff2dc",
            800,
            "center",
          );
          x.restore();
          type(
            ["12 июля", "звук", "22:00", "12 июля"][row],
            357,
            1100 - 75 * (1 - ease),
            119,
            "#fff2dc",
            "i",
            "center",
          );
          fill("#fda89c", 42, 1150, 636, 1);
          type(
            row === 3 ? "Билеты в профиле  ↗" : "Открытая площадка",
            44,
            1212,
            28,
            "#fff2dc",
            620,
          );
          type(
            row === 2 ? "12 июля" : "22:00",
            675,
            1212,
            28,
            "#fff2dc",
            620,
            "right",
          );
        }
        return cv
          .toDataURL(name === "reel" ? "image/png" : "image/jpeg", 0.965)
          .split(",")[1];
      };
    });
    for (let [name, length] of [
      ["aroma", 0],
      ["reel", 7],
      ["pulse", 8],
    ]) {
      if (process.argv[2] && process.argv[2] !== name) continue;
      for (let i = 0; i < (length * 24 || 4); i++) {
        let pic = await page.evaluate(([n, i]) => window.draw(n, i), [name, i]);
        fs.writeFileSync(
          (length ? tmp : out) + name + i + (name === "reel" ? ".png" : ".jpg"),
          Buffer.from(pic, "base64"),
        );
      }
      if (!length) continue;
      soundtrack(name, length);
      let args = [
        "-loglevel",
        "error",
        "-y",
        "-framerate",
        "24",
        "-i",
        tmp + name + "%d." + (name === "reel" ? "png" : "jpg"),
        "-f",
        "s16le",
        "-ar",
        "44100",
        "-ac",
        "1",
        "-i",
        tmp + name + ".pcm",
      ];
      if (name === "reel") {
        let cuts = [
          [0, 2, 0.69],
          [5, 6.5, 0.54],
          [9, 10.5, 0.54],
          [12, 14, 0.36],
        ];
        let filter = cuts
          .map(
            ([a, b, x], i) =>
              "[2:v]trim=start=" +
              a +
              ":end=" +
              b +
              ",setpts=PTS-STARTPTS,fps=24,crop=606:1080:" +
              (i === 0 ? "1110-285*t" : Math.round(1920 * x - 303)) +
              ":0,scale=720:1280,setsar=1[v" +
              i +
              "]",
          )
          .join(";");
        args.push(
          "-i",
          "site/assets/hero.mp4",
          "-filter_complex",
          filter +
            ";[v0][v1][v2][v3]concat=n=4:v=1:a=0[cut];[cut][0:v]overlay=shortest=1[final]",
          "-map",
          "[final]",
          "-map",
          "1:a",
        );
      }
      if (name === "reel")
        execFileSync("ffmpeg", [
          "-loglevel",
          "error",
          "-y",
          "-i",
          "site/assets/hero.mp4",
          "-vf",
          "fps=24,crop=606:1080:1110-285*t:0,scale=720:1280,setsar=1",
          "-ss",
          "0.65",
          "-frames:v",
          "1",
          "-q:v",
          "2",
          out + "source.jpg",
        ]);
      execFileSync("ffmpeg", [
        ...args,
        "-c:v",
        "libx264",
        "-preset",
        "fast",
        "-crf",
        name === "pulse" ? "23" : "18",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-movflags",
        "+faststart",
        out + name + ".mp4",
      ]);
      execFileSync("ffmpeg", [
        "-loglevel",
        "error",
        "-y",
        "-ss",
        "0.65",
        "-i",
        out + name + ".mp4",
        "-frames:v",
        "1",
        "-q:v",
        "2",
        out + name + ".jpg",
      ]);
      console.log(name, "done");
    }
  } finally {
    await browser.close();
  }
})();
