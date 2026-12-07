import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function StatusCard({ label, value }) {
    return (
        <View style={styles.card}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#ffffff",
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        elevation: 2
    },
    label: {
        fontSize: 14,
        color: "#64748b"
    },
    value: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#102c42",
        marginTop: 6
    }
});
