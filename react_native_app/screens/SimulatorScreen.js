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

import { predictConsumption } from "../services/api";

export default function SimulatorScreen() {

    const [zone, setZone] = useState("Centro");
    const [temperature, setTemperature] = useState("34");
    const [power, setPower] = useState("8.5");

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    async function handlePrediction() {

        if (loading) return;

        Keyboard.dismiss();

        setError(null);
        setResult(null);

        const temperatureValue = Number(
            temperature.replace(",", ".")
        );

        const powerValue = Number(
            power.replace(",", ".")
        );

        if (
            !temperature.trim() ||
            !power.trim() ||
            !Number.isFinite(temperatureValue) ||
            !Number.isFinite(powerValue)
        ) {
            setError("Introduce valores numéricos válidos.");
            return;
        }

        setLoading(true);

        try {

            const payload = {
                zone: zone,
                power_kw: powerValue,
                ambient_temp_c: temperatureValue
            };

            const response = await predictConsumption(
                payload
            );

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

    function clearResult() {
        setResult(null);
        setError(null);
    }

    const probability = result
        ? Number(result.overload_probability) * 100
        : 0;

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
        >

            <Text style={styles.title}>
                Simulador IA
            </Text>

            <Text style={styles.subtitle}>
                Predicción de consumo eléctrico y riesgo
                de tarifa DAC.
            </Text>

            <View style={styles.card}>

                <Text style={styles.section}>
                    Parámetros de consumo
                </Text>

                <Text style={styles.label}>
                    Zona de Colima
                </Text>

                <ZoneSelector
                    value={zone}
                    onChange={(value) => {
                        setZone(value);
                        clearResult();
                    }}
                />

                <Text style={styles.label}>
                    Temperatura ambiental (°C)
                </Text>

                <TextInput
                    style={styles.input}
                    value={temperature}
                    onChangeText={(value) => {
                        setTemperature(value);
                        clearResult();
                    }}
                    keyboardType="numeric"
                    placeholder="Ej. 34"
                    editable={!loading}
                />

                <Text style={styles.hint}>
                    Rango admitido: 10 a 55 °C
                </Text>

                <Text style={styles.label}>
                    Potencia eléctrica (kW)
                </Text>

                <TextInput
                    style={styles.input}
                    value={power}
                    onChangeText={(value) => {
                        setPower(value);
                        clearResult();
                    }}
                    keyboardType="decimal-pad"
                    placeholder="Ej. 8.5"
                    editable={!loading}
                />

                <Text style={styles.hint}>
                    Mayor que 0 y hasta 100 kW
                </Text>

                <TouchableOpacity
                    style={[
                        styles.button,
                        loading && { opacity: 0.6 }
                    ]}
                    onPress={handlePrediction}
                    disabled={loading}
                >

                    {loading ? (
                        <ActivityIndicator color="#ffffff" />
                    ) : (
                        <Text style={styles.buttonText}>
                            Calcular consumo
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
                        Resultado de la predicción
                    </Text>

                    <Text style={styles.subtitle}>
                        Zona: {result.zone}
                    </Text>

                    <Text style={styles.label}>
                        Consumo mensual estimado
                    </Text>

                    <Text style={styles.consumption}>
                        {Number(
                            result.predicted_monthly_kwh
                        ).toLocaleString("es-MX", {
                            maximumFractionDigits: 2
                        })}
                    </Text>

                    <Text style={styles.subtitle}>
                        kWh por mes
                    </Text>

                    <View style={styles.divider} />

                    <Text style={styles.label}>
                        Riesgo de tarifa DAC
                    </Text>

                    <View style={[
                        styles.riskBox,
                        {
                            backgroundColor:
                                result.dac_tariff_risk
                                ? "#fee2e2"
                                : "#dcfce7"
                        }
                    ]}>

                        <Text style={{
                            color: result.dac_tariff_risk
                                ? "#b91c1c"
                                : "#15803d",
                            fontWeight: "bold"
                        }}>
                            {result.dac_tariff_risk
                                ? "RIESGO ELEVADO"
                                : "SIN RIESGO DETECTADO"}
                        </Text>

                    </View>

                    <Text style={styles.label}>
                        Probabilidad de sobrecarga
                    </Text>

                    <Text style={styles.probability}>
                        {probability.toFixed(1)}%
                    </Text>

                    <View style={styles.progressBackground}>
                        <View style={[
                            styles.progressFill,
                            {
                                width: `${
                                    Math.min(
                                        100,
                                        Math.max(0, probability)
                                    )
                                }%`,
                                backgroundColor:
                                    probability >= 70
                                    ? "#dc2626"
                                    : probability >= 40
                                    ? "#d97706"
                                    : "#0d9488"
                            }
                        ]}/>
                    </View>

                    <Text style={styles.disclaimer}>
                        Estimación académica proporcionada
                        por el servidor SmartGrid.
                        No constituye una determinación
                        oficial de la tarifa eléctrica.
                    </Text>

                </View>
            )}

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
        marginTop: 5,
        marginBottom: 16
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
    consumption: {
        fontSize: 38,
        fontWeight: "bold",
        color: "#102c42"
    },
    divider: {
        height: 1,
        backgroundColor: "#e2e8f0",
        marginVertical: 16
    },
    riskBox: {
        padding: 12,
        borderRadius: 8,
        marginBottom: 20
    },
    probability: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#102c42",
        marginBottom: 10
    },
    progressBackground: {
        height: 12,
        backgroundColor: "#e2e8f0",
        borderRadius: 10,
        overflow: "hidden"
    },
    progressFill: {
        height: "100%",
        borderRadius: 10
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
        marginTop: 18,
        lineHeight: 18
    }
});
