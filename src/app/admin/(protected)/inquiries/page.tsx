import { MessageCircle } from "lucide-react";
import type { InquiryLogItem } from "@/domain/types";
import { getInquiryLogs } from "@/lib/catalogue-repository";

export const dynamic = "force-dynamic";

function formatInquiryTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function InquiryItemRow({ item }: { item: InquiryLogItem }) {
  if (item.kind === "single") {
    return (
      <li className="flex items-start gap-2.5 rounded-xl border border-[#E5DDD2] bg-white px-3 py-2 text-xs">
        <span
          aria-hidden="true"
          className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-full border border-[#1F1915]/15"
          style={{ backgroundColor: item.colourHex }}
        />
        <div className="min-w-0 flex-1">
          <p className="font-medium text-[#1F1915]">
            {item.quantity}x {item.slipperName}
          </p>
          <p className="text-[#6B5B50]">
            Single Item · {item.colourName} · EU {item.size}
          </p>
        </div>
      </li>
    );
  }

  return (
    <li className="space-y-1.5 rounded-xl border border-[#E5DDD2] bg-white px-3 py-2 text-xs">
      <p className="font-medium text-[#1F1915]">
        {item.quantity}x Couple Set
      </p>
      <div className="flex items-center gap-2 text-[#6B5B50]">
        <span
          aria-hidden="true"
          className="h-3 w-3 shrink-0 rounded-full border border-[#1F1915]/15"
          style={{ backgroundColor: item.partner1.colourHex }}
        />
        <span className="truncate">
          Partner 1: {item.partner1.slipperName} ({item.partner1.colourName}, EU{" "}
          {item.partner1.size})
        </span>
      </div>
      <div className="flex items-center gap-2 text-[#6B5B50]">
        <span
          aria-hidden="true"
          className="h-3 w-3 shrink-0 rounded-full border border-[#1F1915]/15"
          style={{ backgroundColor: item.partner2.colourHex }}
        />
        <span className="truncate">
          Partner 2: {item.partner2.slipperName} ({item.partner2.colourName}, EU{" "}
          {item.partner2.size})
        </span>
      </div>
    </li>
  );
}

export default async function AdminInquiriesPage() {
  const inquiries = await getInquiryLogs();

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#1F1915]">
          WhatsApp Inquiries
        </h1>
        <p className="text-sm text-[#6B5B50]">
          Read-only log of recent shopper WhatsApp Inquiries.
        </p>
      </div>

      {inquiries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E5DDD2] bg-[#F3ECE2]/40 px-4 py-10 text-center">
          <MessageCircle
            className="mx-auto h-7 w-7 text-[#8C5A3C]"
            aria-hidden="true"
          />
          <p className="mt-2 text-sm font-medium text-[#1F1915]">
            No WhatsApp Inquiries yet
          </p>
          <p className="mt-1 text-xs text-[#6B5B50]">
            Shopper inquiries sent from the Bag will appear here.
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {inquiries.map((inquiry) => (
            <li
              key={inquiry.id}
              className="space-y-3 rounded-2xl border border-[#E5DDD2] bg-[#FAF7F2] p-4 shadow-sm"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5DDD2] pb-2.5">
                <h2 className="font-medium text-[#1F1915]">
                  {inquiry.customerName}
                </h2>
                <time
                  dateTime={inquiry.createdAt}
                  className="text-xs text-[#6B5B50]"
                >
                  {formatInquiryTimestamp(inquiry.createdAt)}
                </time>
              </div>

              {inquiry.items.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium tracking-wide text-[#6B5B50] uppercase">
                    Requested Items
                  </p>
                  <ul className="space-y-1.5">
                    {inquiry.items.map((item) => (
                      <InquiryItemRow key={item.id} item={item} />
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-1.5">
                <p className="text-xs font-medium tracking-wide text-[#6B5B50] uppercase">
                  Inquiry Message
                </p>
                <p className="rounded-xl border border-[#E5DDD2] bg-[#F3ECE2]/50 p-3 text-xs leading-relaxed whitespace-pre-wrap text-[#1F1915]">
                  {inquiry.messageText}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
