import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Item,
  ItemContent,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CheckIcon, FunctionSquareIcon } from "lucide-react";
import { inr } from "../lib/format";
import { alt, tr, type Lang } from "../lib/i18n";
import { rescuedOf, useSnapshot } from "../lib/snapshot";
import { SectionHead, Stamp } from "./ui";

const RULES = ["rule_gstin", "rule_tax", "rule_number"] as const;

/**
 * The demo's centrepiece, as two shadcn Tables side by side: the rows an Excel
 * VLOOKUP drops, and the same rows resolved with corroborated evidence. Both
 * tables reuse the ledger's column words, and each carries a caption, so a
 * reader that never sees the layout still knows what the numbers are.
 */
export function Comparison({ lang }: { lang: Lang }) {
  const snapshot = useSnapshot();
  const rescued = rescuedOf(snapshot);
  const { totals, excel_unmatched: failed } = snapshot;

  return (
    <section id="compare" className="border-border scroll-mt-6 border-t">
      <div className="shell py-12 md:py-14">
        <SectionHead id="compare-title" titleKey="compare_title" lang={lang} />

        <div className="grid gap-5 lg:grid-cols-2">
          {/* The failure, reconstructed exactly as a spreadsheet behaves. */}
          <Card role="article" aria-labelledby="compare-left">
            <CardHeader>
              <CardTitle id="compare-left" className="text-[1.12rem]">
                {tr("compare_left", lang)}
              </CardTitle>
              {alt("compare_left", lang) && (
                <CardDescription lang="en">{alt("compare_left", lang)}</CardDescription>
              )}
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="bg-muted/50 border-border flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 text-[0.85rem]">
                <div className="text-muted-foreground flex items-center gap-1.5 font-medium">
                  <FunctionSquareIcon className="size-4 shrink-0" aria-hidden="true" />
                  <span>{tr("formula_label", lang)}</span>
                </div>
                <code className="bg-background border-border/70 rounded border px-2 py-0.5 font-mono text-xs font-medium" translate="no">
                  =VLOOKUP(A2, &apos;GSTR-2B&apos;!A:F, 2, FALSE)
                </code>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-neg font-mono text-[1.5rem] tabular-nums">
                  {inr(totals.write_off)}
                </span>
                <span className="text-muted-foreground text-[0.85rem]">
                  {tr("written_off", lang)} — {failed.length} {tr("written_off_delta", lang)}
                </span>
              </div>

              <p className="text-muted-foreground text-[0.92rem] leading-relaxed">
                {tr("compare_left_body", lang)}
              </p>

              <Table className="table-compact">
                <TableCaption className="sr-only">{tr("compare_left", lang)}</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>{tr("col_books", lang)}</TableHead>
                    <TableHead>{tr("col_supplier", lang)}</TableHead>
                    <TableHead className="text-end">{tr("col_itc", lang)}</TableHead>
                    <TableHead>{tr("col_status", lang)}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {failed.map((row) => (
                    <TableRow key={row.register_no}>
                      <TableCell className="whitespace-normal">
                        <code className="id text-[0.78rem]" translate="no">
                          {row.register_no}
                        </code>
                      </TableCell>
                      <TableCell className="text-muted-foreground min-w-[7rem] whitespace-normal text-[0.84rem]">
                        {row.supplier_name}
                      </TableCell>
                      <TableCell className="text-end font-mono text-[0.84rem] tabular-nums">
                        {inr(row.tax)}
                      </TableCell>
                      <TableCell>
                        <Stamp status="unmatched" lang={lang} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* The same rows, resolved with corroborated evidence. */}
          <Card role="article" aria-labelledby="compare-right">
            <CardHeader>
              <CardTitle id="compare-right" className="text-[1.12rem]">
                {tr("compare_right", lang)}
              </CardTitle>
              {alt("compare_right", lang) && (
                <CardDescription lang="en">{alt("compare_right", lang)}</CardDescription>
              )}
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <ItemGroup className="gap-1">
                {RULES.map((key) => (
                  <Item key={key} role="listitem" size="xs" variant="muted">
                    <ItemMedia variant="icon">
                      <CheckIcon className="text-pos" aria-hidden="true" />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle className="text-[0.85rem]">{tr(key, lang)}</ItemTitle>
                    </ItemContent>
                  </Item>
                ))}
              </ItemGroup>

              <div className="flex flex-col gap-1">
                <span className="text-pos font-mono text-[1.5rem] tabular-nums">
                  {inr(totals.rescued)}
                </span>
                <span className="text-muted-foreground text-[0.85rem]">
                  {tr("rescued_metric", lang)} — {rescued.length} {tr("rescued_delta", lang)}
                </span>
              </div>

              <p className="text-muted-foreground text-[0.92rem] leading-relaxed">
                {tr("compare_right_body", lang)}
              </p>

              <Table className="table-compact">
                <TableCaption className="sr-only">{tr("compare_right", lang)}</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>{tr("col_books", lang)}</TableHead>
                    <TableHead>{tr("col_portal", lang)}</TableHead>
                    <TableHead className="text-end">{tr("col_itc", lang)}</TableHead>
                    <TableHead>{tr("col_status", lang)}</TableHead>
                    <TableHead>{tr("col_evidence", lang)}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rescued.map((row) => (
                    <TableRow key={row.register_no}>
                      <TableCell className="whitespace-normal">
                        <code className="id text-[0.78rem]" translate="no">
                          {row.register_no} → {row.portal_no}
                        </code>
                      </TableCell>
                      <TableCell className="text-muted-foreground min-w-[7rem] whitespace-normal text-[0.84rem]">
                        {row.supplier_name}
                      </TableCell>
                      <TableCell className="text-pos text-end font-mono text-[0.84rem] tabular-nums">
                        {inr(row.tax)}
                      </TableCell>
                      <TableCell>
                        <Stamp status="ai" conf={row.ai_conf} lang={lang} />
                      </TableCell>
                      <TableCell className="text-muted-foreground max-w-[16rem] min-w-[9rem] text-[0.8rem] leading-relaxed whitespace-normal">
                        {row.reason}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
