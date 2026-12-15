import { useState } from "react";
import { Link } from "wouter";
import {
  Package,
  Truck,
  Building2,
  DollarSign,
  Users,
  Home,
  Plus,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  Page,
  PageHeader,
  PageSection,
  PageToolbar,
  StatCard,
  StatGrid,
  DataTable,
  type DataTableColumn,
} from "@/components/ds";
import {
  brandColors,
  surfaceColors,
  chartColors,
  typographyScale,
  breakpoints,
  type ColorToken,
} from "@/components/ds/tokens";

type DemoOrder = {
  orderNo: string;
  customer: string;
  route: string;
  driver: string;
  amount: number;
  status: "pending" | "assigned" | "done";
};

const DEMO_ROWS: DemoOrder[] = [
  { orderNo: "FY-240613-001", customer: "台積電新竹廠", route: "新竹 → 台北", driver: "林大明", amount: 4200, status: "done" },
  { orderNo: "FY-240613-002", customer: "全家物流", route: "桃園 → 台中", driver: "—", amount: 3100, status: "pending" },
  { orderNo: "FY-240613-003", customer: "蝦皮店到店", route: "台北 → 基隆", driver: "陳志豪", amount: 1850, status: "assigned" },
];

const STATUS_LABEL: Record<DemoOrder["status"], { text: string; variant: "default" | "secondary" | "outline" | "destructive" }> = {
  pending: { text: "待派", variant: "destructive" },
  assigned: { text: "已指派", variant: "default" },
  done: { text: "已完成", variant: "secondary" },
};

function Swatch({ token }: { token: ColorToken }) {
  return (
    <div className="overflow-hidden rounded-lg border">
      <div className={`flex h-16 items-end p-2 ${token.swatchClass}`}>
        <span className="text-xs font-semibold">{token.name}</span>
      </div>
      <div className="space-y-0.5 bg-card p-2">
        <p className="font-mono text-[11px] text-muted-foreground">{token.cssVar}</p>
        <p className="text-xs text-foreground">{token.usage}</p>
      </div>
    </div>
  );
}

