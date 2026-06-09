import { useParams } from "wouter";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetOrder, useListDeliveryPartners, useAssignDeliveryPartner, getGetOrderQueryKey, useGenerateInvoice, useAddTrackingUpdate, getGetOrderTrackingQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";
import { useState } from "react";
import { Package, MapPin, Truck, FileText } from "lucide-react";

export default function AdminOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const orderId = parseInt(id!, 10);
  const [note, setNote] = useState("");

  const { data: order, isLoading } = useGetOrder(orderId);
  const { data: partners } = useListDeliveryPartners();
  const { mutate: assignPartner } = useAssignDeliveryPartner({
    mutation: {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetOrderQueryKey(orderId) }); toast({ title: "Delivery partner assigned" }); },
      onError: () => toast({ title: "Error", variant: "destructive" }),
    },
  });
  const { mutate: generateInvoice, isPending: generatingInvoice } = useGenerateInvoice({
    mutation: {
      onSuccess: () => toast({ title: "Invoice generated!" }),
      onError: () => toast({ title: "Error generating invoice", variant: "destructive" }),
    },
  });
  const { mutate: addTracking } = useAddTrackingUpdate({
    mutation: {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetOrderTrackingQueryKey(orderId) }); toast({ title: "Tracking updated" }); setNote(""); },
      onError: () => toast({ title: "Error", variant: "destructive" }),
    },
  });

  if (isLoading) return <AdminLayout><div className="text-center py-16">Loading...</div></AdminLayout>;
  if (!order) return <AdminLayout><div className="text-center py-16">Order not found</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">{order.orderNumber}</h1>
            <p className="text-muted-foreground">{new Date(order.createdAt ?? "").toLocaleString("en-IN")}</p>
          </div>
          <Button onClick={() => generateInvoice({ orderId })} disabled={generatingInvoice} variant="outline">
            <FileText className="h-4 w-4 mr-2" />{generatingInvoice ? "Generating..." : "Generate Invoice"}
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Package className="h-5 w-5" />Items</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {(order.items ?? []).map((item) => (
                    <div key={item.id} className="flex items-center gap-3">
                      {item.productImage ? <img src={item.productImage} alt={item.productName} className="h-12 w-12 rounded object-cover" /> : <div className="h-12 w-12 rounded bg-muted" />}
                      <div className="flex-1">
                        <p className="font-medium">{item.productName}</p>
                        {item.variantColor && <p className="text-sm text-muted-foreground">{item.variantColor}</p>}
                        <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-medium">₹{((item.discountPrice ?? item.price) * item.quantity).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
                <div className="border-t mt-4 pt-4 space-y-1 text-sm">
                  <div className="flex justify-between"><span>Discount</span><span className="text-green-600">-₹{(order.discount ?? 0).toLocaleString()}</span></div>
                  <div className="flex justify-between font-bold text-base"><span>Total</span><span>₹{order.total?.toLocaleString()}</span></div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Add Tracking Note</CardTitle></CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <input className="flex-1 border rounded-md px-3 py-2 text-sm bg-background" placeholder="Note (e.g., Package picked up from warehouse)" value={note} onChange={(e) => setNote(e.target.value)} />
                  <Button onClick={() => { if (!note.trim()) return; addTracking({ orderId, data: { status: order.status, note } }); }} size="sm">Add</Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><MapPin className="h-5 w-5" />Shipping Address</CardTitle></CardHeader>
              <CardContent className="text-sm space-y-1">
                {order.shippingAddress ? (
                  <>
                    <p className="font-medium">{order.shippingAddress.fullName}</p>
                    <p>{order.shippingAddress.addressLine1}</p>
                    {order.shippingAddress.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
                    <p>{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
                    <p>📞 {order.shippingAddress.phone}</p>
                  </>
                ) : <p className="text-muted-foreground">No address</p>}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Truck className="h-5 w-5" />Delivery Partner</CardTitle></CardHeader>
              <CardContent>
                <select
                  className="w-full border rounded-md px-3 py-2 text-sm bg-background"
                  value={order.deliveryPartnerId ?? ""}
                  onChange={(e) => { if (e.target.value) assignPartner({ id: orderId, data: { deliveryPartnerId: parseInt(e.target.value) } }); }}
                >
                  <option value="">Assign partner...</option>
                  {partners?.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                {order.deliveryPartnerName && <p className="text-sm text-muted-foreground mt-2">Assigned: {order.deliveryPartnerName}</p>}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Customer</CardTitle></CardHeader>
              <CardContent className="text-sm space-y-1">
                <p className="font-medium">{order.userName}</p>
                <p className="text-muted-foreground">{order.userEmail}</p>
                <p className="text-muted-foreground">{order.userPhone}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
