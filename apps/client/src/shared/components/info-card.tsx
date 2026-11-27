import { Badge, Card, cn } from "@mds/ui";
import type { Ref } from "react";

import type { FixedMenuItem, OperatingStatus } from "@/shared/types/domain";
import { getStatusBadge } from "@/shared/utils";

export interface InfoCardSection {
  id: string;
  name: string;
  isFixed: boolean;
  status: OperatingStatus;
  location?: string;
  hoursLabel?: string | null;
  price?: string;
  items?: FixedMenuItem[];
  note?: string;
}

export interface InfoCardProps {
  sections: InfoCardSection[];
  sharedHoursLabel?: string;
  headingId?: string;
  ref?: Ref<HTMLElement>;
}

const UNKNOWN = "정보 없음";

const InfoCard = ({
  sections,
  sharedHoursLabel,
  headingId,
  ref,
}: InfoCardProps) => {
  return (
    <section
      ref={ref}
      aria-labelledby={headingId}
      className="flex scroll-mt-sticky-offset flex-col gap-8"
    >
      <h2 id={headingId} className="text-heading text-primary">
        식당 정보
      </h2>
      {sharedHoursLabel && (
        <p className="text-body-s text-secondary tabular-nums">
          운영 시간 {sharedHoursLabel}
        </p>
      )}
      <Card className="flex flex-col px-16 py-4">
        {sections.map((section) => {
          const statusBadge = getStatusBadge(section.status);
          const rows: [string, string | null | undefined][] = [
            ["위치", section.location],
          ];
          if (!sharedHoursLabel) {
            rows.push(["운영 시간", section.hoursLabel]);
          }
          rows.push(["가격", section.price]);
          const showItems = section.isFixed && (section.items?.length ?? 0) > 1;

          return (
            <div
              key={section.id}
              className="flex flex-col gap-8 border-t border-subtle py-12 first:border-t-0"
            >
              <div className="flex items-center justify-between gap-8">
                <h3 className="text-label-l text-primary">
                  {section.name}
                  {section.isFixed && (
                    <span className="text-caption text-tertiary">
                      {" "}
                      · 매일 같은 메뉴
                    </span>
                  )}
                </h3>
                {statusBadge && (
                  <Badge tone={statusBadge.tone} dot={statusBadge.dot}>
                    {statusBadge.label}
                  </Badge>
                )}
              </div>
              <dl className="flex flex-col gap-4 text-body-s">
                {rows.map(([label, value]) => (
                  <div key={label} className="flex gap-8">
                    <dt className="w-label shrink-0 text-tertiary">{label}</dt>
                    <dd
                      className={cn(
                        "min-w-0 tabular-nums",
                        value ? "text-primary" : "text-tertiary",
                      )}
                    >
                      {value || UNKNOWN}
                    </dd>
                  </div>
                ))}
              </dl>
              {showItems && (
                <div className="flex flex-col gap-4">
                  <ul className="flex flex-col gap-4">
                    {section.items?.map((item) => (
                      <li
                        key={item.name}
                        className="flex items-start justify-between gap-12"
                      >
                        <span className="text-body-s text-primary">
                          {item.name}
                          {item.caption && (
                            <span className="block text-caption text-tertiary">
                              {item.caption}
                            </span>
                          )}
                        </span>
                        <span className="shrink-0 text-label-m text-brand tabular-nums">
                          {item.price}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {section.note && (
                    <p className="text-caption text-tertiary">{section.note}</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </Card>
    </section>
  );
};

export default InfoCard;
