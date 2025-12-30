'use client'

import { useState, useEffect, useCallback } from 'react'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { Loader2, Eye, ShoppingCart } from 'lucide-react'
import { format } from 'date-fns'

interface Order {
    id: string
    customerName: string
    customerEmail: string
    totalAmount: number
    paymentStatus: string
    orderStatus: string
    isNew: boolean
    createdAt: string
}

const statusColors = {
    new: 'bg-blue-100 text-blue-800',
    processing: 'bg-yellow-100 text-yellow-800',
    shipped: 'bg-purple-100 text-purple-800',
    delivered: 'bg-green-100 text-green-800',
}

const paymentColors = {
    pending: 'bg-orange-100 text-orange-800',
    paid: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
}

export default function AdminOrdersPage() {
    const [orders, setOrders] = useState<Order[]>([])
    const [loading, setLoading] = useState(true)
    const { toast } = useToast()

    const fetchOrders = useCallback(async () => {
        try {
            const res = await fetch('/api/admin/orders')
            if (!res.ok) throw new Error('Failed to fetch')
            const data = await res.json()
            setOrders(data)
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to load orders',
                variant: 'destructive'
            })
        } finally {
            setLoading(false)
        }
    }, [toast])

    useEffect(() => {
        fetchOrders()
    }, [fetchOrders])

    const updateOrderStatus = async (orderId: string, status: string) => {
        try {
            const res = await fetch(`/api/admin/orders/${orderId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ orderStatus: status, isNew: false })
            })

            if (!res.ok) throw new Error('Update failed')

            toast({ title: 'Success', description: `Order status updated to ${status}` })
            fetchOrders()
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to update order', variant: 'destructive' })
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                    <ShoppingCart className="h-8 w-8" /> Orders
                </h1>
                <div className="text-sm text-muted-foreground">
                    Total: {orders.length} orders
                </div>
            </div>

            <div className="border rounded-lg bg-white overflow-hidden">
                <Table>
                    <TableHeader className="bg-zinc-50">
                        <TableRow>
                            <TableHead className="w-[120px]">Order ID</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Total</TableHead>
                            <TableHead>Payment</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {orders.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                                    No orders found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            orders.map((order) => (
                                <TableRow key={order.id} className={order.isNew ? 'bg-blue-50/30' : ''}>
                                    <TableCell className="font-mono text-xs uppercase">
                                        #{order.id.slice(-6)}
                                        {order.isNew && <span className="ml-2 inline-flex h-2 w-2 rounded-full bg-blue-600"></span>}
                                    </TableCell>
                                    <TableCell>
                                        <div className="font-medium text-sm">{order.customerName}</div>
                                        <div className="text-xs text-muted-foreground">{order.customerEmail}</div>
                                    </TableCell>
                                    <TableCell className="font-semibold text-sm">
                                        Rs {(order.totalAmount / 100).toLocaleString()}
                                    </TableCell>
                                    <TableCell>
                                        <span className={`px-2 py-1 rounded-full text-[10px] uppercase font-bold ${paymentColors[order.paymentStatus as keyof typeof paymentColors] || 'bg-gray-100'}`}>
                                            {order.paymentStatus}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <Select
                                            defaultValue={order.orderStatus}
                                            onValueChange={(val) => updateOrderStatus(order.id, val)}
                                        >
                                            <SelectTrigger className={`w-[130px] h-8 text-xs font-medium focus:ring-0 border-none ${statusColors[order.orderStatus as keyof typeof statusColors] || 'bg-gray-100'}`}>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="new">New</SelectItem>
                                                <SelectItem value="processing">Processing</SelectItem>
                                                <SelectItem value="shipped">Shipped</SelectItem>
                                                <SelectItem value="delivered">Delivered</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        {format(new Date(order.createdAt), 'MMM dd, yyyy p')}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-zinc-100">
                                            <Eye className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
