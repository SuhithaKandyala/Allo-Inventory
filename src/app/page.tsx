"use client"

import { useEffect, useState } from "react"

export default function Home() {

  const [products, setProducts] = useState<any[]>([])

  async function fetchProducts() {

    const res = await fetch("/api/products")

    const data = await res.json()

    setProducts(data)
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  async function reserve(productId: string, warehouseId: string) {

    await fetch("/api/reservations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        productId,
        warehouseId,
        quantity: 1
      })
    })

    fetchProducts()
  }

  return (
    <main className="p-10">

      <h1 className="text-4xl font-bold mb-10">
        Allo Inventory Reservation System
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {products.map((product) => (

          <div
            key={product.id}
            className="border rounded-xl p-6 shadow"
          >

            <h2 className="text-2xl font-bold">
              {product.name}
            </h2>

            {product.inventories.map((inventory: any) => {

              const available =
                inventory.totalUnits - inventory.reservedUnits

              return (
                <div
                  key={inventory.id}
                  className="border rounded-lg p-4 mb-4"
                >

                  <h3 className="font-semibold">
                    {inventory.warehouse.name}
                  </h3>

                  <p>
                    Available Stock: {available}
                  </p>

                  <button
                    onClick={() =>
                      reserve(product.id, inventory.warehouse.id)
                    }
                    className="mt-3 bg-black text-white px-4 py-2 rounded"
                  >
                    Reserve
                  </button>

                </div>
              )
            })}

          </div>
        ))}

      </div>

    </main>
  )
}
