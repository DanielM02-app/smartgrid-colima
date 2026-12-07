import React, { useState } from "react";

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    ActivityIndicator,
    Keyboard
} from "react-native";

import ZoneSelector from "../components/ZoneSelector";
import { ingestTelemetry } from "../services/api";

export default function ReportScreen() {

    const [meterId, setMeterId] = useState("MTR-COL-001");
    const [zone, setZone] = useState("Centro");
    const [voltage, setVoltage] = useState("105");
    const [power, setPower] = useState("16.4");
    const [temperature, setTemperature] = useState("34.5");

    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    function clearResult() {
        setResult(null);
        setError(null);
    }

    async function handleSubmit() {

        if (loading) return;

        Keyboard.dismiss();
        clearResult();

        const voltageValue = Number(
            voltage.replace(",", ".")
        );

        const powerValue = Number(
            power.replace(",", ".")
        );

        const temperatureValue = Number(
            temperature.replace(",", ".")
        );

        if (
            !voltage.trim() ||
            !power.trim() ||
            !temperature.trim() ||
            !Number.isFinite(voltageValue) ||
            !Number.isFinite(powerValue) ||
            !Number.isFinite(temperatureValue)
        ) {
            setError("Introduce valores numéricos válidos.");
            return;
        }

        const payload = {
            meter_id: meterId.trim(),
            zone: zone,
            voltage_v: voltageValue,
            power_kw: powerValue,
            ambient_temp_c: temperatureValue
        };

        setLoading(true);

        try {

            const response = await ingestTelemetry(payload);

            setResult(response);

        } catch (err) {

            if (err.status === 422) {

                setError(
                    "HTTP 422 — Contrato de datos rechazado.\n\n"
                    + JSON.stringify(err.detail, null, 2)
                );

            } else {

                setError(
                    "Error de comunicación: " + err.message
                );

            }

        } finally {

            setLoading(false);

        }
    }

    function renderInput(
        label,
        value,
        setter,
        hint,
        keyboardType = "default"
    ) {

        return (
            <View style={styles.field}>

                <Text style={styles.label}>
                    {label}
                </Text>

                <TextInput
                    style={styles.input}
                    value={value}
                    onChangeText={(text) => {
                        setter(text);
                        clearResult();
                    }}
                    keyboardType={keyboardType}
                    editable={!loading}
                    autoCapitalize="none"
                    autoCorrect={false}
                />

                <Text style={styles.hint}>
                    {hint}
                </Text>

            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
        >

            <Text style={styles.title}>
                Reporte de campo
            </Text>

            <Text style={styles.subtitle}>
                Registro de telemetría y detección
                de anomalías eléctricas.
            </Text>

            <View style={styles.card}>

                <Text style={styles.section}>
                    Datos del medidor
                </Text>

                {renderInput(
                    "Identificador del medidor",
                    meterId,
                    setMeterId,
                    "Entre 4 y 20 caracteres"
                )}

                <Text style={styles.label}>
                    Zona de Colima
                </Text>

                <View pointerEvents={loading ? "none" : "auto"}>
                    <ZoneSelector
                        value={zone}
                        onChange={(value) => {
                            setZone(value);
                            clearResult();
                        }}
                    />
                </View>

                {renderInput(
                    "Voltaje (V)",
                    voltage,
                    setVoltage,
                    "Mayor que 50 y menor que 260 V",
                    "decimal-pad"
                )}

                {renderInput(
                    "Potencia eléctrica (kW)",
                    power,
                    setPower,
                    "Entre 0 y 500 kW",
                    "decimal-pad"
                )}

                {renderInput(
                    "Temperatura ambiental (°C)",
                    temperature,
                    setTemperature,
                    "Entre 10 y 55 °C",
                    "numeric"
                )}

                <TouchableOpacity
                    style={[
                        styles.button,
                        loading && { opacity: 0.6 }
                    ]}
                    onPress={handleSubmit}
                    disabled={loading}
                >

                    {loading ? (
                        <ActivityIndicator color="#ffffff" />
                    ) : (
                        <Text style={styles.buttonText}>
                            Enviar reporte
                        </Text>
                    )}

                </TouchableOpacity>

            </View>

            {error && (
                <View style={styles.errorCard}>

                    <Text style={styles.errorTitle}>
                        Solicitud no completada
                    </Text>

                    <Text
                        style={styles.errorText}
                        selectable
                    >
                        {error}
                    </Text>

                </View>
            )}

            {result && (
                <View style={styles.card}>

                    <Text style={styles.section}>
                        Resultado del reporte
                    </Text>

                    <Text style={styles.label}>
                        Medidor
                    </Text>

                    <Text style={styles.value}>
                        {result.meter_id}
                    </Text>

                    <Text style={styles.label}>
                        Estado de la lectura
                    </Text>

                    <Text style={styles.value}>
                        {result.accepted
                            ? "Aceptada por el servidor"
                            : "Rechazada"}
                    </Text>

                    <View style={[
                        styles.alertBox,
                        {
                            backgroundColor:
                                !result.accepted ||
                                result.anomaly_detected
                                ? "#fee2e2"
                                : "#dcfce7"
                        }
                    ]}>

                        <Text style={{
                            fontSize: 17,
                            fontWeight: "bold",
                            color:
                                !result.accepted ||
                                result.anomaly_detected
                                ? "#b91c1c"
                                : "#15803d"
                        }}>
                            {!result.accepted
                                ? "✕ Lectura rechazada"
                                : result.anomaly_detected
                                ? "⚠ Anomalía detectada"
                                : "✓ Operación normal"}
                        </Text>

                        <Text style={{
                            color:
                                !result.accepted ||
                                result.anomaly_detected
                                ? "#991b1b"
                                : "#166534",
                            marginTop: 10
                        }}>
                            {result.alert_message}
                        </Text>

                    </View>

                </View>
            )}

            <Text style={styles.disclaimer}>
                Sistema académico de monitoreo energético.
                Los reportes corresponden a lecturas de prueba,
                no a mediciones eléctricas verificadas.
            </Text>

        </ScrollView>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#f1f5f9"
    },
    content: {
        padding: 20,
        paddingBottom: 35
    },
    title: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#102c42"
    },
    subtitle: {
        fontSize: 14,
        color: "#64748b",
        marginVertical: 8
    },
    card: {
        backgroundColor: "#ffffff",
        padding: 18,
        borderRadius: 12,
        marginTop: 15,
        elevation: 2
    },
    section: {
        fontSize: 19,
        fontWeight: "bold",
        color: "#102c42",
        marginBottom: 15
    },
    field: {
        marginBottom: 16
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#334155",
        marginBottom: 8
    },
    input: {
        borderWidth: 1,
        borderColor: "#cbd5e1",
        borderRadius: 8,
        padding: 14,
        fontSize: 16,
        color: "#102c42",
        backgroundColor: "#ffffff"
    },
    hint: {
        fontSize: 12,
        color: "#64748b",
        marginTop: 5
    },
    button: {
        backgroundColor: "#0d9488",
        borderRadius: 10,
        padding: 16,
        alignItems: "center",
        marginTop: 5
    },
    buttonText: {
        color: "#ffffff",
        fontSize: 16,
        fontWeight: "bold"
    },
    value: {
        color: "#102c42",
        fontSize: 16,
        fontWeight: "500",
        marginBottom: 16
    },
    alertBox: {
        padding: 16,
        borderRadius: 10,
        marginTop: 5
    },
    errorCard: {
        backgroundColor: "#fee2e2",
        padding: 15,
        borderRadius: 10,
        marginTop: 15
    },
    errorTitle: {
        color: "#b91c1c",
        fontWeight: "bold",
        marginBottom: 10
    },
    errorText: {
        color: "#991b1b",
        fontSize: 13
    },
    disclaimer: {
        fontSize: 12,
        color: "#64748b",
        marginTop: 20,
        lineHeight: 18
    }
});
