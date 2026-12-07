import { API_BASE_URL } from "../config";

async function request(endpoint, method = "GET", body = null) {
    const controller = new AbortController();

    const timeout = setTimeout(() => {
        controller.abort();
    }, 30000);

    try {
        const options = {
            method,
            headers: {
                "Content-Type": "application/json"
            },
            signal: controller.signal
        };

        if (body !== null) {
            options.body = JSON.stringify(body);
        }

        const response = await fetch(
            `${API_BASE_URL}${endpoint}`,
            options
        );

        const data = await response.json();

        if (!response.ok) {
            const error = new Error(
                `HTTP ${response.status}`
            );

            error.status = response.status;
            error.detail = data.detail;

            throw error;
        }

        return data;

    } finally {
        clearTimeout(timeout);
    }
}

export function getClusterStatus() {
    return request("/api/v1/cluster/status");
}

export function getZonesSummary() {
    return request("/api/v1/zones/summary");
}

export function predictConsumption(payload) {
    return request(
        "/api/v1/predict/consumption",
        "POST",
        payload
    );
}

export function ingestTelemetry(payload) {
    return request(
        "/api/v1/telemetry/ingest",
        "POST",
        payload
    );
}

export function getRecentAnomalies() {
    return request("/api/v1/anomalies/recent");
}
