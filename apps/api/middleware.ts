import { NextResponse, NextRequest } from 'next/server';

function parseAllowedOrigins(): string[] {
    const fromEnv = process.env.ALLOWED_ORIGINS || process.env.NEXT_PUBLIC_WEB_URL || '';
    return fromEnv
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean);
}

function getCorsHeaders(request: NextRequest): HeadersInit {
    const requestOrigin = request.headers.get('origin') || '';
    const allowedOrigins = parseAllowedOrigins();
    const allowAll = allowedOrigins.length === 0;
    const originAllowed = allowAll || allowedOrigins.includes(requestOrigin);

    const headers: HeadersInit = {
        'Access-Control-Allow-Credentials': 'true',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
        'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-Requested-With, Accept, Origin',
        'Vary': 'Origin',
    };

    if (originAllowed && requestOrigin) {
        (headers as Record<string, string>)['Access-Control-Allow-Origin'] = requestOrigin;
    } else if (allowAll) {
        (headers as Record<string, string>)['Access-Control-Allow-Origin'] = '*';
    }

    return headers;
}

export function middleware(request: NextRequest) {
    const corsHeaders = getCorsHeaders(request);

    if (request.method === 'OPTIONS') {
        return new NextResponse(null, {
            status: 204,
            headers: {
                ...corsHeaders,
                'Access-Control-Max-Age': '86400',
            },
        });
    }

    const response = NextResponse.next();
    Object.entries(corsHeaders).forEach(([key, value]) => {
        if (value) response.headers.set(key, String(value));
    });
    return response;
}

export const config = {
    matcher: ['/api/:path*'],
};


