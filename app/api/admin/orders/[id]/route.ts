import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"

export async function GET(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)

        // @ts-ignore
        if (!session || session.user.role !== 'admin') {
            return new NextResponse("Unauthorized", { status: 401 })
        }

        const order = await prisma.order.findUnique({
            where: { id: params.id }
        })

        if (!order) {
            return new NextResponse("Order not found", { status: 404 })
        }

        return NextResponse.json(order)
    } catch (error) {
        console.error("[ADMIN_ORDER_GET]", error)
        return new NextResponse("Internal Error", { status: 500 })
    }
}

export async function PUT(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions)

        // @ts-ignore
        if (!session || session.user.role !== 'admin') {
            return new NextResponse("Unauthorized", { status: 401 })
        }

        const body = await req.json()
        const { orderStatus, paymentStatus, isNew } = body

        const order = await prisma.order.update({
            where: { id: params.id },
            data: {
                orderStatus,
                paymentStatus,
                isNew: isNew !== undefined ? isNew : undefined,
                updatedAt: new Date()
            }
        })

        return NextResponse.json(order)
    } catch (error) {
        console.error("[ADMIN_ORDER_PUT]", error)
        return new NextResponse("Internal Error", { status: 500 })
    }
}
