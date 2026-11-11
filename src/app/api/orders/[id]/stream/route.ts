import { NextRequest } from "next/server";
import prisma from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const encoder = new TextEncoder();

  // Create SSE ReadableStream
  const stream = new ReadableStream({
    async start(controller) {
      let isClosed = false;

      request.signal.addEventListener("abort", () => {
        isClosed = true;
        try {
          controller.close();
        } catch {
          // ignore
        }
      });

      const sendEvent = (data: unknown) => {
        if (isClosed) return;
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      // Send initial order state immediately
      try {
        const order = await prisma.order.findFirst({
          where: {
            OR: [{ id }, { orderNumber: id }],
          },
          include: {
            trackingEvents: {
              orderBy: { timestamp: "desc" },
            },
            subOrders: {
              include: {
                farmer: true,
                orderItems: true,
              },
            },
            payment: true,
          },
        });

        if (order) {
          sendEvent({
            type: "INIT",
            order,
          });
        }
      } catch (err) {
        console.error("SSE initial fetch error:", err);
      }

      // Heartbeat & polling interval for active updates
      const interval = setInterval(async () => {
        if (isClosed) {
          clearInterval(interval);
          return;
        }

        try {
          const freshOrder = await prisma.order.findFirst({
            where: {
              OR: [{ id }, { orderNumber: id }],
            },
            include: {
              trackingEvents: {
                orderBy: { timestamp: "desc" },
              },
              subOrders: {
                include: {
                  farmer: true,
                  orderItems: true,
                },
              },
              payment: true,
            },
          });

          if (freshOrder) {
            sendEvent({
              type: "UPDATE",
              order: freshOrder,
            });
          }
        } catch {
          // keep connection alive
        }
      }, 4000);

      // Clean up after 15 minutes of streaming
      setTimeout(() => {
        if (!isClosed) {
          clearInterval(interval);
          try {
            controller.close();
          } catch {
            // ignore
          }
        }
      }, 15 * 60 * 1000);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
