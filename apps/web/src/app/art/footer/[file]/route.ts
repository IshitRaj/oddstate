import { footerSvg } from "@/components/footer/footer-pixel-field";

export const dynamic = "force-static";

export function generateStaticParams() {
  return [{ file: "desktop.svg" }, { file: "mobile.svg" }];
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  return new Response(footerSvg(file === "mobile.svg"), {
    headers: { "Content-Type": "image/svg+xml" },
  });
}
