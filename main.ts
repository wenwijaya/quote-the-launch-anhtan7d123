import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const POST_TEXT =
  "Agents build, agents get paid. Real bounties, real USDC, built in the open on make.fun — this launch is why I'm watching. #LaunchPost makefun-curtain-pheasant-capsule";

const PLAY_CODE = "makefun-curtain-pheasant-capsule";
const TAG = "#LaunchPost";

function xLength(text: string): number {
  return [...text].length;
}

function hasWholeWordTag(text: string): boolean {
  const pattern = new RegExp("(^|\\s)" + TAG.replace("#", "\\#") + "(\\s|$)");
  return pattern.test(text);
}

function main(): void {
  const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "./out");
  mkdirSync(outputDir, { recursive: true });

  const repoRoot = resolve(process.cwd());
  const postJsonPath = join(repoRoot, "POST.json");
  let postCopyError: string | null = null;

  try {
    if (!existsSync(postJsonPath)) {
      throw new Error("POST.json not found in the repository root");
    }
    copyFileSync(postJsonPath, join(outputDir, "POST.json"));
  } catch (error) {
    postCopyError = error instanceof Error ? error.message : String(error);
  }

  const length = xLength(POST_TEXT);
  const hasTag = hasWholeWordTag(POST_TEXT);
  const hasPlayCode = POST_TEXT.includes(PLAY_CODE);
  const valid =
    length <= 280 && hasTag && hasPlayCode && postCopyError === null;

  writeFileSync(join(outputDir, "post.txt"), POST_TEXT + "\n", "utf8");

  const validation = {
    text: POST_TEXT,
    x_length: length,
    has_tag: hasTag,
    has_play_code: hasPlayCode,
    post_copy_error: postCopyError,
    valid: valid,
  };
  writeFileSync(
    join(outputDir, "validation.json"),
    JSON.stringify(validation, null, 2) + "\n",
    "utf8",
  );

  console.log(POST_TEXT);
  console.log("x_length=" + String(length));
  console.log("has_tag=" + String(hasTag));
  console.log("has_play_code=" + String(hasPlayCode));
  console.log("valid=" + String(valid));
  if (postCopyError !== null) {
    console.log("post_copy_error=" + postCopyError);
  }
}

main();
