const tissue = (() => {
  const cell = 100;
  const columns = 6;
  const rows = 4;
  const silhouettes = {
    train: "M73 218 C48 178 69 117 121 97 C162 78 191 109 222 99 C265 85 263 52 321 53 C359 53 381 77 420 77 C466 78 507 106 520 151 C540 202 508 214 473 223 C438 234 464 275 437 302 C398 349 341 344 304 322 C271 302 250 329 209 337 C155 350 109 318 109 278 C110 245 89 248 73 218 Z M173 140 C192 121 224 126 234 146 C244 165 228 181 197 177 C177 173 157 162 173 140 Z M277 232 C290 211 316 207 328 228 C345 257 319 280 295 270 C275 260 269 247 277 232 Z M390 263 C407 253 422 267 417 280 C410 296 381 296 377 282 C375 274 380 268 390 263 Z",
    test: "M56 169 C71 124 111 130 130 98 C146 67 190 53 222 75 C255 96 254 115 290 104 C340 88 373 49 425 68 C493 90 554 142 532 193 C505 253 458 227 426 250 C399 268 398 314 359 337 C318 361 283 336 253 306 C225 279 187 299 159 317 C118 339 75 309 84 265 C92 230 43 221 56 169 Z M156 155 C186 131 217 127 232 146 C247 173 208 180 194 191 C169 214 129 179 156 155 Z M323 219 C339 188 372 198 371 219 C372 241 361 265 336 262 C317 259 313 240 323 219 Z",
  };

  function randomFrom(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function drawSlide(kind, filter) {
    const canvas = document.createElement("canvas");
    canvas.width = columns * cell;
    canvas.height = rows * cell;
    const ctx = canvas.getContext("2d");
    const shape = new Path2D(silhouettes[kind]);
    const random = randomFrom(kind === "train" ? 719 : 385);
    ctx.fillStyle = filter ? "#eaf0f3" : "#fffaf5";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = filter ? "#c7d4e2" : "#efb7cd";
    ctx.fill(shape, "evenodd");
    ctx.save();
    ctx.clip(shape, "evenodd");

    for (let index = 0; index < 270; index++) {
      const x = random() * canvas.width;
      const y = random() * canvas.height;
      const width = 6 + random() * 29;
      ctx.beginPath();
      ctx.ellipse(x, y, width, width * (0.26 + random() * 0.27), random() * Math.PI, 0, 2 * Math.PI);
      ctx.fillStyle = index % 3 === 0 ? (filter ? "#f3f6fc95" : "#ffe8edaa") : (filter ? "#6a86a928" : "#be629b31");
      ctx.fill();
    }

    for (let index = 0; index < 7600; index++) {
      const x = random() * canvas.width;
      const y = random() * canvas.height;
      const contrast = kind === "train" ? 350 : 265;
      const distance = ((x - contrast) / 105) ** 2 + ((y - 150) / 65) ** 2;
      const local = (Math.sin(x * 0.12 + y * 0.09) + Math.cos(y * 0.14 - x * 0.04)) * 0.10;
      const density = 0.13 + 0.76 * Math.exp(-distance) + local;
      if (random() > density) continue;
      const size = 0.85 + random() * 2.6;
      ctx.beginPath();
      ctx.ellipse(x, y, size, size * 0.58, random() * Math.PI, 0, 2 * Math.PI);
      ctx.fillStyle = ["#693b81bc", "#9a508fa8", "#49295ec9"][index % 3];
      if (filter) {
        ctx.strokeStyle = "#2f547c";
        ctx.lineWidth = 0.8;
        ctx.stroke();
      } else {
        ctx.fill();
      }
    }
    ctx.restore();
    ctx.strokeStyle = filter ? "#547296" : "#b56c9a";
    ctx.lineWidth = 2;
    ctx.stroke(shape);
    return canvas;
  }

  const images = {
    train: drawSlide("train", false),
    test: drawSlide("test", false),
    filter: drawSlide("train", true),
  };

  function paint(container) {
    for (const canvas of container.querySelectorAll("canvas[data-tissue]")) {
      const image = images[canvas.dataset.tissue];
      const ctx = canvas.getContext("2d");
      if (canvas.dataset.col === undefined) {
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        continue;
      }
      ctx.drawImage(image, canvas.dataset.col * cell, canvas.dataset.row * cell, cell, cell, 0, 0, canvas.width, canvas.height);
    }
  }

  return { columns, rows, paint };
})();
