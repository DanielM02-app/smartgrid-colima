from datetime import datetime, timezone

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from schemas import TelemetryInput, ConsumptionPredictInput

app = FastAPI(
    title="SmartGrid Colima MOCK API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

anomaly_audit_log = []

# 1. Estado simulado del cluster

@app.get("/api/v1/cluster/status")
def status():
    return {
        "project": "SmartGrid Colima",
        "spark_master": "MOCK",
        "alive_workers": 3,
        "active_cores": 6,
        "cached_iot_records": 5000000,
        "status": "ONLINE"
    }


# 2. Resumen energetico por zona

@app.get("/api/v1/zones/summary")
def zones():
    return [
        {
            "zone": "Zona Industrial",
            "readings_count": 1000000,
            "avg_voltage_v": 119.2,
            "peak_power_kw": 19.9,
            "avg_power_kw": 11.4,
            "anomaly_count": 142000
        },
        {
            "zone": "Centro",
            "readings_count": 1000000,
            "avg_voltage_v": 118.5,
            "peak_power_kw": 19.8,
            "avg_power_kw": 10.6,
            "anomaly_count": 151000
        },
        {
            "zone": "Villa de Alvarez",
            "readings_count": 1000000,
            "avg_voltage_v": 120.1,
            "peak_power_kw": 18.5,
            "avg_power_kw": 9.8,
            "anomaly_count": 125000
        },
        {
            "zone": "Residencial Esmeralda",
            "readings_count": 1000000,
            "avg_voltage_v": 121.4,
            "peak_power_kw": 17.2,
            "avg_power_kw": 8.5,
            "anomaly_count": 98000
        },
        {
            "zone": "Lomas de Circunvalacion",
            "readings_count": 1000000,
            "avg_voltage_v": 119.8,
            "peak_power_kw": 18.1,
            "avg_power_kw": 9.2,
            "anomaly_count": 112000
        }
    ]


# 3. Prediccion simulada de consumo

@app.post("/api/v1/predict/consumption")
def predict(payload: ConsumptionPredictInput):

    kwh = max(0, round(
        (payload.power_kw * 180)
        + ((payload.ambient_temp_c - 22) * 25),
        2
    ))

    return {
        "zone": payload.zone,
        "predicted_monthly_kwh": kwh,
        "dac_tariff_risk": kwh > 2500,
        "overload_probability": min(
            round(payload.power_kw / 20.0, 2),
            0.99
        )
    }


# 4. Recepcion de telemetria

@app.post("/api/v1/telemetry/ingest")
def ingest(payload: TelemetryInput):

    anomaly = (
        payload.voltage_v < 108.0
        or payload.voltage_v > 132.0
        or payload.power_kw > 15.0
    )

    message = (
        "CRITICAL TRANSFORMER LOAD / VOLTAGE ANOMALY"
        if anomaly
        else "NORMAL OPERATION"
    )

    if anomaly:
        anomaly_audit_log.append({
            **payload.model_dump(),
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "alert_message": message
        })

    return {
        "accepted": True,
        "meter_id": payload.meter_id,
        "anomaly_detected": anomaly,
        "alert_message": message
    }


# 5. Historial de anomalias

@app.get("/api/v1/anomalies/recent")
def recent_anomalies():
    return list(reversed(anomaly_audit_log[-50:]))