export default function DesignSystem() {
  const [search, setSearch] = useState("");
  const rows = DEMO_ROWS.filter(
    (r) =>
      !search ||
      r.customer.includes(search) ||
      r.orderNo.toLowerCase().includes(search.toLowerCase()),
  );

  const columns: DataTableColumn<DemoOrder>[] = [
    { key: "orderNo", header: "訂單編號", cell: (r) => <span className="font-mono text-xs">{r.orderNo}</span>, className: "whitespace-nowrap" },
    { key: "customer", header: "客戶", cell: (r) => r.customer },
    { key: "route", header: "路線", cell: (r) => r.route },
    { key: "driver", header: "司機", cell: (r) => r.driver },
    { key: "amount", header: "金額", align: "right", cell: (r) => `NT$ ${r.amount.toLocaleString()}` },
    {
      key: "status",
      header: "狀態",
      align: "center",
      cell: (r) => <Badge variant={STATUS_LABEL[r.status].variant}>{STATUS_LABEL[r.status].text}</Badge>,
    },
  ];

  return (
    <div className="min-h-dvh overflow-y-auto bg-background">
      <header className="sticky top-0 z-20 flex h-12 items-center gap-3 border-b bg-card px-4 sm:px-6">
        <Building2 className="h-5 w-5 text-primary" />
        <span className="text-sm font-semibold">富詠 TMS 共用設計系統</span>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <Button variant="outline" size="sm" asChild>
            <Link href="/">
              <Home className="mr-1 h-4 w-4" />
              回首頁
            </Link>
          </Button>
        </div>
      </header>

      <main className="p-4 sm:p-6 lg:p-8">
        <Page>
          <PageHeader
            icon={<Package className="h-5 w-5" />}
            title="共用設計系統"
            description="統一版面、配色、元件與表格的單一參考來源。新增功能請直接取用這些元件，不要重寫色碼與版面。"
            actions={
              <>
                <Button variant="outline" size="sm">
                  <Search className="mr-1 h-4 w-4" />
                  範例操作
                </Button>
                <Button size="sm">
                  <Plus className="mr-1 h-4 w-4" />
                  主要操作
                </Button>
              </>
            }
          />

          <PageSection title="配色 · 品牌主色" description="語意化 token，對應 index.css 的 CSS 變數，支援淺色 / 深色模式。">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {brandColors.map((t) => (
                <Swatch key={t.name} token={t} />
              ))}
            </div>
          </PageSection>

          <PageSection title="配色 · 表面與邊框">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {surfaceColors.map((t) => (
                <Swatch key={t.name} token={t} />
              ))}
            </div>
          </PageSection>

          <PageSection title="配色 · 圖表系列" description="報表與儀表板統一用色。">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {chartColors.map((t) => (
                <Swatch key={t.name} token={t} />
              ))}
            </div>
          </PageSection>

          <PageSection title="字級" description="統一標題與內文尺度。">
            <Card>
              <CardContent className="space-y-2 p-4">
                {typographyScale.map((t) => (
                  <div key={t.name} className="flex items-baseline gap-4">
                    <span className="w-20 shrink-0 text-xs text-muted-foreground">{t.name}</span>
                    <span className={t.className}>富詠運輸 TMS</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </PageSection>

          <PageSection title="KPI 數據卡" description="StatGrid：手機 1 欄 → 平板 2 欄 → 桌機 4 欄。">
            <StatGrid>
              <StatCard tone="primary" icon={<Package className="h-5 w-5" />} label="今日訂單" value="128" hint="較昨日 +12%" />
              <StatCard tone="accent" icon={<DollarSign className="h-5 w-5" />} label="今日營收" value="NT$ 486,200" />
              <StatCard tone="success" icon={<Truck className="h-5 w-5" />} label="在線司機" value="37" hint="空車 9" />
              <StatCard tone="destructive" icon={<Users className="h-5 w-5" />} label="待派訂單" value="6" />
            </StatGrid>
          </PageSection>

          <PageSection title="按鈕與標籤">
            <Card>
              <CardContent className="flex flex-wrap items-center gap-3 p-4">
                <Button>主要</Button>
                <Button variant="secondary">次要</Button>
                <Button variant="outline">外框</Button>
                <Button variant="ghost">文字</Button>
                <Button variant="destructive">危險</Button>
                <span className="mx-1 h-6 w-px bg-border" />
                <Badge>預設</Badge>
                <Badge variant="secondary">次要</Badge>
                <Badge variant="outline">外框</Badge>
                <Badge variant="destructive">警示</Badge>
              </CardContent>
            </Card>
          </PageSection>

          <PageSection
            title="響應式資料表"
            description="平板 / 桌機為表格，手機自動改為堆疊卡片。縮小視窗即可預覽。"
          >
            <PageToolbar className="mb-3">
              <div className="relative flex-1 sm:max-w-xs">
                <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="搜尋客戶或訂單編號"
                  className="pl-8"
                />
              </div>
              <Button variant="outline" size="sm" className="sm:ml-auto">
                <Plus className="mr-1 h-4 w-4" />
                新增訂單
              </Button>
            </PageToolbar>
            <DataTable
              columns={columns}
              rows={rows}
              rowKey={(r) => r.orderNo}
              empty="找不到符合的訂單"
            />
          </PageSection>

          <PageSection title="響應式斷點" description="自動化排版驗收會以這三個代表寬度檢查版面不溢出。">
            <StatGrid columns={3}>
              <StatCard label="手機（司機端）" value={`${breakpoints.mobile}px`} icon={<Truck className="h-5 w-5" />} />
              <StatCard label="平板" value={`${breakpoints.tablet}px`} icon={<Building2 className="h-5 w-5" />} />
              <StatCard label="桌機（內勤端）" value={`${breakpoints.desktop}px`} icon={<Home className="h-5 w-5" />} />
            </StatGrid>
          </PageSection>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">三端一致</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              內勤管理端、司機手機端、加盟車主端共用同一組 token 與元件。此頁為未來新增功能的排版驗收基準。
            </CardContent>
          </Card>
        </Page>
      </main>
    </div>
  );
}
