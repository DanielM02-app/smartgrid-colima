import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function ZoneCard({ zone }) {
    return (
        <View style={styles.card}>

            <Text style={styles.title}>
                {zone.zone}
            </Text>

            <Text style={styles.metric}>
                Voltaje promedio: {zone.avg_voltage_v} V
            </Text>

            <Text style={styles.metric}>
                Demanda promedio: {zone.avg_power_kw} kW
            </Text>

            <Text style={styles.metric}>
                Demanda máxima: {zone.peak_power_kw} kW
            </Text>

            <Text style={styles.anomaly}>
                Anomalías: {zone.anomaly_count}
            </Text>

            <Text style={styles.metric}>
                Lecturas: {zone.readings_count}
            </Text>

        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#ffffff",
        padding: 16,
        marginBottom: 12,
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: "#0d9488",
        elevation: 2
    },
    title: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#102c42",
        marginBottom: 10
    },
    metric: {
        fontSize: 14,
        color: "#475569",
        marginBottom: 5
    },
    anomaly: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#b45309",
        marginBottom: 5
    }
});
