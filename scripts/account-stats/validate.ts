import * as path from "@std/path";
import { z } from "zod";

// Schema for a single entry in the 'daily' array.
// It validates the structure of daily statistics for an Instagram account.
const dailyStatSchema = z.object({
  date: z.iso
    .datetime()
    .describe("The date of the daily statistic in ISO 8601 format."),
  followers: z
    .string()
    .transform(Number)
    .describe(
      "The total number of followers for that day. Transformed from string to number."
    ),
  following: z
    .number()
    .int()
    .describe("The number of accounts the user is following."),
  media_count: z
    .number()
    .int()
    .describe("The total number of media items (posts, reels, etc.)."),
  engagement_rate: z.number().describe("The engagement rate for that day."),
});

// Schema for the monthly data points, which consist of a timestamp and a numeric value.
// This is a reusable schema for various monthly metrics.
const monthlyValueSchema = z.object({
  groupId: z
    .string()
    .describe(
      "Identifier for the data group, e.g., 'followers' or 'media_count'."
    ),
  value: z
    .tuple([z.number(), z.number()])
    .describe(
      "A tuple containing a Unix timestamp (milliseconds) and the corresponding value."
    ),
});

// Schema for the 'monthly' section of the data.
// It's broken down into 'gained', 'total', and 'averages'.
const monthlySchema = z.object({
  gained: z
    .object({
      followers: z
        .array(monthlyValueSchema)
        .describe("Monthly number of followers gained."),
      media_count: z
        .array(monthlyValueSchema)
        .describe("Monthly number of new media items uploaded."),
    })
    .describe("Statistics on what has been gained monthly."),
  total: z
    .object({
      followers: z
        .array(monthlyValueSchema)
        .describe("Total number of followers at the end of each month."),
      media_count: z
        .array(monthlyValueSchema)
        .describe("Total number of media items at the end of each month."),
    })
    .describe("Total statistics at the end of each month."),
  averages: z
    .object({
      followers: z
        .array(monthlyValueSchema)
        .describe("Average daily follower gain for each month."),
      media_count: z
        .array(monthlyValueSchema)
        .describe("Average daily media upload count for each month."),
    })
    .describe("Average daily gains for each month."),
});

// The main schema for the entire Instagram data file.
// This combines the daily and monthly schemas to validate the complete JSON structure.
const instagramDataSchema = z.object({
  daily: z
    .array(dailyStatSchema)
    .describe("An array of daily statistics for the last 30 days."),
  monthly: monthlySchema.describe(
    "An object containing monthly aggregated statistics."
  ),
});

const dataFolder = path.join(Deno.cwd(), "account-stats");
const files = Array.from(Deno.readDirSync(dataFolder));

const results = new Map<string, { success: boolean; error?: z.ZodError }>(
  files.map((file) => [file.name, { success: false }])
);

for (const file of files) {
  const data = Deno.readTextFileSync(path.join(dataFolder, file.name));
  const result = instagramDataSchema.safeParse(JSON.parse(data));
  results.set(file.name, {
    success: result.success,
    error: result.success ? undefined : result.error,
  });
  if (!result.success) {
    console.error(`Validation failed for ${file.name}:`);
    console.error(result.error);
  }
}

console.log("Validation Summary:");
for (const [filename, { success, error }] of results) {
  console.log(
    `${filename}: ${success ? "Success" : `Failed: ${error?.message}`}`
  );
}
