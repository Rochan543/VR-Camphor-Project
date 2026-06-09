import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useListReturns, useUpdateReturnStatus, getListReturnsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";
import { Package, CheckCircle, XCircle, Truck } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  approved: "bg-blue-100 text-blue-700",
  rejected: "bg-red-100 text-red-700",
  picked: "bg-green-100 text-green-700",
};

const STATUSES = ["pending", "approved", "rejected", "picked"];

export default function AdminReturns() {
  const queryClient = useQueryClient();

  const { data: returns, isLoading } = useListReturns({
    query: { queryKey: getListReturnsQueryKey() },
  });

  const { mutate: updateStatus } = useUpdateReturnStatus({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListReturnsQueryKey() });
        toast({ title: "Return status updated" });
      },
      onError: () => toast({ title: "Error updating status", variant: "destructive" }),
    },
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Return Requests</h1>

        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">Loading...</div>
        ) : returns?.length === 0 ? (
          <div className="text-center py-16">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No return requests yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {returns?.map((r) => (
              <Card key={r.id}>
                <CardContent className="pt-6">
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <p className="font-semibold text-primary">{r.orderNumber ?? `Order #${r.orderId}`}</p>
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_COLORS[r.status] ?? "bg-gray-100 text-gray-700"}`}>
                          {r.status}
                        </span>
                      </div>
                      <p className="text-sm"><span className="font-medium">Reason:</span> {r.reason}</p>
                      {r.description && <p className="text-sm text-muted-foreground mt-1">{r.description}</p>}
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    </div>

                    {r.status === "pending" && (
                      <div className="flex gap-2 shrink-0">
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => updateStatus({ id: r.id, data: { status: "approved" } })}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-destructive border-destructive"
                          onClick={() => { if (confirm("Reject this return?")) updateStatus({ id: r.id, data: { status: "rejected" } }); }}
                        >
                          <XCircle className="h-4 w-4 mr-1" />Reject
                        </Button>
                      </div>
                    )}

                    {r.status === "approved" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="shrink-0"
                        onClick={() => updateStatus({ id: r.id, data: { status: "picked" } })}
                      >
                        <Truck className="h-4 w-4 mr-1" />Mark Picked Up
                      </Button>
                    )}

                    {(r.status === "rejected" || r.status === "picked") && (
                      <div className="shrink-0">
                        <select
                          className="border rounded-md px-3 py-1.5 text-sm bg-background"
                          value={r.status}
                          onChange={(e) => updateStatus({ id: r.id, data: { status: e.target.value } })}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
