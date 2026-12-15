import { Badge } from "@/components/ui/badge";
import { OrderStatus, DriverStatus } from "@workspace/api-client-react/src/generated/api.schemas";

// 統一狀態標籤：企業級 token（info=操作色 / success / warning / danger / neutral）
const BADGE = {
  neutral: "bg-muted text-muted-foreground border-border",
  info:    "bg-primary/10 text-primary border-primary/25",
  warning: "bg-warning/15 text-warning border-warning/30",
  success: "bg-success/12 text-success border-success/30",
  danger:  "bg-destructive/12 text-destructive border-destructive/30",
} as const;

const ORDER_STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  pending:    { label: "待派車", className: BADGE.neutral },
  assigned:   { label: "已派車", className: BADGE.info },
  arrived:    { label: "司機到點", className: BADGE.info },
  loading:    { label: "裝貨中", className: BADGE.warning },
  in_transit: { label: "配送中", className: BADGE.warning },
  delivered:  { label: "已完成", className: BADGE.success },
  exception:  { label: "異常", className: `${BADGE.danger} font-bold` },
  cancelled:  { label: "已取消", className: BADGE.danger },
};

export function OrderStatusBadge({ status }: { status: OrderStatus | string }) {
  const { label, className } = ORDER_STATUS_CONFIG[status as string] ?? { label: status, className: "bg-gray-100 text-gray-600" };
  return (
    <Badge variant="outline" className={`font-medium ${className}`}>
      {label}
    </Badge>
  );
}

export function DriverStatusBadge({ status }: { status: DriverStatus | string }) {
  const config: Record<string, { label: string; className: string }> = {
    available: { label: "可接單", className: BADGE.success },
    busy:      { label: "忙碌中", className: BADGE.warning },
    offline:   { label: "下線",   className: BADGE.neutral },
    on_leave:  { label: "休假中", className: BADGE.info },
  };
  const { label, className } = config[status] ?? { label: status, className: "" };
  return (
    <Badge variant="outline" className={`font-medium ${className}`}>
      {label}
    </Badge>
  );
}
