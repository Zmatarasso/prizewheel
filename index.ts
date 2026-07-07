import "./array-util";
import * as fs from "fs";
// @ts-ignore
import GIFEncoder from "gifencoder";
import { prizewheel } from "./prizewheel";

const width = 520;
const height = 500;
const encoder = new GIFEncoder(width, height);
encoder.createReadStream().pipe(fs.createWriteStream("test.gif"));

console.log("starting");
const start = Date.now();
prizewheel(encoder).then(({ winnerText, duration }) => {
  console.log(
    `winner: ${winnerText} — ${duration.toFixed(1)}s spin rendered in ${
      Date.now() - start
    }ms (test.gif)`
  );
});
