import { ReceiptIndianRupeeIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, LiquidMetalButton } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { inr, inrShort, pct } from "../lib/format";
import { alt, tr, type Lang } from "../lib/i18n";
import { useSnapshot } from "../lib/snapshot";

/**
 * The first screen. Everything here is a shadcn component — Badge for the
 * eyebrow, Button for the two calls to action, Card for the figures, and a
 * Progress bar for the share of the claim that was rescued. The bar is
 * labelled, and the same numbers are written out beside it, so nothing is
 * carried by the width of a coloured line.
 */
export function Hero({ lang }: { lang: Lang }) {
  const snapshot = useSnapshot();
  const { totals, counts } = snapshot;
  const rescuedShare = totals.total ? Math.round((totals.rescued / totals.total) * 100) : 0;
  const english = alt("hero_title", lang);

  return (
    <section id="top" className="border-border relative scroll-mt-16 border-b">
      <div className="shell py-8 md:py-12">
        <div className="text-muted-foreground flex items-center gap-1.5 text-[0.8rem] font-medium tracking-wide">
          <ReceiptIndianRupeeIcon className="text-primary size-4" aria-hidden="true" />
          <span>{tr("hero_eyebrow", lang)}</span>
        </div>

        <h1 className="mt-4 max-w-3xl text-[1.85rem] leading-[1.18] font-semibold md:text-[2.65rem]">
          {tr("hero_title", lang)}
        </h1>
        {english && (
          <p className="text-muted-foreground mt-1.5 text-[1rem]" lang="en">
            {english}
          </p>
        )}

        <p className="prose-note text-muted-foreground mt-4 text-[0.98rem] leading-relaxed">{tr("hero_sub", lang)}</p>
        <p className="prose-note text-muted-foreground mt-2 text-[0.92rem] leading-relaxed">{tr("hero_body", lang)}</p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <LiquidMetalButton
            label={tr("cta_start", lang)}
            href="#get-started"
            size="lg"
          />
          <Button
            asChild
            variant="outline"
            size="lg"
            className="min-h-11 w-full sm:w-auto"
          >
            <a href="#numbers">{tr("cta_numbers", lang)}</a>
          </Button>
          <span className="text-muted-foreground text-[0.85rem] sm:ms-1 sm:self-center">
            {tr("cta_start_hint", lang)}
          </span>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Card className="@container/card gap-3 py-4">
            <CardHeader>
              <CardDescription>{tr("kpi_exact", lang)}</CardDescription>
              <CardTitle className="font-mono text-[1.6rem] font-semibold tabular-nums @[220px]/card:text-2xl">
                {inr(totals.exact)}
              </CardTitle>
              <CardAction>
                <Badge variant="outline" className="whitespace-nowrap">{inrShort(totals.exact, lang)}</Badge>
              </CardAction>
            </CardHeader>
          </Card>

          <Card className="@container/card gap-3 py-4">
            <CardHeader>
              <CardDescription>{tr("kpi_rescued", lang)}</CardDescription>
              <CardTitle className="text-brass font-mono text-[1.6rem] font-semibold tabular-nums @[220px]/card:text-2xl">
                {inr(totals.rescued)}
              </CardTitle>
              <CardAction>
                <Badge variant="outline" className="whitespace-nowrap">{pct(totals.rescued / (totals.total || 1))}</Badge>
              </CardAction>
            </CardHeader>
          </Card>

          <Card className="@container/card gap-3 py-4 sm:col-span-2 xl:col-span-1">
            <CardHeader>
              <CardDescription>{tr("kpi_risk", lang)}</CardDescription>
              <CardTitle className="text-neg font-mono text-[1.6rem] font-semibold tabular-nums @[220px]/card:text-2xl">
                {inr(totals.risk)}
              </CardTitle>
              <CardAction>
                <Badge variant="outline" className="max-w-full">
                  <span className="truncate">
                    {tr("kpi_rule88d", lang)} · {snapshot.period}
                  </span>
                </Badge>
              </CardAction>
            </CardHeader>
          </Card>
        </div>

        {/* The share of the claim that came back, as a labelled bar. */}
        <Card className="mt-4 gap-3 py-4">
          <CardContent className="flex flex-col gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-[0.9rem] font-medium">{tr("kpi_rescued", lang)}</span>
              <span className="text-muted-foreground font-mono text-[0.85rem] tabular-nums">
                {inr(totals.rescued)} / {inr(totals.total)}
              </span>
            </div>
            <Progress
              value={rescuedShare}
              aria-label={tr("kpi_rescued", lang)}
              aria-valuetext={`${rescuedShare}%`}
              className="h-2"
            />
            <p className="text-muted-foreground text-[0.82rem]">
              {counts.rescued} {tr("rescued_delta", lang)} · {totals.total ? `${rescuedShare}%` : "—"}
            </p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
