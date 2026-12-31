import { NextResponse } from "next/server";
import { siteConfig } from "@/lib/config/site";
import { getDeploymentMetadata } from "@/lib/env/server";

export const dynamic = "force-dynamic";

export function GET() {
  const deployment = getDeploymentMetadata();

  return NextResponse.json(
    {
      status: "ok",
      service: siteConfig.serviceName,
      environment: deployment.environment,
      ...(deployment.commitSha ? { release: deployment.commitSha } : {}),
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
