import { useState } from "react";
import { UserLayout } from "@/components/layout/UserLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useListReturns, useCreateReturn, getListReturnsQueryKey, useListOrders } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";
import { Package } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  approved: "bg-blue-100 text-blue-700",
  rejected: "bg-red-100 text-red-700",
  picked: "bg-green-100 text-green-700",
};

export default function UserReturns() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ orderId: 0, reason: "", description: "" });

  const { data: returns, isLoading } = useListReturns();
  const { data: orders } = useListOrders();
  const { mutate: createReturn, isPending } = useCreateReturn({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListReturnsQueryKey() });
        toast({ title: "Return request submitted!" });
        setShowForm(false);
        setForm({ orderId: 0, reason: "", description: "" });
      },
      onError: (e: any) => toast({ title: "Error", description: e?.response?.data?.error || "Failed", variant: "destructive" }),
    },
  });

  return (
    <UserLayout title="Returns">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold hidden md:block">Returns</h1>
          <Button size="sm" onClick={() => setShowForm((p) => !p)}>{showForm ? "Cancel" : "Request Return"}</Button>
        </div>

        {showForm && (
          <Card>
            <CardContent className="pt-6">
              <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); createReturn({ data: { orderId: form.orderId, reason: form.reason, description: form.description || undefined } }); }}>
                <div>
                  <label className="text-sm font-medium">Order</label>
                  <select className="w-full border rounded-md px-3 py-2 text-sm bg-background mt-1" value={form.orderId} onChange={(e) => setForm({ ...form, orderId: parseInt(e.target.value) })}>
                    <option value="0">Select order...</option>
                    {orders?.filter(o => o.status === "delivered").map(o => <option key={o.id} value={o.id}>{o.orderNumber}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Reason *</label>
                  <input className="w-full border rounded-md px-3 py-2 text-sm mt-1 bg-background" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Damaged, Wrong item, etc." />
                </div>
                <div>
                  <label className="text-sm font-medium">Description</label>
                  <textarea className="w-full border rounded-md px-3 py-2 text-sm mt-1 h-20 bg-background resize-none" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Please describe the issue..." />
                </div>
                <Button type="submit" disabled={isPending || !form.orderId || !form.reason}>{isPending ? "Submitting..." : "Submit Return Request"}</Button>
              </form>
            </CardContent>
          </Card>
        )}

        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">Loading...</div>
        ) : returns?.length === 0 ? (
          <div className="text-center py-16">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No return requests</p>
          </div>
        ) : (
          <div className="space-y-4">
            {returns?.map((r) => (
              <Card key={r.id}>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium">{r.orderNumber}</p>
                      <p className="text-sm text-muted-foreground mt-1"><span className="font-medium">Reason:</span> {r.reason}</p>
                      {r.description && <p className="text-sm text-muted-foreground">{r.description}</p>}
                      <p className="text-xs text-muted-foreground mt-1">{new Date(r.createdAt).toLocaleDateString("en-IN")}</p>
                    </div>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_COLORS[r.status] ?? "bg-gray-100 text-gray-700"}`}>{r.status}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </UserLayout>
  );
}
