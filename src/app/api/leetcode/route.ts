import { NextResponse } from "next/server";

const LEETCODE_GRAPHQL = "https://leetcode.com/graphql";
const VERIFIED_USERNAME = "SameerWalikar";
const MIN_YEAR = 2020;

const QUERY = `
  query userProfileCalendar($username: String!, $year: Int) {
    matchedUser(username: $username) {
      userCalendar(year: $year) {
        submissionCalendar
        totalActiveDays
        streak
      }
    }
  }
`;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  // Reject unexpected or duplicate query parameters to prevent cache fragmentation
  for (const key of searchParams.keys()) {
    if (key !== "username" && key !== "year") {
      return NextResponse.json(
        { error: "Unsupported query parameter." },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }
  }
  if (searchParams.getAll("username").length > 1 || searchParams.getAll("year").length > 1) {
    return NextResponse.json(
      { error: "Duplicate query parameters are not allowed." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  // Pin upstream lookup to the portfolio owner's verified LeetCode profile
  const requestedUsername = searchParams.get("username");
  if (requestedUsername !== null && requestedUsername !== VERIFIED_USERNAME) {
    return NextResponse.json(
      { error: "Unsupported username." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const currentYear = new Date().getUTCFullYear();
  const rawYear = searchParams.get("year");
  let year = currentYear;
  if (rawYear !== null) {
    if (!/^\d{4}$/.test(rawYear)) {
      return NextResponse.json(
        { error: "Invalid year format." },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }
    const parsedYear = Number.parseInt(rawYear, 10);
    if (parsedYear < MIN_YEAR || parsedYear > currentYear) {
      return NextResponse.json(
        { error: `Year must be between ${MIN_YEAR} and ${currentYear}.` },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }
    year = parsedYear;
  }

  try {
    const res = await fetch(LEETCODE_GRAPHQL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Referer: "https://leetcode.com",
        Origin: "https://leetcode.com",
        "User-Agent": "Mozilla/5.0 (compatible; portfolio-stats/1.0)",
      },
      body: JSON.stringify({
        query: QUERY,
        variables: { username: VERIFIED_USERNAME, year },
      }),
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "Upstream statistics temporarily unavailable." },
        { status: 502, headers: { "Cache-Control": "no-store" } },
      );
    }

    const json = (await res.json()) as {
      data?: {
        matchedUser?: {
          userCalendar?: {
            submissionCalendar?: unknown;
            totalActiveDays?: unknown;
            streak?: unknown;
          };
        };
      };
    };

    const calendar = json?.data?.matchedUser?.userCalendar;
    if (
      !calendar ||
      typeof calendar.totalActiveDays !== "number" ||
      typeof calendar.streak !== "number"
    ) {
      return NextResponse.json(
        { error: "Statistics unavailable." },
        { status: 502, headers: { "Cache-Control": "no-store" } },
      );
    }

    const rawCal =
      typeof calendar.submissionCalendar === "string"
        ? (JSON.parse(calendar.submissionCalendar) as unknown)
        : calendar.submissionCalendar;

    if (!rawCal || typeof rawCal !== "object" || Array.isArray(rawCal)) {
      return NextResponse.json(
        { error: "Invalid statistics payload." },
        { status: 502, headers: { "Cache-Control": "no-store" } },
      );
    }

    const sanitizedCalendar: Record<string, number> = {};
    for (const [ts, count] of Object.entries(rawCal as Record<string, unknown>)) {
      if (/^\d{9,12}$/.test(ts) && typeof count === "number" && Number.isFinite(count) && count >= 0) {
        sanitizedCalendar[ts] = count;
      }
    }

    return NextResponse.json(
      {
        calendar: sanitizedCalendar,
        totalActiveDays: calendar.totalActiveDays,
        streak: calendar.streak,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      },
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to load statistics." },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
