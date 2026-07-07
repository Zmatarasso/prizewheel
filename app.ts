import "./array-util";
import dotenv from "dotenv";
dotenv.config();
import { App } from "@slack/bolt";
import { prizewheel } from "./prizewheel";
import type { Readable } from "stream";
// @ts-ignore
import GIFEncoder from "gifencoder";

const width = 520;
const height = 500;

const main = (app: App) => {
  app.command("/spin", async (args) => {
    await args.ack();
    const channel_id = args.body.channel_id;

    const { user } = await app.client.users.info({ user: args.body.user_id });
    const name = user?.profile?.display_name || user?.real_name || "someone";
    const image = user?.profile?.image_48;

    const elements: any[] = [
      { type: "mrkdwn", text: `${name} is spinning the prize wheel!` },
    ];
    if (image) {
      elements.unshift({ type: "image", image_url: image, alt_text: name });
    }
    await args.say({
      text: `${name} is spinning the prize wheel!`,
      blocks: [{ type: "context", elements }],
    });

    const now = Date.now();
    const encoder = new GIFEncoder(width, height);
    const rs: Readable = encoder.createReadStream();
    const { winnerText } = await prizewheel(encoder);
    console.log(`spin for ${name}: ${winnerText} (${Date.now() - now}ms)`);
    await app.client.files.uploadV2({
      file_uploads: [{ filename: `pw${now}.gif`, file: rs }],
      channel_id,
    });
    rs.destroy();
  });
};

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  appToken: process.env.SLACK_APP_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  socketMode: true,
});

// log and keep running — rethrowing here becomes an unhandled rejection and kills the process
app.error(async (e) => {
  console.error("bolt error:", e);
});
process.on("unhandledRejection", (e) => {
  console.error("unhandledRejection:", e);
});

main(app);
app
  .start()
  .then(() => console.log("⚡ prizewheel is running"))
  .catch((e) => {
    console.error("failed to start:", e);
    process.exit(1);
  });
