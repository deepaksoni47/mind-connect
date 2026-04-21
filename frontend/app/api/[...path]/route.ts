import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "https://mindconnect-backend-4yen.onrender.com/api/v1";

async function handler(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
    const resolvedParams = await params;
    const pathSegments = resolvedParams.path;
    const path = pathSegments.join("/");
    const url = `${BACKEND_URL}/${path}`;

    console.log(`[Proxy] Forwarding ${request.method} request to: ${url}`);

    // --- MOCK AUTHENTICATION START  ---
    // Intercept Peer Login for Demo User 
    if (path === "peer/auth/login" && request.method === "POST") {
        try {
            const clone = request.clone();
            const body = await clone.json();

            if (body.email === "demo@peer.com" && body.password === "demo123") {
                console.log("[Proxy] Intercepting Peer Login: returning mock success");
                return NextResponse.json({
                    success: true,
                    message: "Login successful (MOCK)",
                    data: {
                        user: {
                            id: "mock-peer-123",
                            email: "demo@peer.com",
                            role: "peer",
                            fullName: "Demo Peer Counselor",
                            isOnline: true,
                            specializations: ["Anxiety", "Depression"],
                            bio: "This is a mock peer account for development.",
                            rating: 4.8,
                            totalSessions: 42
                        },
                        token: "mock-jwt-token-demo-user",
                        authenticated: true
                    }
                });
            }
        } catch (e) {
            console.error("[Proxy] Error parsing login body for mock check", e);
        }
    }

    // Intercept Auth Check for Mock Token
    if (path === "peer/auth/me" && request.method === "GET") {
        const authHeader = request.headers.get("authorization");
        if (authHeader?.includes("mock-jwt-token-demo-user")) {
            console.log("[Proxy] Intercepting Peer Auth Check: returning mock session");
            return NextResponse.json({
                success: true,
                message: "Session is valid (MOCK)",
                data: {
                    user: {
                        id: "mock-peer-123",
                        email: "demo@peer.com",
                        role: "peer",
                        fullName: "Demo Peer Counselor",
                        isOnline: true,
                        specializations: ["Anxiety", "Depression"],
                        bio: "This is a mock peer account for development.",
                        rating: 4.8,
                        totalSessions: 42
                    },
                    authenticated: true,
                    trainingVerified: true
                }
            });
        }
    }
    // Intercept Peer Availability (MOCK)
    if (path === "peer/availability" && request.method === "POST") {
        try {
            const clone = request.clone();
            const body = await clone.json();
            console.log("[Proxy] Intercepting Peer Availability Set: returning mock success", body);

            return NextResponse.json({
                success: true,
                message: "Availability updated (MOCK)",
                data: {
                    status: body.status
                }
            });
        } catch (e) {
            console.error("[Proxy] Error parsing availability body", e);
        }
    }

    if (path === "peer/availability/status" && request.method === "GET") {
        console.log("[Proxy] Intercepting Peer Availability Status: returning mock status");
        return NextResponse.json({
            success: true,
            data: {
                status: "available"
            }
        });
    }

    // --- MOCK AUTHENTICATION END ---

    try {
        const body = request.body ? await request.text() : null;
        const headers = new Headers(request.headers);

        // Clean up headers that might cause issues
        headers.delete("host");
        headers.delete("connection");
        headers.delete("content-length"); // Fetch will set this

        const response = await fetch(url, {
            method: request.method,
            headers: headers,
            body: body,
            // Important: prevent automatic redirect following if needed, usually default is 'follow'
            redirect: "manual",
        });

        console.log(`[Proxy] Backend response: ${response.status}`);

        const responseBody = await response.blob();
        const responseHeaders = new Headers(response.headers);

        // Ensure we don't block CORS for the browser (though it's same-origin)
        // We can just forward the backend's headers usually, or sanitize them.
        responseHeaders.delete("content-encoding");
        responseHeaders.delete("content-length");
        responseHeaders.delete("transfer-encoding");

        return new NextResponse(responseBody, {
            status: response.status,
            statusText: response.statusText,
            headers: responseHeaders,
        });
    } catch (error) {
        console.error("[Proxy] Error forwarding request:", error);
        return NextResponse.json(
            { error: "Proxy connection failed", details: error instanceof Error ? error.message : String(error) },
            { status: 500 }
        );
    }
}

export { handler as GET, handler as POST, handler as PUT, handler as DELETE, handler as PATCH };
