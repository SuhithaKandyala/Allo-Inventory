import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const body = await req.json()

  const { productId, warehouseId, quantity } = body

  try {
    const result = await prisma.$transaction(async (tx) => {

      const inventory = await tx.inventory.findFirst({
        where: {
          productId,
          warehouseId
        }
      })

      if (!inventory) {
        return NextResponse.json(
          { error: "Inventory not found" },
          { status: 404 }
        )
      }

      const available =
        inventory.totalUnits - inventory.reservedUnits

      if (available < quantity) {
        return NextResponse.json(
          { error: "Not enough stock" },
          { status: 409 }
        )
      }

      await tx.inventory.update({
        where: {
          id: inventory.id
        },
        data: {
          reservedUnits: {
            increment: quantity
          }
        }
      })

      const reservation = await tx.reservation.create({
        data: {
          productId,
          warehouseId,
          quantity,
          status: "PENDING",
          expiresAt: new Date(
            Date.now() + 10 * 60 * 1000
          )
        }
      })

      return reservation
    })

    return NextResponse.json(result)

  } catch (error) {
    return NextResponse.json(
      { error: "Reservation failed" },
      { status: 500 }
    )
  }
}
